// Pure analytics computations over logged sessions.
// No React, no three.js — testable rule module.

import type { WorkoutSession, BodyMeasurement, DaySchedule, WorkoutPlan } from "@/stores/training";
import { EXERCISES, getExercise } from "@/data/exercises";
import { MUSCLES, getMuscleById } from "@/data/muscles";
import type { PriorityLevel } from "@/stores/user";

export interface WeekVolume {
  weekStart: string; // ISO date of the week's Monday
  label: string; // e.g. "Oct 6"
  totalSets: number;
  byGroup: Record<string, number>;
}

const GROUPS = ["chest", "shoulders", "back", "arms", "core", "glutes", "legs"] as const;

function monday(d: Date): Date {
  const day = d.getDay(); // 0 Sun .. 6 Sat
  const diff = (day + 6) % 7;
  const m = new Date(d);
  m.setDate(m.getDate() - diff);
  m.setHours(0, 0, 0, 0);
  return m;
}

/** Estimated set volume: primary involvement counts 1, secondary 0.5. */
export function muscleSetVolume(session: WorkoutSession): Map<string, number> {
  const vol = new Map<string, number>();
  for (const entry of session.entries) {
    if (entry.skipped) continue;
    const ex = getExercise(entry.exerciseId);
    if (!ex) continue;
    const done = entry.sets.filter((s) => s.reps > 0).length;
    if (done === 0) continue;
    for (const m of ex.primary) vol.set(m, (vol.get(m) ?? 0) + done);
    for (const m of ex.secondary) vol.set(m, (vol.get(m) ?? 0) + done * 0.5);
  }
  return vol;
}

export function weeklyVolume(sessions: WorkoutSession[], weeks: number): WeekVolume[] {
  const buckets = new Map<string, WeekVolume>();
  const now = new Date();
  for (let w = weeks - 1; w >= 0; w--) {
    const start = new Date(now.getTime() - w * 7 * 24 * 3600 * 1000);
    const m = monday(start);
    const key = m.toISOString().slice(0, 10);
    buckets.set(key, {
      weekStart: key,
      label: m.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      totalSets: 0,
      byGroup: Object.fromEntries(GROUPS.map((g) => [g, 0])),
    });
  }
  for (const s of sessions) {
    if (!s.completed) continue;
    const key = monday(new Date(s.date)).toISOString().slice(0, 10);
    const bucket = buckets.get(key);
    if (!bucket) continue;
    const vol = muscleSetVolume(s);
    for (const [muscleId, sets] of vol) {
      const muscle = getMuscleById(muscleId);
      if (!muscle) continue;
      bucket.byGroup[muscle.group] = (bucket.byGroup[muscle.group] ?? 0) + sets;
      bucket.totalSets += sets;
    }
  }
  return [...buckets.values()];
}

export interface FrequencyStat {
  muscleId: string;
  days: number; // distinct days trained in the window
  lastTrained: string | null;
}

export function trainingFrequency(sessions: WorkoutSession[], days: number): Map<string, FrequencyStat> {
  const cutoff = Date.now() - days * 24 * 3600 * 1000;
  const map = new Map<string, FrequencyStat>();
  for (const m of MUSCLES) {
    map.set(m.id, { muscleId: m.id, days: 0, lastTrained: null });
  }
  for (const s of sessions) {
    if (!s.completed || new Date(s.date).getTime() < cutoff) continue;
    const vol = muscleSetVolume(s);
    for (const [muscleId] of vol) {
      const stat = map.get(muscleId);
      if (!stat) continue;
      stat.days += 1;
      if (!stat.lastTrained || s.date > stat.lastTrained) stat.lastTrained = s.date;
    }
  }
  return map;
}

export interface PersonalRecord {
  exerciseId: string;
  bestWeight: number;
  bestReps: number;
  date: string;
}

export function personalRecords(sessions: WorkoutSession[]): PersonalRecord[] {
  const best = new Map<string, PersonalRecord>();
  for (const s of sessions) {
    if (!s.completed) continue;
    for (const entry of s.entries) {
      for (const set of entry.sets) {
        if (set.reps <= 0) continue;
        const current = best.get(entry.exerciseId);
        if (!current || set.weight > current.bestWeight) {
          best.set(entry.exerciseId, {
            exerciseId: entry.exerciseId,
            bestWeight: set.weight,
            bestReps: set.reps,
            date: s.date,
          });
        }
      }
    }
  }
  return [...best.values()].sort((a, b) => b.date.localeCompare(a.date));
}

