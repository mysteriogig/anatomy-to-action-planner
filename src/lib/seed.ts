// Deterministic seed data for the first draft.
// This is realistic SAMPLE data so every screen demonstrates its intended
// workflow — it is labelled as sample/seeded data in the UI and is not
// presented as verified external API data.

import type { WorkoutPlan, WorkoutSession, BodyMeasurement } from "@/stores/training";
import { EXERCISES } from "@/data/exercises";
import { MUSCLES } from "@/data/muscles";
import type { PlanExercise } from "@/stores/training";

// mulberry32 — tiny deterministic PRNG (no global-scope Math.random calls).
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ex(id: string, sets: number, reps: string, weightKg: number, restSec = 90): PlanExercise {
  return { exerciseId: id, sets, reps, weightKg, restSec };
}

export function buildSeedPlans(): WorkoutPlan[] {
  const now = new Date().toISOString();
  return [
    {
      id: "plan-chest-triceps",
      name: "Chest + Triceps",
      focus: "Push emphasis, upper body",
      exercises: [
        ex("barbell-bench-press", 4, "6-8", 70),
        ex("incline-dumbbell-press", 3, "8-10", 24),
        ex("cable-crossover-fly", 3, "12-15", 15, 60),
        ex("cable-triceps-pushdown", 3, "10-12", 30, 60),
        ex("overhead-dumbbell-extension", 3, "10-12", 17.5, 60),
      ],
      createdAt: now,
    },
    {
      id: "plan-back-biceps",
      name: "Back + Biceps",
      focus: "Pull emphasis, upper body",
      exercises: [
        ex("pull-up", 4, "6-10", 0),
        ex("barbell-row", 4, "8-10", 60),
        ex("lat-pulldown", 3, "10-12", 55, 75),
        ex("seated-cable-row", 3, "10-12", 50, 75),
        ex("barbell-curl", 3, "8-10", 30, 60),
        ex("incline-dumbbell-curl", 3, "10-12", 12, 60),
      ],
      createdAt: now,
    },
    {
      id: "plan-legs",
      name: "Legs",
      focus: "Quads, hamstrings, glutes, calves",
      exercises: [
        ex("back-squat", 4, "5-8", 95),
        ex("romanian-deadlift", 3, "8-10", 80),
        ex("leg-press", 3, "10-12", 180, 120),
        ex("lying-leg-curl", 3, "10-12", 45, 75),
        ex("leg-extension", 3, "12-15", 55, 60),
        ex("standing-calf-raise", 4, "12-15", 40, 45),
      ],
      createdAt: now,
    },
    {
      id: "plan-shoulders-arms",
      name: "Shoulders + Arms",
      focus: "Delt focus, arm volume",
      exercises: [
        ex("seated-dumbbell-shoulder-press", 4, "6-10", 22),
        ex("dumbbell-lateral-raise", 4, "12-15", 10, 45),
        ex("cable-face-pull", 3, "15", 25, 45),
        ex("dumbbell-hammer-curl", 3, "10-12", 14, 60),
        ex("close-grip-bench-press", 3, "8-10", 55),
      ],
      createdAt: now,
    },
    {
      id: "plan-legs-core",
      name: "Legs + Core",
      focus: "Posterior chain, glutes, core",
      exercises: [
        ex("barbell-hip-thrust", 4, "8-10", 90),
        ex("goblet-squat", 3, "10-12", 28),
        ex("nordic-hamstring-curl", 3, "5-8", 0, 120),
        ex("band-lateral-walk", 3, "15", 0, 45),
        ex("hanging-leg-raise", 3, "10-12", 0, 60),
        ex("plank", 3, "45s", 0, 45),
      ],
      createdAt: now,
    },
    {
      id: "plan-upper-express",
      name: "Upper Express (35 min)",
      focus: "Time-capped full upper body",
      exercises: [
        ex("incline-dumbbell-press", 3, "8-10", 22, 75),
        ex("seated-cable-row", 3, "10-12", 50, 75),
        ex("seated-dumbbell-shoulder-press", 3, "10-12", 18, 60),
        ex("dumbbell-hammer-curl", 2, "12", 12, 45),
        ex("cable-triceps-pushdown", 2, "12", 25, 45),
      ],
      createdAt: now,
    },
  ];
}

// Base working weights per exercise for the seeded history (kg; 0 = bodyweight).
const BASE_WEIGHTS: Record<string, number> = {
  "barbell-bench-press": 70,
  "incline-dumbbell-press": 22,
  "cable-crossover-fly": 15,
  "cable-triceps-pushdown": 28,
  "overhead-dumbbell-extension": 16,
  "pull-up": 0,
  "barbell-row": 57,
  "lat-pulldown": 52,
  "seated-cable-row": 47,
  "barbell-curl": 28,
  "incline-dumbbell-curl": 11,
  "back-squat": 88,
  "romanian-deadlift": 75,
  "leg-press": 170,
  "lying-leg-curl": 42,
  "leg-extension": 52,
  "standing-calf-raise": 36,
  "seated-dumbbell-shoulder-press": 20,
  "dumbbell-lateral-raise": 9,
  "cable-face-pull": 22,
  "dumbbell-hammer-curl": 13,
  "close-grip-bench-press": 52,
  "barbell-hip-thrust": 85,
  "goblet-squat": 26,
  "nordic-hamstring-curl": 0,
  "band-lateral-walk": 0,
  "hanging-leg-raise": 0,
  plank: 0,
  "dumbbell-lunge": 16,
  "seated-calf-raise": 30,
};

