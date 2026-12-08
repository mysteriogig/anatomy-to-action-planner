import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeftRight, Check, ChevronRight, Dumbbell, SkipForward, Timer, X } from "lucide-react";
import { getExercise } from "@/data/exercises";
import { useTraining, type WorkoutSession } from "@/stores/training";
import { substitutionOptions, RELATION_LABELS } from "@/lib/analytics";
import { Badge, Button, EmptyState, PageBody, SectionTitle, Stepper, cx } from "@/components/ui";

export const Route = createFileRoute("/tracker")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>) => ({
    plan: typeof search["plan"] === "string" ? search["plan"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Live Workout — Muscle Map" },
      { name: "description", content: "Log sets, time your rest and finish your session with one hand." },
      { property: "og:title", content: "Live Workout — Muscle Map" },
      { property: "og:description", content: "Set logging and rest timer built for the gym floor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Tracker,
});

function Tracker() {
  const { plan } = Route.useSearch();
  const training = useTraining();
  const active = training.active;
  const startedRef = useRef(false);

  const [restLeft, setRestLeft] = useState(0);
  const [restTotal, setRestTotal] = useState(0);
  const [swapOpen, setSwapOpen] = useState(false);
  const [finished, setFinished] = useState<WorkoutSession | null>(null);

  useEffect(() => {
    if (startedRef.current) return;
    if (!active) {
      training.startSession(plan);
      startedRef.current = true;
    }
  }, [active, plan, training]);

  useEffect(() => {
    if (restLeft <= 0) return;
    const t = setInterval(() => setRestLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [restLeft > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const previousPerformance = useMemo(() => {
    if (!active) return null;
    const exId = active.entries[0]?.exerciseId;
    if (!exId) return null;
    const history = [...training.sessions]
      .reverse()
      .find((s) => s.completed && s.entries.some((e) => e.exerciseId === exId));
    if (!history) return null;
    const entry = history.entries.find((e) => e.exerciseId === exId);
    if (!entry) return null;
    return entry.sets.map((s) => `${s.weight > 0 ? `${s.weight}kg × ` : ""}${s.reps}`).join(" · ");
  }, [active, training.sessions]);

  if (finished) {
    const totalSets = finished.entries.reduce((a, e) => a + e.sets.filter((s) => s.reps > 0).length, 0);
    const durationMin = Math.max(1, Math.round((Date.now() - new Date(finished.date).getTime()) / 60000));
    return (
      <PageBody className="min-h-screen studio-bg px-4 py-6">
        <div className="mx-auto max-w-md">
          <div className="panel p-6 text-center">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-3xl text-success">✓</div>
            <h1 className="font-display text-2xl font-bold">Workout complete</h1>
            <p className="mt-1 text-sm text-foreground-muted">{finished.name}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="panel-soft p-3">
                <p className="text-[10px] uppercase tracking-wider text-foreground-muted">Sets logged</p>
                <p className="font-display text-2xl font-bold">{totalSets}</p>
              </div>
              <div className="panel-soft p-3">
                <p className="text-[10px] uppercase tracking-wider text-foreground-muted">Duration</p>
                <p className="font-display text-2xl font-bold">{durationMin} min</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Link to="/progress" className="flex-1 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground">
                View progress
              </Link>
              <Link to="/planner" className="flex-1 rounded-xl border border-border py-3 text-sm font-semibold">
                Back to planner
              </Link>
            </div>
          </div>
        </div>
      </PageBody>
    );
  }

  if (!active || active.entries.length === 0) {
    return (
      <PageBody className="min-h-screen studio-bg px-4 py-6">
        <div className="mx-auto max-w-md">
          <EmptyState
            title="Nothing to train"
            body="This routine has no exercises, or no routine was selected. Pick a plan from the planner and press Start."
            action={
              <Link to="/planner" className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                Open planner
              </Link>
            }
          />
        </div>
      </PageBody>
    );
  }

  const entry = active.entries[0];
  if (!entry) return null;
  const ex = getExercise(entry.exerciseId);
  if (!ex) return null;

  const restMs = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <PageBody className="min-h-screen studio-bg px-4 py-6">
      <div className="mx-auto max-w-md">
        <div className="flex items-center justify-between">
          <Link to="/planner" className="text-xs text-foreground-muted">← Planner</Link>
          <Badge color="var(--color-primary)">{active.name}</Badge>
        </div>

        {/* Current exercise */}
        <div className="panel mt-3 p-4">
          <p className="haptic-label text-[10px] text-foreground-muted">Current exercise</p>
          <div className="mt-1 flex items-start justify-between gap-2">
            <h1 className="font-display text-xl font-bold leading-tight">{ex.name}</h1>
            <Link to="/exercises/$id" params={{ id: ex.id }} aria-label="Open exercise details" className="text-foreground-muted">
              <Dumbbell size={18} />
            </Link>
          </div>
          {previousPerformance ? (
            <p className="mt-1 text-xs text-foreground-muted">Previous: {previousPerformance}</p>
          ) : (
            <p className="mt-1 text-xs text-foreground-muted">First time logging this exercise</p>
          )}
        </div>

        {/* Rest timer */}
        {restLeft > 0 ? (
          <div className="panel mt-3 flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Timer size={20} className="text-primary" />
              <div>
                <p className="haptic-label text-[10px] text-foreground-muted">Rest</p>
                <p className="font-display text-2xl font-bold tabular-nums">{restMs(restLeft)}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setRestLeft((s) => s + 15)}>+15s</Button>
              <Button size="sm" variant="ghost" onClick={() => setRestLeft(0)}>Skip</Button>
            </div>
          </div>
        ) : null}

        {/* Sets */}
        <div className="panel mt-3 p-4">
          <SectionTitle
            action={
              <Button size="sm" variant="outline" onClick={() => training.addSet(0)}>
                + Set
              </Button>
            }
          >
            Sets
          </SectionTitle>
          <div className="mt-2 space-y-2">
            {entry.sets.map((set, si) => {
              const logged = set.reps > 0;
              return (
                <div key={si} className={cx("rounded-xl p-3", logged ? "bg-success/10" : "bg-surface/40")}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground-muted">SET {si + 1}</span>
                    <button
                      type="button"
                      aria-label={logged ? `Set ${si + 1} logged` : `Log set ${si + 1}`}
                      onClick={() => {
                        if (logged) return;
                        training.logSet(0, si, set.weight, set.reps);
                        const rest = ex.equipment.includes("bodyweight") ? 60 : 90;
                        setRestTotal(rest);
                        setRestLeft(rest);
                      }}
                      className={cx(
                        "flex h-11 w-11 items-center justify-center rounded-xl tap-scale",
                        logged ? "bg-success text-background" : "bg-primary text-primary-foreground",
                      )}
                    >
                      {logged ? <Check size={18} /> : <Check size={18} className="opacity-40" />}
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-4">
                    <label className="flex items-center gap-2 text-xs text-foreground-muted">
                      kg
                      <Stepper
                        value={set.weight}
                        onChange={(v) => training.logSet(0, si, v, set.reps)}
                        step={2.5}
                        min={0}
                        max={500}
                      />
                    </label>
                    <label className="flex items-center gap-2 text-xs text-foreground-muted">
                      reps
                      <Stepper
                        value={set.reps}
                        onChange={(v) => training.logSet(0, si, set.weight, v)}
                        min={0}
                        max={100}
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[10px] text-foreground-muted/60">
            Check marks a set as done and starts the {restTotal ? `${restTotal}s` : "90s"} rest timer.
          </p>
        </div>

        {/* Next up */}
        {active.entries[1] ? (
          <div className="panel mt-3 flex items-center justify-between p-3">
            <div>
              <p className="haptic-label text-[10px] text-foreground-muted">Next</p>
              <p className="text-sm font-medium">{getExercise(active.entries[1].exerciseId)?.name}</p>
            </div>
            <ChevronRight size={16} className="text-foreground-muted" />
          </div>
        ) : null}

        {/* Controls */}
        {swapOpen ? (
          <div className="panel mt-3 p-4">
            <SectionTitle>Replace exercise</SectionTitle>
            <p className="mt-1 text-xs text-foreground-muted">Suggestions match movement pattern and primary muscle — biomechanics are never identical.</p>
            <div className="mt-2 space-y-1.5">
              {substitutionOptions(ex.id).map((opt) => {
                const alt = getExercise(opt.id);
                if (!alt) return null;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      training.replaceActiveExercise(opt.id);
                      setSwapOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl bg-surface/40 px-3 py-2.5 text-left text-sm tap-scale hover:bg-surface"
                  >
                    <span>{alt.name}</span>
                    <span className="text-[10px] text-foreground-muted">{RELATION_LABELS[opt.relation]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="mt-3 grid grid-cols-3 gap-2">
          <Button variant="outline" onClick={() => setSwapOpen(!swapOpen)}>
            <ArrowLeftRight size={15} /> Replace
          </Button>
          <Button variant="outline" onClick={() => training.skipExercise()}>
            <SkipForward size={15} /> Skip
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              training.finishSession();
              const last = training.sessions[training.sessions.length - 1];
              setFinished(last && last.completed ? last : ({ ...active, completed: true, entries: active.entries.filter((e) => e.sets.some((s) => s.reps > 0)) } as WorkoutSession));
            }}
          >
            <X size={15} /> Finish
          </Button>
        </div>
        <Button
          variant="ghost"
          className="mt-2 w-full"
          onClick={() => training.discardSession()}
        >
          Discard session
        </Button>
      </div>
    </PageBody>
  );
}
