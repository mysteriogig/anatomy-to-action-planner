import { describe, expect, it } from "vitest";
import { EXERCISES, buildMuscleInvolvement, getExercise } from "@/data/exercises";
import { EQUIPMENT } from "@/data/equipment";
import { MUSCLES, getMuscleBySlug } from "@/data/muscles";
import { BODY_MESHES } from "@/data/bodyMeshes";
import { buildSeedSessions, buildSeedPlans, buildSeedMeasurements } from "@/lib/seed";
import { unaddressedPriorities, weeklyVolume, recoveryEstimates } from "@/lib/analytics";
import { SAMPLE_PRIORITIES } from "@/stores/user";

describe("canonical anatomy database", () => {
  it("gives every muscle a unique canonical id, slug and required anatomy fields", () => {
    const ids = new Set(MUSCLES.map((m) => m.id));
    expect(ids.size).toBe(MUSCLES.length);
    for (const m of MUSCLES) {
      expect(m.id).toMatch(/^MUS-\d{5}$/);
      expect(getMuscleBySlug(m.slug)).toBe(m);
      expect(m.function.length).toBeGreaterThan(20);
      expect(m.origin.length).toBeGreaterThan(5);
      expect(m.insertion.length).toBeGreaterThan(5);
      expect(m.movements.length).toBeGreaterThan(0);
      for (const rel of m.related) expect(ids.has(rel), `${m.id} related ${rel}`).toBe(true);
    }
  });

  it("maps every canonical muscle id to at least one 3D mesh", () => {
    const mapped = new Set(BODY_MESHES.map((mesh) => mesh.muscleId));
    for (const m of MUSCLES) {
      expect(mapped.has(m.id), `${m.id} (${m.name}) has no mesh`).toBe(true);
    }
    // every mesh muscleId is canonical
    const ids = new Set(MUSCLES.map((m) => m.id));
    for (const mesh of BODY_MESHES) {
      if (mesh.muscleId) expect(ids.has(mesh.muscleId)).toBe(true);
    }
  });
});

describe("seeded exercise library", () => {
  it("references only canonical muscles and known equipment", () => {
    const muscleIds = new Set(MUSCLES.map((m) => m.id));
    const equipmentIds = new Set(EQUIPMENT.map((e) => e.id));
    for (const ex of EXERCISES) {
      for (const m of [...ex.primary, ...ex.secondary, ...ex.stabilizers])
        expect(muscleIds.has(m), `${ex.id} muscle ${m}`).toBe(true);
      expect(ex.primary.length).toBeGreaterThan(0);
      for (const eq of ex.equipment) expect(equipmentIds.has(eq), `${ex.id} equipment ${eq}`).toBe(true);
      for (const alt of ex.alternatives) expect(getExercise(alt.id), `${ex.id} alternative ${alt.id}`).toBeDefined();
    }
  });

  it("covers every canonical muscle with at least one exercise", () => {
    const involvement = buildMuscleInvolvement();
    for (const m of MUSCLES) {
      const entry = involvement.get(m.id);
      expect(entry, `${m.name} has no exercises`).toBeDefined();
      expect((entry?.primary.size ?? 0) + (entry?.secondary.size ?? 0)).toBeGreaterThan(0);
    }
  });

  it("has complete instruction data (no dead fields)", () => {
    for (const ex of EXERCISES) {
      expect(ex.steps.length).toBeGreaterThanOrEqual(3);
      expect(ex.breathing.length).toBeGreaterThan(5);
      expect(ex.mechanics.length).toBeGreaterThan(20);
      expect(ex.rangeOfMotion.length).toBeGreaterThan(5);
      expect(ex.mistakes.length).toBeGreaterThanOrEqual(1);
      expect(ex.safety.length).toBeGreaterThan(5);
      expect(ex.startingPosition.length).toBeGreaterThan(10);
    }
  });
});

describe("seed history and analytics", () => {
  const sessions = buildSeedSessions();

  it("produces well-formed sessions across recent weeks", () => {
    expect(sessions.length).toBeGreaterThan(20);
    const tenWeeksAgo = Date.now() - 10.5 * 7 * 864e5;
    for (const s of sessions) {
      expect(s.completed).toBe(true);
      expect(new Date(s.date).getTime()).toBeGreaterThan(tenWeeksAgo);
      for (const e of s.entries) {
        expect(getExercise(e.exerciseId)).toBeDefined();
        expect(e.sets.length).toBeGreaterThan(0);
        for (const set of e.sets) expect(set.reps).toBeGreaterThan(0);
      }
    }
  });

  it("computes weekly volume and recovery without crashing", () => {
    const weeks = weeklyVolume(sessions, 8);
    expect(weeks).toHaveLength(8);
    const recovery = recoveryEstimates(sessions);
    expect(recovery.size).toBe(MUSCLES.length);
  });

  it("flags critical/high priorities the weekly plan does not train", () => {
    const plans = buildSeedPlans();
    const schedule = ["plan-chest-triceps", "plan-back-biceps", null, "plan-legs", null, "plan-shoulders-arms", "plan-legs-core"];
    const gaps = unaddressedPriorities(plans, schedule, SAMPLE_PRIORITIES);
    // The seeded split covers most priorities but not every high-priority muscle.
    for (const id of gaps) {
      expect(["critical", "high"]).toContain(SAMPLE_PRIORITIES[id] ?? "unassigned");
    }
  });

  it("measurements include left/right arm entries", () => {
    const ms = buildSeedMeasurements();
    expect(ms.length).toBeGreaterThanOrEqual(10);
    for (const m of ms) {
      expect(m.weightKg).toBeGreaterThan(50);
      expect(m.armLeftCm).toBeGreaterThan(0);
      expect(m.armRightCm).toBeGreaterThan(0);
    }
  });
});