const WEEK_TEMPLATE: { dayIndex: number; planId: string }[] = [
  { dayIndex: 1, planId: "plan-chest-triceps" },
  { dayIndex: 2, planId: "plan-back-biceps" },
  { dayIndex: 3, planId: "plan-legs" },
  { dayIndex: 5, planId: "plan-shoulders-arms" },
  { dayIndex: 6, planId: "plan-legs-core" },
];

export function buildSeedSessions(): WorkoutSession[] {
  const rand = mulberry32(20261031);
  const sessions: WorkoutSession[] = [];
  const WEEKS = 10;
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  let sessionId = 0;

  for (let w = WEEKS - 1; w >= 0; w--) {
    // Gentle linear progression + noise, capped by occasional deload weeks.
    const deload = w % 4 === 3;
    const progress = ((WEEKS - 1 - w) / WEEKS) * 0.09 + 0.97;
    const mult = (deload ? 0.88 : 1) * progress;

    for (const t of WEEK_TEMPLATE) {
      // ~88% adherence: some sessions are skipped.
      if (rand() < 0.12 && !deload) continue;
      const daysAgo = w * 7 + (6 - t.dayIndex) + (rand() < 0.3 ? 1 : 0);
      const date = new Date(now - daysAgo * dayMs);
      date.setHours(18, 30, 0, 0);

      const plan = SEED_PLAN_CACHE.find((p) => p.id === t.planId)!;
      const entries: WorkoutSession["entries"] = plan.exercises
        .filter(() => rand() > 0.08) // occasional shortened session
        .map((pe) => {
          const base = BASE_WEIGHTS[pe.exerciseId] ?? 20;
          const weight = Math.round(base * mult * 2) / 2;
          const [minReps, maxReps] = parseReps(pe.reps);
          const setsCount = Math.max(2, pe.sets - (rand() < 0.25 ? 1 : 0));
          return {
            exerciseId: pe.exerciseId,
            sets: Array.from({ length: setsCount }, () => ({
              weight,
              reps: Math.round(minReps + rand() * (maxReps - minReps)),
            })),
          };
        });

      sessions.push({
        id: `seed-session-${++sessionId}`,
        planId: plan.id,
        name: plan.name,
        date: date.toISOString(),
        entries,
        completed: true,
      });
    }
  }
  return sessions;
}

function parseReps(reps: string): [number, number] {
  if (reps.includes("-")) {
    const values = reps.split("-").map((n) => parseInt(n, 10));
    const a = values[0] ?? 1;
    const b = values[1] ?? a;
    return [a, b];
  }
  if (reps.endsWith("s")) return [1, 1]; // timed holds — count as 1 rep
  const n = parseInt(reps, 10);
  return [n, n];
}

// Seed plans are needed by buildSeedSessions before the store exists.
const SEED_PLAN_CACHE: WorkoutPlan[] = (() => {
  return buildSeedPlans();
})();

export function buildSeedMeasurements(): BodyMeasurement[] {
  const rand = mulberry32(777);
  const out: BodyMeasurement[] = [];
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  for (let w = 9; w >= 0; w--) {
    const date = new Date(now - w * 7 * dayMs);
    date.setHours(8, 0, 0, 0);
    const weightKg = Math.round((75.4 + (9 - w) * 0.18 + (rand() - 0.5) * 0.7) * 10) / 10;
    const armL = 34.2 + (9 - w) * 0.06 + rand() * 0.2;
    const armR = armL - 0.3 - rand() * 0.4; // slight left-dominant asymmetry
    out.push({
      date: date.toISOString(),
      weightKg,
      chestCm: Math.round((101 + (9 - w) * 0.15) * 10) / 10,
      waistCm: Math.round((82 - (9 - w) * 0.08) * 10) / 10,
      armLeftCm: Math.round(armL * 10) / 10,
      armRightCm: Math.round(armR * 10) / 10,
      thighLeftCm: Math.round((58.5 + (9 - w) * 0.1) * 10) / 10,
      thighRightCm: Math.round((58.5 + (9 - w) * 0.1 + 0.2) * 10) / 10,
    });
  }
  return out;
}

/** Muscles that have at least one seeded exercise targeting them (for tests). */
export function seededMuscleCoverage(): Set<string> {
  const covered = new Set<string>();
  for (const exDef of EXERCISES) {
    for (const m of [...exDef.primary, ...exDef.secondary]) covered.add(m);
  }
  return covered;
}

export function allCanonicalMuscleIds(): string[] {
  return MUSCLES.map((m) => m.id);
}