/** Best-weight-per-session series for one exercise (for the progression chart). */
export function exerciseProgression(sessions: WorkoutSession[], exerciseId: string) {
  return sessions
    .filter((s) => s.completed && s.entries.some((e) => e.exerciseId === exerciseId))
    .map((s) => {
      const sets = s.entries
        .filter((e) => e.exerciseId === exerciseId)
        .flatMap((e) => e.sets)
        .filter((st) => st.reps > 0);
      const best = sets.length ? Math.max(...sets.map((st) => st.weight)) : 0;
      return { date: s.date, best };
    })
    .filter((p) => p.best > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function sessionDates(sessions: WorkoutSession[], weeks: number): Date[] {
  const cutoff = Date.now() - weeks * 7 * 24 * 3600 * 1000;
  return sessions
    .filter((s) => s.completed && new Date(s.date).getTime() >= cutoff)
    .map((s) => new Date(s.date));
}

/** Muscles whose stated priority is high/critical but planned weekly volume is 0. */
export function unaddressedPriorities(
  plans: WorkoutPlan[],
  schedule: DaySchedule,
  priorities: Record<string, PriorityLevel>,
): string[] {
  const plannedVolume = new Map<string, number>();
  for (const planId of schedule) {
    if (!planId) continue;
    const plan = plans.find((p) => p.id === planId);
    if (!plan) continue;
    for (const pe of plan.exercises) {
      const ex = getExercise(pe.exerciseId);
      if (!ex) continue;
      for (const m of ex.primary) plannedVolume.set(m, (plannedVolume.get(m) ?? 0) + pe.sets);
      for (const m of ex.secondary) plannedVolume.set(m, (plannedVolume.get(m) ?? 0) + pe.sets * 0.5);
    }
  }
  const flagged: string[] = [];
  for (const muscle of MUSCLES) {
    const level = priorities[muscle.id] ?? "unassigned";
    if (level === "critical" || level === "high") {
      if ((plannedVolume.get(muscle.id) ?? 0) < 4) flagged.push(muscle.id);
    }
  }
  return flagged;
}

/** Recovery estimate per muscle — heuristic, clearly labelled an estimate in the UI. */
export interface RecoveryEstimate {
  muscleId: string;
  recovered: boolean; // >= 48h since last session
  hoursSince: number | null;
  setsLastSession: number;
}

export function recoveryEstimates(sessions: WorkoutSession[]): Map<string, RecoveryEstimate> {
  const map = new Map<string, RecoveryEstimate>();
  const now = Date.now();
  for (const m of MUSCLES) {
    map.set(m.id, { muscleId: m.id, recovered: true, hoursSince: null, setsLastSession: 0 });
  }
  for (const s of sessions) {
    if (!s.completed) continue;
    const hours = (now - new Date(s.date).getTime()) / 3600000;
    if (hours < 0 || hours > 168) continue;
    const vol = muscleSetVolume(s);
    for (const [muscleId, sets] of vol) {
      const est = map.get(muscleId);
      if (!est) continue;
      if (est.hoursSince === null || hours < est.hoursSince) {
        map.set(muscleId, {
          muscleId,
          hoursSince: hours,
          recovered: hours >= 48,
          setsLastSession: Math.round(sets),
        });
      }
    }
  }
  return map;
}

/** Exercise substitution suggestions for a target exercise. */
export function substitutionOptions(exerciseId: string) {
  const ex = EXERCISES.find((e) => e.id === exerciseId);
  if (!ex) return [];
  const sameMuscle = EXERCISES.filter(
    (e) => e.id !== ex.id && e.primary.some((m) => ex.primary.includes(m)) && !ex.alternatives.some((a) => a.id === e.id),
  ).slice(0, 4);
  return [
    ...ex.alternatives.map((a) => ({ id: a.id, relation: a.relation })),
    ...sameMuscle.map((e) => ({ id: e.id, relation: "same-primary-muscle" as const })),
  ];
}

export const RELATION_LABELS: Record<string, string> = {
  "similar-movement": "Similar movement",
  "same-primary-muscle": "Same primary muscle",
  related: "Related exercise",
};
