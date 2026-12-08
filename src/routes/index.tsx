import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Layers, RotateCcw, ScanSearch, UserRound, Zap } from "lucide-react";
import { BodyViewer } from "@/features/anatomy/BodyViewer";
import { MuscleInfoPanel } from "@/features/anatomy/MuscleInfoPanel";
import { Chip, cx } from "@/components/ui";
import { useAnatomy, useProfile, usePriorities, type AnatomyView } from "@/stores/user";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Muscle Map — 3D Anatomy Explorer" },
      {
        name: "description",
        content:
          "Rotate a 3D muscular body, tap any muscle to inspect it, isolate it and jump straight to matching exercises.",
      },
      { property: "og:title", content: "Muscle Map — 3D Anatomy Explorer" },
      {
        property: "og:description",
        content: "Tap a muscle, learn its function, discover every exercise that targets it.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ExploreScreen,
});

const VIEW_CHIPS: { id: AnatomyView; label: string }[] = [
  { id: "front", label: "Front" },
  { id: "back", label: "Back" },
  { id: "side", label: "Side" },
];

function ExploreScreen() {
  const { selectedMuscleId, hoveredMuscleId, view, isolated, showDeep, select, hover, setView, setIsolated, setShowDeep } =
    useAnatomy();
  const priorities = usePriorities((s) => s.byMuscle);
  const sex = useProfile((s) => s.sex);
  const [resetToken, setResetToken] = useState(0);

  const bumpReset = () => setResetToken((t) => t + 1);

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-background lg:pl-20">
      {/* Top bar */}
      <header className="flex items-center justify-between px-4 pb-1 pt-3">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Zap size={18} />
          </span>
          <div>
            <h1 className="font-display text-base font-bold tracking-wide">MUSCLE MAP</h1>
            <p className="text-[10px] uppercase tracking-widest text-foreground-muted">Anatomy explorer</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/exercises"
            search={{ muscle: undefined }}
            aria-label="Search exercises"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface/50 text-foreground-muted tap-scale hover:text-foreground"
          >
            <ScanSearch size={18} />
          </Link>
          <Link
            to="/profile"
            aria-label="Profile"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface/50 text-foreground-muted tap-scale hover:text-foreground"
          >
            <UserRound size={18} />
          </Link>
        </div>
      </header>

      {/* 3D viewer */}
      <div className="relative min-h-0 flex-1">
        <BodyViewer
          className="absolute inset-0"
          view={view}
          resetToken={resetToken}
          onRequestReset={bumpReset}
          selectedMuscleId={selectedMuscleId}
          hoveredMuscleId={hoveredMuscleId}
          onSelect={select}
          onHover={hover}
          priorities={priorities}
          showDeep={showDeep}
          isolated={isolated}
          sex={sex}
        />
        <p className="pointer-events-none absolute right-3 top-2 text-[10px] text-foreground-muted/70">
          Stylized placeholder body · segmented anatomical GLB ready to load
        </p>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2 px-3 py-2">
        {VIEW_CHIPS.map((v) => (
          <Chip key={v.id} active={view === v.id} onClick={() => setView(v.id)}>
            {v.label}
          </Chip>
        ))}
        <Chip active={showDeep} onClick={() => setShowDeep(!showDeep)} color="var(--color-selected)">
          <span className="flex items-center gap-1">
            <Layers size={12} /> Deep layers
          </span>
        </Chip>
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={() => {
              useAnatomy.getState().reset();
              bumpReset();
            }}
            aria-label="Reset view and selection"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface/40 text-foreground-muted tap-scale hover:text-foreground"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* Info panel */}
      <div className="px-3 pb-3">
        <MuscleInfoPanel
          muscleId={selectedMuscleId}
          isolated={isolated}
          onIsolate={() => setIsolated(!isolated)}
        />
        <p className={cx("mt-2 text-center text-[10px] text-foreground-muted/60", isolated && "text-selected/80")}>
          {isolated
            ? "Isolated view — other muscles faded. Tap Show all to restore."
            : "Drag to rotate · scroll or pinch to zoom · double-tap to reset"}
        </p>
      </div>
    </div>
  );
}
