import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Copy, Play, Plus, Sparkles, Trash2, Wand2 } from "lucide-react";
import { EXERCISES, getExercise } from "@/data/exercises";
import { getMuscleById, MUSCLE_GROUPS, type MuscleGroupId } from "@/data/muscles";
import { useProfile } from "@/stores/user";
import { useTraining, type WorkoutPlan } from "@/stores/training";
import { Button, Chip, EmptyState, PageBody, PageHeader, Panel, SectionTitle, Stepper, cx } from "@/components/ui";

export const Route = createFileRoute("/planner")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Workout Planner — Muscle Map" },
      {
        name: "description",
        content: "Build routines, schedule your week, duplicate plans and generate routines from your equipment.",
      },
      { property: "og:title", content: "Workout Planner — Muscle Map" },
      { property: "og:description", content: "Create routines and schedule your training week." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Planner,
});

const DAY_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function Planner() {
  const profile = useProfile();
  const training = useTraining();
  const [openPlan, setOpenPlan] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState("");
  const [newName, setNewName] = useState("");
  const [scheduleDay, setScheduleDay] = useState<number | null>(null);

  const planById = useMemo(() => new Map(training.plans.map((p) => [p.id, p])), [training.plans]);
  const pickerList = useMemo(() => {
    const q = pickerQuery.toLowerCase();
    return EXERCISES.filter((e) => !q || e.name.toLowerCase().includes(q)).slice(0, 20);
  }, [pickerQuery]);

  const createPlan = () => {
    const name = newName.trim() || "New Routine";
    const id = training.createPlan(name, "Custom");
    setNewName("");
    setOpenPlan(id);
  };

  const generateRoutine = () => {
    const days = profile.trainingDaysPerWeek;
    const experience = profile.experience;
    const owned = new Set(profile.equipmentIds);
    const doable = EXERCISES.filter((e) => e.equipment.some((eq) => owned.has(eq)));
    const byGroup = (g: MuscleGroupId) => doable.filter((e) => e.primary.some((m) => getMuscleById(m)?.group === g));
    const setsFor = experience === "beginner" ? 3 : experience === "intermediate" ? 3 : 4;

    const splits: Record<number, MuscleGroupId[][]> = {
      2: [["chest", "back"], ["legs", "glutes"]],
      3: [["chest", "shoulders", "arms"], ["back", "arms"], ["legs", "glutes", "core"]],
      4: [["chest", "arms"], ["back", "core"], ["shoulders", "arms"], ["legs", "glutes"]],
      5: [["chest", "arms"], ["back", "core"], ["legs", "glutes"], ["shoulders", "arms"], ["legs", "core"]],
      6: [["chest", "arms"], ["back", "core"], ["legs", "glutes"], ["shoulders", "arms"], ["legs", "core"], ["chest", "back"]],
    };
    const split = splits[Math.min(6, Math.max(2, days))] ?? splits[3] ?? [];

    const planIds: string[] = [];
    split.forEach((groups, i) => {
      const picked: WorkoutPlan["exercises"] = [];
      for (const g of groups) {
        const pool = byGroup(g);
        const chosen = new Set<string>();
        for (const e of pool) {
          if (chosen.size >= 2) break;
          if (!chosen.has(e.id) && picked.length < 7) {
            chosen.add(e.id);
            const primaryWeight = e.equipment.includes("bodyweight") ? 0 : e.difficulty === "advanced" ? 40 : 20;
            picked.push({
              exerciseId: e.id,
              sets: setsFor,
              reps: profile.goal === "strength" ? "4-6" : profile.goal === "endurance" ? "12-15" : "8-12",
              weightKg: primaryWeight,
              restSec: profile.goal === "strength" ? 150 : 90,
            });
          }
        }
      }
      planIds.push(training.createPlan(`Generated · Day ${i + 1}`, "Auto-built from your profile", picked));
    });
    // Fill the schedule with the generated days (Mon..Sun respecting recovery).
    const dayOrder = [1, 2, 3, 4, 5, 6, 0].slice(0, split.length);
    dayOrder.forEach((dayIdx, i) => {
      const planId = planIds[i];
      if (planId) training.setSchedule(dayIdx, planId);
    });
    for (const d of [0, 1, 2, 3, 4, 5, 6]) {
      if (!dayOrder.includes(d)) training.setSchedule(d, null);
    }
    setOpenPlan(planIds[0] ?? null);
  };

  return (
    <PageBody className="min-h-screen studio-bg px-4 py-6">
      <div className="mx-auto max-w-2xl">
        <PageHeader
          title="Workout Planner"
          subtitle="Routines, weekly schedule and a generator that respects your equipment."
          action={
            <Button onClick={generateRoutine} variant="outline">
              <Wand2 size={15} /> Generate
            </Button>
          }
        />

        {/* Weekly schedule */}
        <Panel className="mb-4">
          <SectionTitle>Weekly schedule</SectionTitle>
          <div className="mt-2 space-y-1.5">
            {[1, 2, 3, 4, 5, 6, 0].map((dayIdx) => {
              const planId = training.schedule[dayIdx];
              const plan = planId ? planById.get(planId) : undefined;
              const isEditing = scheduleDay === dayIdx;
              return (
                <div key={dayIdx} className="rounded-xl bg-surface/40 px-3 py-2">
                  <button type="button" className="flex w-full items-center justify-between" onClick={() => setScheduleDay(isEditing ? null : dayIdx)}>
                    <span className="text-sm font-medium">{DAY_LABELS[dayIdx]}</span>
                    <span className={cx("text-xs", plan ? "text-primary" : "text-foreground-muted")}>
                      {plan?.name ?? "Recovery"}
                    </span>
                  </button>
                  {isEditing ? (
                    <div className="mt-2 flex flex-wrap gap-1.5 border-t border-border pt-2">
                      <Chip active={!planId} onClick={() => { training.setSchedule(dayIdx, null); setScheduleDay(null); }}>
                        Recovery
                      </Chip>
                      {training.plans.map((p) => (
                        <Chip key={p.id} active={planId === p.id} onClick={() => { training.setSchedule(dayIdx, p.id); setScheduleDay(null); }}>
                          {p.name}
                        </Chip>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[10px] text-foreground-muted/70">
            Default example split — every day is editable.
          </p>
        </Panel>

        {/* Create new */}
        <Panel className="mb-4">
          <SectionTitle>Create a routine</SectionTitle>
          <div className="mt-2 flex gap-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Routine name (e.g. Push Day A)"
              className="h-10 flex-1 rounded-xl border border-border bg-card px-3 text-sm outline-none focus:border-primary"
            />
            <Button onClick={createPlan} disabled={false}>
              <Plus size={16} /> Add
            </Button>
          </div>
          <p className="mt-2 text-[11px] text-foreground-muted">
            Generator used your profile: {profile.experience}, {profile.trainingDaysPerWeek} days/week, goal “{profile.goal}”.{" "}
            <Link to="/profile" className="text-primary underline">Adjust profile</Link>
          </p>
        </Panel>

        {/* Plans */}
        {training.plans.length === 0 ? (
          <EmptyState title="No routines yet" body="Create one above or tap Generate to build a split from your profile." />
        ) : (
          <div className="space-y-3">
            {training.plans.map((plan) => {
              const open = openPlan === plan.id;
              const totalSets = plan.exercises.reduce((a, e) => a + e.sets, 0);
              return (
                <Panel key={plan.id} className="p-0">
                  <div className="flex items-center justify-between p-4">
                    <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setOpenPlan(open ? null : plan.id)}>
                      <p className="font-display text-base font-semibold">{plan.name}</p>
                      <p className="text-xs text-foreground-muted">
                        {plan.focus} · {plan.exercises.length} exercises · {totalSets} sets
                      </p>
                    </button>
                    <div className="flex items-center gap-1">
                      <Link
                        to="/tracker"
                        search={{ plan: plan.id }}
                        className="flex h-9 items-center gap-1 rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground tap-scale"
                      >
                        <Play size={13} /> Start
                      </Link>
                      <button
                        type="button"
                        aria-label="Duplicate plan"
                        onClick={() => training.duplicatePlan(plan.id)}
                        className="rounded-lg p-2 text-foreground-muted hover:text-foreground"
                      >
                        <Copy size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete plan"
                        onClick={() => training.deletePlan(plan.id)}
                        className="rounded-lg p-2 text-foreground-muted hover:text-danger"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {open ? (
                    <div className="border-t border-border p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <SectionTitle>Exercises</SectionTitle>
                        <Button size="sm" variant="outline" onClick={() => { setPickerOpen(!pickerOpen); setPickerQuery(""); }}>
                          <Sparkles size={13} /> Add exercise
                        </Button>
                      </div>

                      {pickerOpen && open ? (
                        <div className="mb-3 rounded-xl border border-border bg-background-secondary/60 p-3">
                          <input
                            value={pickerQuery}
                            onChange={(e) => setPickerQuery(e.target.value)}
                            placeholder="Search exercise…"
                            className="mb-2 h-9 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-primary"
                          />
                          <div className="max-h-48 space-y-1 overflow-y-auto">
                            {pickerList.map((e) => (
                              <button
                                key={e.id}
                                type="button"
                                onClick={() => {
                                  training.addExercise(plan.id, {
                                    exerciseId: e.id,
                                    sets: 3,
                                    reps: "8-12",
                                    weightKg: e.equipment.includes("bodyweight") ? 0 : 20,
                                    restSec: 90,
                                  });
                                  setPickerOpen(false);
                                }}
                                className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm hover:bg-surface"
                              >
                                <span>{e.name}</span>
                                <span className="text-xs text-foreground-muted">{e.difficulty}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {plan.exercises.length === 0 ? (
                        <p className="text-sm text-foreground-muted">Empty routine — add exercises above.</p>
                      ) : (
                        <div className="space-y-2">
                          {plan.exercises.map((pe, i) => {
                            const ex = getExercise(pe.exerciseId);
                            return (
                              <div key={`${pe.exerciseId}-${i}`} className="rounded-xl bg-surface/40 p-3">
                                <div className="flex items-center justify-between">
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-medium">{ex?.name ?? pe.exerciseId}</p>
                                    <p className="text-[11px] text-foreground-muted">
                                      {ex ? MUSCLE_GROUPS[getMuscleById(ex.primary[0] ?? "")?.group ?? "chest"].label : ""} · rest {pe.restSec}s
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-0.5">
                                    <button type="button" aria-label="Move up" onClick={() => training.reorderExercise(plan.id, i, -1)} className="rounded-lg p-1.5 text-foreground-muted hover:text-foreground">
                                      <ArrowUp size={14} />
                                    </button>
                                    <button type="button" aria-label="Move down" onClick={() => training.reorderExercise(plan.id, i, 1)} className="rounded-lg p-1.5 text-foreground-muted hover:text-foreground">
                                      <ArrowDown size={14} />
                                    </button>
                                    <button type="button" aria-label="Remove exercise" onClick={() => training.removeExercise(plan.id, i)} className="rounded-lg p-1.5 text-foreground-muted hover:text-danger">
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </div>
                                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                                  <label className="flex items-center gap-1.5">
                                    Sets
                                    <Stepper value={pe.sets} onChange={(v) => training.updatePlanExercise(plan.id, i, { sets: v })} min={1} max={10} />
                                  </label>
                                  <label className="flex items-center gap-1.5">
                                    Reps
                                    <input
                                      value={pe.reps}
                                      onChange={(ev) => training.updatePlanExercise(plan.id, i, { reps: ev.target.value })}
                                      className="h-8 w-16 rounded-lg border border-border bg-card px-2 text-center text-sm outline-none focus:border-primary"
                                    />
                                  </label>
                                  <label className="flex items-center gap-1.5">
                                    kg
                                    <Stepper value={pe.weightKg} onChange={(v) => training.updatePlanExercise(plan.id, i, { weightKg: v })} step={2.5} min={0} max={500} />
                                  </label>
                                  <label className="flex items-center gap-1.5">
                                    Rest
                                    <Stepper value={pe.restSec} onChange={(v) => training.updatePlanExercise(plan.id, i, { restSec: v })} step={15} min={15} max={300} suffix="s" />
                                  </label>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : null}
                </Panel>
              );
            })}
          </div>
        )}

        <p className="mt-6 text-center text-[10px] text-foreground-muted/60">
          Plans consider your experience, equipment and weekly volume. Duplicating a plan saves it as a template you can edit freely.
        </p>
      </div>
    </PageBody>
  );
}
