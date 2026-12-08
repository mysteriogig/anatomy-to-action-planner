import { create, type StoreApi } from "zustand";
import { persisted } from "./user";
import { buildSeedPlans, buildSeedSessions, buildSeedMeasurements } from "@/lib/seed";

// ── Workout plans ──────────────────────────────────────────────
export interface PlanExercise {
  exerciseId: string;
  sets: number;
  reps: string;
  weightKg: number;
  restSec: number;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  focus: string;
  exercises: PlanExercise[];
  createdAt: string;
}

export type DaySchedule = (string | null)[]; // index 0 = Sunday ... 6 = Saturday

export interface TrainingState {
  plans: WorkoutPlan[];
  schedule: DaySchedule;
  sessions: import("./training").WorkoutSession[];
  active: WorkoutSession | null;
  measurements: BodyMeasurement[];
  // plans
  createPlan: (name: string, focus: string, exercises?: PlanExercise[]) => string;
  updatePlan: (id: string, patch: Partial<WorkoutPlan>) => void;
  deletePlan: (id: string) => void;
  duplicatePlan: (id: string) => string | null;
  reorderExercise: (planId: string, index: number, dir: -1 | 1) => void;
  removeExercise: (planId: string, index: number) => void;
  updatePlanExercise: (planId: string, index: number, patch: Partial<PlanExercise>) => void;
  addExercise: (planId: string, ex: PlanExercise) => void;
  setSchedule: (dayIndex: number, planId: string | null) => void;
  // sessions
  startSession: (planId?: string) => void;
  logSet: (entryIndex: number, setIndex: number, weight: number, reps: number) => void;
  addSet: (entryIndex: number) => void;
  skipExercise: () => void;
  replaceActiveExercise: (exerciseId: string) => void;
  finishSession: () => void;
  discardSession: () => void;
}

export interface WorkoutSession {
  id: string;
  planId: string | null;
  name: string;
  date: string; // ISO
  entries: SessionEntry[];
  completed: boolean;
}

export interface SessionEntry {
  exerciseId: string;
  sets: LoggedSet[];
  skipped?: boolean;
}

export interface LoggedSet {
  weight: number;
  reps: number;
}

export interface BodyMeasurement {
  date: string;
  weightKg: number;
  chestCm?: number;
  waistCm?: number;
  armLeftCm?: number;
  armRightCm?: number;
  thighLeftCm?: number;
  thighRightCm?: number;
}

