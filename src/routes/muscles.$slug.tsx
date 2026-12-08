import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Crosshair, Dumbbell, Target } from "lucide-react";
import { Badge, Button, LinkButton, PageBody, PageHeader, Panel, SectionTitle, StatTile, cx } from "@/components/ui";
import { getMuscleBySlug, MUSCLES, MUSCLE_GROUPS, muscleGroupLabel } from "@/data/muscles";
import { REGION_LABELS } from "@/data/bodyMeshes";
import { buildMuscleInvolvement, exercisesForMuscle } from "@/data/exercises";
import { PRIORITY_META, useAnatomy, usePriorities, type PriorityLevel } from "@/stores/user";
import { useTraining } from "@/stores/training";
import { recoveryEstimates, trainingFrequency } from "@/lib/analytics";
import { notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/muscles/$slug")({
  ssr: false,
  head: ({ params }) => {
    const muscle = getMuscleBySlug(params.slug);
    const title = muscle ? `${muscle.name} — Muscle Map` : "Muscle Map";
    const description = muscle
      ? `${muscle.name} anatomy, function and every exercise that targets it.`
      : "Muscle anatomy and exercises.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: MuscleDetail,
});

const involvement = buildMuscleInvolvement();

function MuscleDetail() {
  const { slug } = Route.useParams();
  const muscle = getMuscleBySlug(slug);
  const priorities = usePriorities((s) => s.byMuscle);
  const setPriority = usePriorities((s) => s.setPriority);
  const { sessions, plans, schedule } = useTraining();
  const anatomy = useAnatomy();

  const recent = useMemo(
    () =>
      sessions
        .filter((s) => s.completed && s.entries.some((e) => !e.skipped && e.sets.some((st) => st.reps > 0)))
        .slice(-4)
        .reverse(),
    [sessions],
  );

  if (!muscle) throw notFound();

  const level: PriorityLevel = priorities[muscle.id] ?? "unassigned";
  const related = muscle.related.map((id) => MUSCLES.find((m) => m.id === id)).filter(Boolean);
  const exercises = exercisesForMuscle(muscle.id);
  const freq = trainingFrequency(sessions, 28).get(muscle.id);
  const est = recoveryEstimates(sessions).get(muscle.id);
  const meshRegion = REGION_LABELS[muscle.meshRegion];

  return (
    <PageBody className="min-h-screen studio-bg px-4 py-6">
      <div className="mx-auto max-w-2xl">
        <PageHeader
          title={muscle.name}
          subtitle={meshRegion}
          back="/"
          action={<Badge color="var(--color-primary)">{MUSCLE_GROUPS[muscle.group].label}</Badge>}
        />

        <div className="mb-4 flex flex-wrap gap-1.5">
          {muscle.aliases.map((a) => (
            <span key={a} className="rounded-full border border-border bg-surface/40 px-3 py-1 text-xs text-foreground-muted">
              {a}
            </span>
          ))}
        </div>

        {/* Actions */}
        <div className="mb-4 grid grid-cols-3 gap-2">
          <LinkButton to="/exercises" search={{ muscle: muscle.slug }} className="flex-col gap-1 py-3">
            <Dumbbell size={18} />
            <span className="text-[11px]">Explore exercises</span>
          </LinkButton>
          <Button
            variant={anatomy.isolated ? "amber" : "outline"}
            className="flex-col gap-1 py-3"
            onClick={() => {
              anatomy.select(muscle.id);
              anatomy.setIsolated(true);
              anatomy.setView("front");
            }}
          >
            <Crosshair size={18} />
            <span className="text-[11px]">{anatomy.isolated ? "Isolating" : "Isolate muscle"}</span>
          </Button>
          <Button variant="outline" className="flex-col gap-1 py-3" onClick={() => setPriority(muscle.id, level === "high" ? "unassigned" : "high")}>
            <Target size={18} />
            <span className="text-[11px]">{level === "high" ? "In priorities" : "Add priority"}</span>
          </Button>
        </div>

        {/* Priority selector */}
        <Panel className="mb-4">
          <SectionTitle>Training priority</SectionTitle>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(Object.keys(PRIORITY_META) as PriorityLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setPriority(muscle.id, lvl)}
                style={level === lvl ? { background: PRIORITY_META[lvl].color, color: "var(--color-background)", borderColor: PRIORITY_META[lvl].color } : undefined}
                className={cx(
                  "rounded-full border px-3 py-1.5 text-xs font-medium tap-scale",
                  level === lvl ? "" : "border-border bg-surface/40 text-foreground-muted",
                )}
              >
                {PRIORITY_META[lvl].label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-foreground-muted">
            Your priorities are personal goals, not measurements — set them from how you want to develop, and the dashboard will explain its suggestions.
          </p>
        </Panel>

        {/* Stats */}
        <div className="mb-4 grid grid-cols-3 gap-2">
          <StatTile label="Exercises" value={exercises.length} hint="in seeded library" />
          <StatTile label="Frequency" value={freq?.days ?? 0} hint="days / 4 weeks" />
          <StatTile
            label="Recovery"
            value={est?.hoursSince == null ? "—" : est.hoursSince >= 48 ? "Rested" : `${Math.round(est.hoursSince)}h`}
            hint="estimate, not a measurement"
            accent={est?.recovered ? "var(--color-success)" : "var(--color-warning)"}
          />
        </div>

        {/* Anatomy */}
        <Panel className="mb-4">
          <SectionTitle>Function</SectionTitle>
          <p className="mt-2 text-sm text-foreground-muted">{muscle.function}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-foreground-muted">Origin</p>
              <p className="mt-1 text-sm">{muscle.origin}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-foreground-muted">Insertion</p>
              <p className="mt-1 text-sm">{muscle.insertion}</p>
            </div>
          </div>
          {muscle.subdivisions ? (
            <>
              <SectionTitle>Subdivisions</SectionTitle>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {muscle.subdivisions.map((s) => (
                  <span key={s.id} className="rounded-lg border border-border bg-surface/40 px-3 py-1 text-xs">
                    {s.name} <span className="text-foreground-muted">({s.id})</span>
                  </span>
                ))}
              </div>
            </>
          ) : null}
          <SectionTitle>Primary movements</SectionTitle>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {muscle.movements.map((m) => (
              <span key={m} className="rounded-lg bg-primary/10 px-3 py-1 text-xs text-primary">
                {m}
              </span>
            ))}
          </div>
        </Panel>

        {/* Related muscles */}
        <Panel className="mb-4">
          <SectionTitle>Related muscles</SectionTitle>
          <div className="mt-2 flex flex-wrap gap-2">
            {related.map((m) => (
              <Link
                key={m!.id}
                to="/muscles/$slug"
                params={{ slug: m!.slug }}
                className="rounded-xl border border-border bg-surface/40 px-3 py-2 text-sm tap-scale hover:border-primary/60"
              >
                {m!.name}
              </Link>
            ))}
          </div>
        </Panel>

        {/* Recent history */}
        <Panel className="mb-4">
          <SectionTitle>Recent training history</SectionTitle>
          {recent.length === 0 ? (
            <p className="mt-2 text-sm text-foreground-muted">No sessions logged yet — start one from the Planner.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {recent
                .filter((s) => s.entries.some((e) => exercises.some((ex) => ex.id === e.exerciseId)))
                .slice(0, 3)
                .map((s) => {
                  const hits = s.entries.filter((e) => exercises.some((ex) => ex.id === e.exerciseId));
                  const sets = hits.reduce((acc, e) => acc + e.sets.filter((st) => st.reps > 0).length, 0);
                  return (
                    <li key={s.id} className="flex items-center justify-between rounded-xl bg-surface/40 px-3 py-2 text-sm">
                      <div>
                        <p className="font-medium">{s.name}</p>
                        <p className="text-xs text-foreground-muted">{new Date(s.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {sets} sets involving {muscle.name}</p>
                      </div>
                      <Badge color="var(--color-success)">Logged</Badge>
                    </li>
                  );
                })}
              {recent.every((s) => !s.entries.some((e) => exercises.some((ex) => ex.id === e.exerciseId))) ? (
                <li className="text-sm text-foreground-muted">No recent sessions touched this muscle.</li>
              ) : null}
            </ul>
          )}
        </Panel>

        {/* Exercise preview */}
        <Panel>
          <SectionTitle
            action={
              <LinkButton to="/exercises" search={{ muscle: muscle.slug }} variant="ghost" size="sm">
                View all →
              </LinkButton>
            }
          >
            Exercises for {muscle.name}
          </SectionTitle>
          <div className="mt-3 grid gap-2">
            {exercises.slice(0, 6).map((ex) => (
              <Link
                key={ex.id}
                to="/exercises/$id"
                params={{ id: ex.id }}
                className="flex items-center justify-between rounded-xl bg-surface/40 px-3 py-2.5 tap-scale hover:bg-surface"
              >
                <div>
                  <p className="text-sm font-medium">{ex.name}</p>
                  <p className="text-xs text-foreground-muted">
                    {ex.category} · {ex.difficulty}
                  </p>
                </div>
                <span className="text-foreground-muted">→</span>
              </Link>
            ))}
          </div>
          <p className="mt-3 text-[10px] text-foreground-muted/70">
            Sample seeded library · {muscleGroupLabel(muscle.group)} group
          </p>
        </Panel>
      </div>
    </PageBody>
  );
}
