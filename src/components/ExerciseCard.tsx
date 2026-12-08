import { Link } from "@tanstack/react-router";
import {
  BicepsFlexed,
  Dumbbell,
  Heart,
  MoveDiagonal,
  MoveDown,
  MoveHorizontal,
  MoveUp,
  MoveUpRight,
  ArrowDownToLine,
  Footprints,
  RotateCw,
  Shield,
  PersonStanding,
  type LucideIcon,
} from "lucide-react";
import { getExercise, MOVEMENT_PATTERNS } from "@/data/exercises";
import { equipmentNames, getEquipment } from "@/data/equipment";
import { getMuscleById, MUSCLE_GROUPS } from "@/data/muscles";
import { useFavourites } from "@/stores/user";
import { Badge, cx } from "./ui";

const PATTERN_ICONS: Record<string, LucideIcon> = {
  "horizontal-push": MoveHorizontal,
  "vertical-push": MoveUpRight,
  "horizontal-pull": MoveHorizontal,
  "vertical-pull": ArrowDownToLine,
  squat: MoveDown,
  hinge: MoveDiagonal,
  "elbow-flexion": BicepsFlexed,
  "elbow-extension": MoveUp,
  "shoulder-abduction": MoveDiagonal,
  "shoulder-extension": MoveDiagonal,
  "shoulder-rotation": RotateCw,
  "shoulder-press": MoveUpRight,
  "hip-thrust": MoveUp,
  "hip-abduction": MoveDiagonal,
  "hip-adduction": MoveHorizontal,
  "knee-extension": MoveUp,
  "knee-flexion": MoveDown,
  "ankle-plantarflexion": Footprints,
  "ankle-dorsiflexion": Footprints,
  "spinal-flexion": PersonStanding,
  "anti-extension": Shield,
  "trunk-rotation": RotateCw,
  "wrist-flexion": BicepsFlexed,
  "wrist-extension": RotateCw,
};

const DIFFICULTY_COLOR: Record<string, string> = {
  beginner: "var(--color-success)",
  intermediate: "var(--color-selected)",
  advanced: "var(--color-danger)",
};

export function ExerciseCard({ id }: { id: string }) {
  const ex = getExercise(id);
  const favourites = useFavourites();
  if (!ex) return null;
  const Icon = PATTERN_ICONS[ex.pattern] ?? Dumbbell;
  const primaryName = ex.primary.length ? (getMuscleById(ex.primary[0] ?? "")?.name ?? "") : "";
  const fav = favourites.ids.includes(ex.id);

  return (
    <div className="panel relative flex items-center gap-3 p-3">
      <Link
        to="/exercises/$id"
        params={{ id: ex.id }}
        className="flex min-w-0 flex-1 items-center gap-3"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon size={22} />
        </span>
        <span className="min-w-0">
          <span className="block truncate font-display text-sm font-semibold">{ex.name}</span>
          <span className="block truncate text-xs text-foreground-muted">
            {primaryName}
            {ex.primary.length > 1 ? ` +${ex.primary.length - 1}` : ""} · {equipmentNames(ex.equipment.slice(0, 2))}
            {ex.equipment.length > 2 ? "…" : ""}
          </span>
          <span className="mt-1 flex items-center gap-1.5">
            <Badge color={DIFFICULTY_COLOR[ex.difficulty]}>{ex.difficulty}</Badge>
            <span className="text-[10px] uppercase tracking-wider text-foreground-muted">
              {ex.category} · {MOVEMENT_PATTERNS[ex.pattern]}
            </span>
          </span>
        </span>
      </Link>
      <button
        type="button"
        aria-label={fav ? "Remove from favourites" : "Add to favourites"}
        onClick={() => favourites.toggle(ex.id)}
        className={cx("rounded-full p-2 tap-scale", fav ? "text-selected" : "text-foreground-muted hover:text-foreground")}
      >
        <Heart size={18} fill={fav ? "currentColor" : "none"} />
      </button>
    </div>
  );
}

/** Compact equipment + muscle summary used on detail pages. */
export function ExerciseMetaChips({ id }: { id: string }) {
  const ex = getExercise(id);
  if (!ex) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {ex.equipment.map((eqId) => {
        const eq = getEquipment(eqId);
        return eq ? (
          <span key={eqId} className="rounded-full border border-border bg-surface/40 px-3 py-1 text-xs text-foreground-muted">
            {eq.name}
          </span>
        ) : null;
      })}
      <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs text-primary">
        {MUSCLE_GROUPS[getMuscleById(ex.primary[0] ?? "")?.group ?? "chest"].label}
      </span>
    </div>
  );
}