const uid = () =>
  (globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.floor(Math.random() * 1e6)}`);

export const useTraining = persisted<TrainingState>(
  "mm-training",
  (set: StoreApi<TrainingState>["setState"], get: StoreApi<TrainingState>["getState"]) => ({
  plans: buildSeedPlans(),
  schedule: [
    null, // Sunday recovery
    "plan-chest-triceps",
    "plan-back-biceps",
    "plan-legs",
    null, // Thursday recovery
    "plan-shoulders-arms",
    "plan-legs-core",
  ],
  sessions: buildSeedSessions(),
  active: null,
  measurements: buildSeedMeasurements(),

  createPlan: (name, focus, exercises = []) => {
    const id = `plan-${uid()}`;
    set((s: TrainingState) => ({
      plans: [...s.plans, { id, name, focus, exercises, createdAt: new Date().toISOString() }],
    }));
    return id;
  },
  updatePlan: (id, patch) =>
    set((s: TrainingState) => ({
      plans: s.plans.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    })),
  deletePlan: (id) =>
    set((s: TrainingState) => ({
      plans: s.plans.filter((p) => p.id !== id),
      schedule: s.schedule.map((pid) => (pid === id ? null : pid)),
    })),
  duplicatePlan: (id) => {
    const src = get().plans.find((p) => p.id === id);
    if (!src) return null;
    const newId = `plan-${uid()}`;
    set((s: TrainingState) => ({
      plans: [...s.plans, { ...src, id: newId, name: `${src.name} (copy)`, createdAt: new Date().toISOString() }],
    }));
    return newId;
  },
  reorderExercise: (planId, index, dir) =>
    set((s: TrainingState) => ({
      plans: s.plans.map((p) => {
        if (p.id !== planId) return p;
        const next = [...p.exercises];
        const target = index + dir;
        if (target < 0 || target >= next.length) return p;
        const current = next[index];
        const targetExercise = next[target];
        if (!current || !targetExercise) return p;
        next[index] = targetExercise;
        next[target] = current;
        return { ...p, exercises: next };
      }),
    })),
  removeExercise: (planId, index) =>
    set((s: TrainingState) => ({
      plans: s.plans.map((p) =>
        p.id === planId ? { ...p, exercises: p.exercises.filter((_, i) => i !== index) } : p,
      ),
    })),
  updatePlanExercise: (planId, index, patch) =>
    set((s: TrainingState) => ({
      plans: s.plans.map((p) =>
        p.id === planId
          ? {
              ...p,
              exercises: p.exercises.map((e, i) => (i === index ? { ...e, ...patch } : e)),
            }
          : p,
      ),
    })),
  addExercise: (planId, ex) =>
    set((s: TrainingState) => ({
      plans: s.plans.map((p) => (p.id === planId ? { ...p, exercises: [...p.exercises, ex] } : p)),
    })),
  setSchedule: (dayIndex, planId) =>
    set((s: TrainingState) => ({
      schedule: s.schedule.map((pid, i) => (i === dayIndex ? planId : pid)),
    })),

  startSession: (planId) => {
    const plan = planId ? get().plans.find((p) => p.id === planId) : undefined;
    const session: WorkoutSession = {
      id: `session-${uid()}`,
      planId: plan?.id ?? null,
      name: plan?.name ?? "Freestyle Session",
      date: new Date().toISOString(),
      completed: false,
      entries: (plan?.exercises ?? []).map((e) => ({
        exerciseId: e.exerciseId,
        sets: Array.from({ length: e.sets }, () => ({ weight: e.weightKg, reps: 0 })),
      })),
    };
    set({ active: session });
  },
  logSet: (entryIndex, setIndex, weight, reps) =>
    set((s: TrainingState) => {
      if (!s.active) return s;
      const entries = s.active.entries.map((e, i) => {
        if (i !== entryIndex) return e;
        const sets = e.sets.map((st, j) => (j === setIndex ? { weight, reps } : st));
        return { ...e, sets };
      });
      return { active: { ...s.active, entries } };
    }),
  addSet: (entryIndex) =>
    set((s: TrainingState) => {
      if (!s.active) return s;
      const entries = s.active.entries.map((e, i) => {
        if (i !== entryIndex) return e;
        const last = e.sets[e.sets.length - 1];
        return { ...e, sets: [...e.sets, { weight: last?.weight ?? 0, reps: last?.reps ?? 0 }] };
      });
      return { active: { ...s.active, entries } };
    }),
  skipExercise: () =>
    set((s: TrainingState) => {
      if (!s.active) return s;
      const entries = s.active.entries.map((e, i) =>
        i === 0 ? { ...e, skipped: true } : e,
      );
      const current = entries[0];
      if (!current) return s;
      const rest = entries.slice(1);
      return { active: { ...s.active, entries: [...rest, current] } };
    }),
  replaceActiveExercise: (exerciseId) =>
    set((s: TrainingState) => {
      if (!s.active) return s;
      const entries = [...s.active.entries];
      const first = entries[0];
      if (!first) return s;
      entries[0] = { exerciseId, sets: first.sets.map(() => ({ weight: 0, reps: 0 })) };
      return { active: { ...s.active, entries } };
    }),
  finishSession: () =>
    set((s: TrainingState) => {
      if (!s.active) return s;
      const finished: WorkoutSession = {
        ...s.active,
        completed: true,
        entries: s.active.entries.filter((e) => !e.skipped && e.sets.some((st) => st.reps > 0)),
      };
      if (finished.entries.length === 0) return { active: null };
      return {
        sessions: [...s.sessions, finished],
        active: null,
      };
    }),
  discardSession: () => set({ active: null }),
  }),
);
