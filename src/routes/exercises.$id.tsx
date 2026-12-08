import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Info } from "lucide-react";
import { getExercise, MOVEMENT_PATTERNS, type Exercise } from "@/data/exercises";
import { equipmentNames } from "@/data/equipment";
import { getMuscleById, MUSCLE_GROUPS } from "@/data/muscles";
import { useFavourites, useProfile } from "@/stores/user";
import { BodyViewer } from "@/features/anatomy/BodyViewer";
import { ExerciseMetaChips } from "@/components/ExerciseCard";
import { Badge, Button, LinkButton, PageBody, PageHeader, Panel, SectionTitle, cx } from "@/components/ui";
import { notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/exercises/$id")({
  ssr: false,
  head: ({ params }) => {
    const ex = getExercise(params.id);
    const title = ex ? `${ex.name} — Muscle Map` : "Exercise — Muscle Map";
    const description = ex
      ? `${ex.name}: muscles worked, step-by-step technique, mechanics and alternatives.`
      : "Exercise guide.";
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
  component: ExerciseDetail,
});

type Tab = "demonstration" | "anatomy" | "mechanics";

function ExerciseDetail() {
  const { id } = Route.useParams();
  const ex = getExercise(id);
  const favourites = useFavourites();
  const [tab, setTab] = useState<Tab>("demonstration");

  if (!ex) throw notFound();

  const fav = favourites.ids.includes(ex.id);
  const muscles = useMemo(
    () => ({
      primary: ex.primary.map((mid) => getMuscleById(mid)!).filter(Boolean),
      secondary: ex.secondary.map((mid) => getMuscleById(mid)!).filter(Boolean),
      stabilizers: ex.stabilizers.map((mid) => getMuscleById(mid)!).filter(Boolean),
    }),
    [ex],
  );

  return (
    <PageBody className="min-h-screen studio-bg px-4 py-6">
      <div className="mx-auto max-w-2xl">
        <PageHeader
          title={ex.name}
          subtitle={`${MOVEMENT_PATTERNS[ex.pattern]} · ${ex.unilateral ? "Unilateral" : "Bilateral"}`}
          back="/exercises"
          action={
            <Button
              variant={fav ? "amber" : "outline"}
              onClick={() => favourites.toggle(ex.id)}
              aria-label={fav ? "Remove from favourites" : "Add to favourites"}
            >
              <Heart size={18} fill={fav ? "currentColor" : "none"} />
            </Button>
          }
        />

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge color={ex.difficulty === "beginner" ? "var(--color-success)" : ex.difficulty === "advanced" ? "var(--color-danger)" : "var(--color-selected)"}>
            {ex.difficulty}
          </Badge>
          <Badge color="var(--color-primary)">{ex.category}</Badge>
          <span className="text-xs text-foreground-muted">{equipmentNames(ex.equipment)}</span>
        </div>

        <ExerciseMetaChips id={ex.id} />

        {/* Visualization modes */}
        <div className="mt-4 flex gap-1.5">
          {(
            [
              { id: "demonstration", label: "Demonstration" },
              { id: "anatomy", label: "Anatomy" },
              { id: "mechanics", label: "Mechanics" },
            ] as { id: Tab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cx(
                "flex-1 rounded-xl border px-3 py-2 text-xs font-semibold uppercase tracking-wider tap-scale",
                tab === t.id ? "border-primary bg-primary/15 text-primary" : "border-border bg-surface/40 text-foreground-muted",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-3">
          {tab === "demonstration" ? <Demonstration ex={ex} /> : null}
          {tab === "anatomy" ? <Anatomy ex={ex} /> : null}
          {tab === "mechanics" ? <Mechanics ex={ex} /> : null}
        </div>

        {/* Muscle involvement */}
        <Panel className="mt-4">
          <SectionTitle>Muscle involvement</SectionTitle>
          <MuscleRows label="Primary" color="var(--color-selected)" muscles={muscles.primary} />
          <MuscleRows label="Secondary" color="var(--color-primary)" muscles={muscles.secondary} />
          <MuscleRows label="Stabilizing" color="var(--color-success)" muscles={muscles.stabilizers} />
          <p className="mt-2 text-[10px] text-foreground-muted/70">
            Estimated muscle involvement from exercise analysis — not scientifically measured activation.
          </p>
        </Panel>

        {/* Alternatives */}
        <Panel className="mt-4">
          <SectionTitle>Alternative exercises</SectionTitle>
          <div className="mt-2 grid gap-2">
            {ex.alternatives.length === 0 ? (
              <p className="text-sm text-foreground-muted">No direct alternatives in the seeded library yet.</p>
            ) : (
              ex.alternatives.map((alt) => {
                const altEx = getExercise(alt.id);
                if (!altEx) return null;
                return (
                  <Link
                    key={alt.id}
                    to="/exercises/$id"
                    params={{ id: alt.id }}
                    className="flex items-center justify-between rounded-xl bg-surface/40 px-3 py-2.5 tap-scale hover:bg-surface"
                  >
                    <div>
                      <p className="text-sm font-medium">{altEx.name}</p>
                      <p className="text-[11px] text-foreground-muted">
                        {alt.relation === "similar-movement"
                          ? "Similar movement pattern"
                          : alt.relation === "same-primary-muscle"
                            ? "Same primary muscle"
                            : "Related exercise"}{" "}
                        · {altEx.difficulty}
                      </p>
                    </div>
                    <span className="text-foreground-muted">→</span>
                  </Link>
                );
              })
            )}
          </div>
          <p className="mt-2 text-[10px] text-foreground-muted/70">
            Alternatives match on muscle and movement pattern — biomechanics are never identical.
          </p>
        </Panel>

        {/* Variations */}
        <Panel className="mt-4">
          <SectionTitle>Variations</SectionTitle>
          <ul className="mt-2 space-y-2">
            {ex.variations.map((v) => (
              <li key={v.name} className="rounded-xl bg-surface/40 px-3 py-2">
                <p className="text-sm font-medium">{v.name}</p>
                <p className="text-xs text-foreground-muted">{v.note}</p>
              </li>
            ))}
          </ul>
        </Panel>

        {/* Technique */}
        <Panel className="mt-4">
          <SectionTitle>Common mistakes</SectionTitle>
          <ul className="mt-2 space-y-1.5">
            {ex.mistakes.map((m) => (
              <li key={m} className="flex gap-2 text-sm text-foreground-muted">
                <span className="text-danger">✕</span> {m}
              </li>
            ))}
          </ul>
          <div className="mt-3 flex gap-2 rounded-xl border border-warning/30 bg-warning/5 p-3">
            <Info size={16} className="mt-0.5 shrink-0 text-warning" />
            <p className="text-sm text-foreground-muted">{ex.safety}</p>
          </div>
        </Panel>

        <div className="mt-4 flex gap-2">
          <LinkButton to="/priorities" variant="outline" className="flex-1">
            Set training priorities
          </LinkButton>
        </div>
      </div>
    </PageBody>
  );
}

function MuscleRows({
  label,
  color,
  muscles,
}: {
  label: string;
  color: string;
  muscles: NonNullable<ReturnType<typeof getMuscleById>>[];
}) {
  if (muscles.length === 0) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <span className="w-20 text-[10px] uppercase tracking-wider text-foreground-muted">{label}</span>
      {muscles.map((m) => (
        <Link
          key={m.id}
          to="/muscles/$slug"
          params={{ slug: m.slug }}
          className="rounded-full px-3 py-1 text-xs font-medium"
          style={{ background: `color-mix(in oklab, ${color} 15%, transparent)`, color }}
        >
          {m.name}
        </Link>
      ))}
    </div>
  );
}

function Demonstration({ ex }: { ex: Exercise }) {
  return (
    <Panel>
      <div className="flex items-center justify-between rounded-xl bg-surface/40 p-4">
        <div>
          <p className="haptic-label text-[10px] text-foreground-muted">Movement pattern</p>
          <p className="font-display text-lg font-semibold">{MOVEMENT_PATTERNS[ex.pattern]}</p>
        </div>
        <div className="text-right">
          <p className="haptic-label text-[10px] text-foreground-muted">Tempo</p>
          <p className="font-display text-lg font-semibold">2 · 0 · 2</p>
          <p className="text-[10px] text-foreground-muted">lower · pause · lift</p>
        </div>
      </div>

      <SectionTitle>Starting position</SectionTitle>
      <p className="mt-1.5 text-sm text-foreground-muted">{ex.startingPosition}</p>

      <SectionTitle>Step by step</SectionTitle>
      <ol className="mt-2 space-y-2">
        {ex.steps.map((s, i) => (
          <li key={i} className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
              {i + 1}
            </span>
            <p className="text-sm text-foreground-muted">{s}</p>
          </li>
        ))}
      </ol>

      <SectionTitle>Breathing</SectionTitle>
      <p className="mt-1.5 text-sm text-foreground-muted">{ex.breathing}</p>

      <p className="mt-3 rounded-xl border border-border bg-background-secondary/60 p-3 text-[11px] text-foreground-muted">
        Video demonstrations will arrive with the external media sources (free-exercise-db). This breakdown comes from the seeded library and is fully editable data.
      </p>
    </Panel>
  );
}

function Anatomy({ ex }: { ex: Exercise }) {
  const profile = useProfile();
  const activation = useMemo(
    () => ({
      primary: new Set(ex.primary),
      secondary: new Set(ex.secondary),
      stabilizer: new Set(ex.stabilizers),
    }),
    [ex],
  );
  return (
    <div>
      <div className="panel h-[340px] overflow-hidden p-0">
        <BodyViewer
          className="h-full w-full"
          mode="activation"
          activation={activation}
          pulsePrimary
          sex={profile.sex}
          view={ex.primary.some((m) => getMuscleById(m)?.group === "glutes") ? "back" : "front"}
          label={`3D anatomy view highlighting muscles involved in ${ex.name}`}
        />
      </div>
      <div className="mt-2 flex flex-wrap gap-3 rounded-xl border border-border bg-background-secondary/60 px-3 py-2 text-xs">
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: "#FFB547" }} /> Primary</span>
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: "#5B9CFF" }} /> Secondary</span>
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: "#38B985" }} /> Stabilizing</span>
      </div>
      <p className="mt-1 text-center text-[10px] text-foreground-muted/60">
        Stylized 3D body — highlight colors are illustrative emphasis, not measured activation.
      </p>
    </div>
  );
}

function Mechanics({ ex }: { ex: Exercise }) {
  return (
    <Panel>
      <SectionTitle>Joint actions</SectionTitle>
      <p className="mt-1.5 text-sm text-foreground-muted">{ex.mechanics}</p>
      <SectionTitle>Range of motion</SectionTitle>
      <p className="mt-1.5 text-sm text-foreground-muted">{ex.rangeOfMotion}</p>
      <SectionTitle>Exercise type</SectionTitle>
      <p className="mt-1.5 text-sm text-foreground-muted">
        {ex.category === "compound" ? "Compound — multiple joints work together." : "Isolation — a single joint dominates."}{" "}
        {ex.unilateral ? "Trained one side at a time." : "Both sides move together."}
      </p>
    </Panel>
  );
}
