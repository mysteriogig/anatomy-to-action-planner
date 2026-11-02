import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Crosshair, Dumbbell, Eye, Info } from "lucide-react";
import { Badge, Button, cx } from "@/components/ui";
import { getMuscleById, MUSCLE_GROUPS } from "@/data/muscles";
import { buildMuscleInvolvement } from "@/data/exercises";
import { usePriorities, PRIORITY_META } from "@/stores/user";
import { useTraining } from "@/stores/training";
import { recoveryEstimates } from "@/lib/analytics";

const involvement = buildMuscleInvolvement();

/**
 * Bottom information panel for the anatomy explorer.
 * Shows the currently selected muscle and its actions.
 */
export function MuscleInfoPanel({
  muscleId,
  onIsolate,
  isolated,
}: {
  muscleId: string | null;
  onIsolate: () => void;
  isolated: boolean;
}) {
  const priorities = usePriorities((s) => s.byMuscle);
  const sessions = useTraining((s) => s.sessions);

  const muscle = muscleId ? getMuscleById(muscleId) : null;
  const level = muscle ? (priorities[muscle.id] ?? "unassigned") : null;
  const recovery = useMemo(() => recoveryEstimates(sessions), [sessions]);

  if (!muscle) {
    return (
      <div className="panel p-4">
        <div className="flex items-center gap-2 text-foreground-muted">
          <Info size={16} />
          <p className="text-sm">
            Tap any muscle on the body to inspect it. Drag to rotate, pinch or scroll to zoom, double-tap to reset.
          </p>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {["MUS-00001", "MUS-00009", "MUS-00024", "MUS-00014", "MUS-00020"].map((id) => {
            const m = getMuscleById(id)!;
            return (
              <Link
                key={id}
                to="/"
                className="rounded-full border border-border bg-surface/40 px-3 py-1 text-xs text-foreground-muted hover:text-foreground"
              >
                {m.name}
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  const rec = recovery.get(muscle.id);
  const count = involvement.get(muscle.id)?.primary.size ?? 0;

  return (
    <div className="panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg font-bold leading-tight">{muscle.name}</h2>
            {level && level !== "unassigned" ? <Badge color={PRIORITY_META[level].color}>{PRIORITY_META[level].label}</Badge> : null}
          </div>
          <p className="mt-0.5 text-xs text-foreground-muted">
            {MUSCLE_GROUPS[muscle.group].label} · {count} exercises · Last trained:{" "}
            {rec?.lastHours !== undefined
              ? "recently"
              : rec?.hoursSince != null
                ? `${Math.round(rec.hoursSince)}h ago`
                : "no history"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => useAnatomyReset()}
          aria-label="Clear selection"
          className="text-foreground-muted hover:text-foreground"
        >
          ✕
        </button>
      </div>

      <p className="mt-2 line-clamp-2 text-sm text-foreground-muted">{muscle.function}</p>

      <div className="mt-3 flex gap-2">
        <LinkButton to={`/exercises?muscle=${muscle.slug}`} className="flex-1">
          <Dumbbell size={16} /> Explore exercises
        </LinkButton>
        <LinkButton to={`/muscles/${muscle.slug}`} variant="outline" className="flex-1">
          Details
        </LinkButton>
        <Button variant={isolated ? "amber" : "outline"} onClick={onIsolate} aria-pressed={isolated}>
          <Crosshair size={16} /> {isolated ? "Show all" : "Isolate"}
        </Button>
      </div>
    </div>
  );
}

// Local import to avoid a circular-looking inline import in JSX above.
import { useAnatomy } from "@/stores/user";
import { LinkButton } from "@/components/ui";

function useAnatomyReset() {
  useAnatomy.getState().select(null);
}

export { Eye };
