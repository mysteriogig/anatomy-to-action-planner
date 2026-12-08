import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { EXERCISES, getExercise, MOVEMENT_PATTERNS } from "@/data/exercises";
import { EQUIPMENT, EQUIPMENT_CATEGORIES, EQUIPMENT_CATEGORY_ORDER, getEquipment } from "@/data/equipment";
import { MUSCLES, MUSCLE_GROUPS, getMuscleBySlug, type MuscleGroupId } from "@/data/muscles";
import { useFavourites, useProfile } from "@/stores/user";
import { ExerciseCard } from "@/components/ExerciseCard";
import { Button, Chip, EmptyState, PageBody, cx } from "@/components/ui";

export const Route = createFileRoute("/exercises/")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>) => ({
    muscle: typeof search["muscle"] === "string" ? search["muscle"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Exercise Library — Muscle Map" },
      {
        name: "description",
        content: "Search and filter every exercise by muscle, equipment, difficulty, movement pattern and more.",
      },
      { property: "og:title", content: "Exercise Library — Muscle Map" },
      { property: "og:description", content: "Every exercise, filtered by muscle, equipment and goal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ExerciseLibrary,
});

type LibraryMode = "all" | "equipment" | "favourites";
const DIFFICULTY_ORDER = { beginner: 0, intermediate: 1, advanced: 2 } as const;

function ExerciseLibrary() {
  const { muscle: muscleParam } = Route.useSearch();
  const navigate = Route.useNavigate();
  const favourites = useFavourites();
  const profile = useProfile();

  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<LibraryMode>("all");
  const [group, setGroup] = useState<MuscleGroupId | null>(
    muscleParam ? (getMuscleBySlug(muscleParam)?.group ?? null) : null,
  );
  const [muscleFilter, setMuscleFilter] = useState<string | null>(
    muscleParam ? (getMuscleBySlug(muscleParam)?.id ?? null) : null,
  );
  const [difficulty, setDifficulty] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null); // compound | isolation
  const [pattern, setPattern] = useState<string | null>(null);
  const [unilateralOnly, setUnilateralOnly] = useState(false);
  const [equipmentFilter, setEquipmentFilter] = useState<string[]>([]);
  const [equipmentCategory, setEquipmentCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<"name" | "difficulty">("name");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let list = [...EXERCISES];
    if (mode === "favourites") list = list.filter((e) => favourites.ids.includes(e.id));
    if (mode === "equipment") {
      const owned = new Set(profile.equipmentIds);
      list = list.filter((e) => e.equipment.some((eq) => owned.has(eq)));
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          MOVEMENT_PATTERNS[e.pattern]?.toLowerCase().includes(q) ||
          e.primary.some((m) => (MUSCLES.find((mm) => mm.id === m)?.name ?? "").toLowerCase().includes(q)),
      );
    }
    if (group) list = list.filter((e) => e.primary.some((m) => MUSCLES.find((mm) => mm.id === m)?.group === group));
    if (muscleFilter) list = list.filter((e) => e.primary.includes(muscleFilter) || e.secondary.includes(muscleFilter));
    if (difficulty) list = list.filter((e) => e.difficulty === difficulty);
    if (category) list = list.filter((e) => e.category === category);
    if (pattern) list = list.filter((e) => e.pattern === pattern);
    if (unilateralOnly) list = list.filter((e) => e.unilateral);
    if (equipmentFilter.length)
      list = list.filter((e) => e.equipment.some((eq) => equipmentFilter.includes(eq)));
    list.sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name) : DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty] || a.name.localeCompare(b.name),
    );
    return list;
  }, [query, group, muscleFilter, difficulty, category, pattern, unilateralOnly, equipmentFilter, sort, mode, favourites.ids, profile.equipmentIds]);

  const activeFilterCount =
    (group ? 1 : 0) + (muscleFilter ? 1 : 0) + (difficulty ? 1 : 0) + (category ? 1 : 0) + (pattern ? 1 : 0) + (unilateralOnly ? 1 : 0) + equipmentFilter.length;

  const clearAll = () => {
    setGroup(null);
    setMuscleFilter(null);
    setDifficulty(null);
    setCategory(null);
    setPattern(null);
    setUnilateralOnly(false);
    setEquipmentFilter([]);
    void navigate({ search: { muscle: undefined } });
  };

  const musclesInGroup = group ? MUSCLES.filter((m) => m.group === group) : MUSCLES;
  const equipmentInCategory = equipmentCategory ? EQUIPMENT.filter((e) => e.category === equipmentCategory) : EQUIPMENT;

  return (
    <PageBody className="min-h-screen studio-bg px-4 py-6">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-display text-2xl font-bold tracking-tight">Exercise Library</h1>
        <p className="text-sm text-foreground-muted">
          {filtered.length} exercises · sample seeded library, source adapters ready for wger / kinetic.place / free-exercise-db
        </p>

        {/* Search */}
        <div className="relative mt-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search exercises, muscles, patterns…"
            className="h-11 w-full rounded-xl border border-border bg-card pl-9 pr-10 text-sm outline-none placeholder:text-foreground-muted focus:border-primary"
          />
          {query ? (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted">
              <X size={16} />
            </button>
          ) : null}
        </div>

        {/* Modes */}
        <div className="mt-3 flex gap-1.5">
          {(
            [
              { id: "all", label: "All exercises" },
              { id: "equipment", label: "My equipment" },
              { id: "favourites", label: "Favourites" },
            ] as { id: LibraryMode; label: string }[]
          ).map((m) => (
            <Chip key={m.id} active={mode === m.id} onClick={() => setMode(m.id)}>
              {m.label}
            </Chip>
          ))}
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className={cx(
              "ml-auto flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium tap-scale",
              activeFilterCount ? "border-primary bg-primary/15 text-primary" : "border-border bg-surface/40 text-foreground-muted",
            )}
          >
            <SlidersHorizontal size={13} /> Filters{activeFilterCount ? ` (${activeFilterCount})` : ""}
          </button>
        </div>

        {/* Quick muscle group chips */}
        <div className="mt-3 flex gap-1.5 overflow-x-auto scrollbar-none">
          <Chip active={!group} onClick={() => { setGroup(null); setMuscleFilter(null); }}>
            All muscles
          </Chip>
          {(Object.keys(MUSCLE_GROUPS) as MuscleGroupId[]).map((g) => (
            <Chip key={g} active={group === g} onClick={() => { setGroup(g); setMuscleFilter(null); }}>
              {MUSCLE_GROUPS[g].label}
            </Chip>
          ))}
        </div>

        {/* Filter panel */}
        {showFilters ? (
          <div className="panel mt-3 space-y-3 p-4">
            {/* Individual muscle */}
            <div>
              <p className="haptic-label mb-1.5 text-[10px] text-foreground-muted">Individual muscle</p>
              <div className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
                <Chip active={!muscleFilter} onClick={() => setMuscleFilter(null)}>Any</Chip>
                {musclesInGroup.map((m) => (
                  <Chip key={m.id} active={muscleFilter === m.id} onClick={() => setMuscleFilter(m.id)}>
                    {m.name}
                  </Chip>
                ))}
              </div>
            </div>
            {/* Difficulty + type */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="haptic-label mb-1.5 text-[10px] text-foreground-muted">Difficulty</p>
                <div className="flex flex-wrap gap-1.5">
                  {["beginner", "intermediate", "advanced"].map((d) => (
                    <Chip key={d} active={difficulty === d} onClick={() => setDifficulty(difficulty === d ? null : d)}>
                      {d}
                    </Chip>
                  ))}
                </div>
              </div>
              <div>
                <p className="haptic-label mb-1.5 text-[10px] text-foreground-muted">Type</p>
                <div className="flex flex-wrap gap-1.5">
                  {["compound", "isolation"].map((c) => (
                    <Chip key={c} active={category === c} onClick={() => setCategory(category === c ? null : c)}>
                      {c}
                    </Chip>
                  ))}
                  <Chip active={unilateralOnly} onClick={() => setUnilateralOnly(!unilateralOnly)}>
                    Unilateral
                  </Chip>
                </div>
              </div>
            </div>
            {/* Movement pattern */}
            <div>
              <p className="haptic-label mb-1.5 text-[10px] text-foreground-muted">Movement pattern</p>
              <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
                <Chip active={!pattern} onClick={() => setPattern(null)}>Any</Chip>
                {Object.entries(MOVEMENT_PATTERNS).map(([k, label]) => (
                  <Chip key={k} active={pattern === k} onClick={() => setPattern(pattern === k ? null : k)}>
                    {label}
                  </Chip>
                ))}
              </div>
            </div>
            {/* Equipment */}
            <div>
              <p className="haptic-label mb-1.5 text-[10px] text-foreground-muted">Equipment</p>
              <div className="flex flex-wrap gap-1.5">
                <Chip active={!equipmentCategory} onClick={() => { setEquipmentCategory(null); setEquipmentFilter([]); }}>
                  All
                </Chip>
                {EQUIPMENT_CATEGORY_ORDER.map((cat) => (
                  <Chip
                    key={cat}
                    active={equipmentCategory === cat}
                    onClick={() => {
                      setEquipmentCategory(equipmentCategory === cat ? null : cat);
                      setEquipmentFilter([]);
                    }}
                  >
                    {EQUIPMENT_CATEGORIES[cat]}
                  </Chip>
                ))}
              </div>
              {equipmentCategory ? (
                <div className="mt-2 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
                  {equipmentInCategory.map((eq) => (
                    <Chip
                      key={eq.id}
                      active={equipmentFilter.includes(eq.id)}
                      onClick={() =>
                        setEquipmentFilter((prev) => (prev.includes(eq.id) ? prev.filter((p) => p !== eq.id) : [...prev, eq.id]))
                      }
                    >
                      {eq.name}
                    </Chip>
                  ))}
                </div>
              ) : null}
            </div>
            {/* Sort + reset */}
            <div className="flex items-center justify-between border-t border-border pt-3">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-foreground-muted">Sort:</span>
                <Chip active={sort === "name"} onClick={() => setSort("name")}>A–Z</Chip>
                <Chip active={sort === "difficulty"} onClick={() => setSort("difficulty")}>Difficulty</Chip>
              </div>
              <Button variant="outline" size="sm" onClick={clearAll}>
                Clear all
              </Button>
            </div>
          </div>
        ) : null}

        {/* Muscle filter banner */}
        {muscleFilter ? (
          <div className="mt-3 flex items-center justify-between rounded-xl border border-selected/40 bg-selected/10 px-3 py-2 text-sm">
            <span>
              Showing exercises for <strong>{MUSCLES.find((m) => m.id === muscleFilter)?.name}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setMuscleFilter(null);
                void navigate({ search: { muscle: undefined } });
              }}
              aria-label="Clear muscle filter"
            >
              <X size={15} />
            </button>
          </div>
        ) : null}

        {/* Results */}
        <div className="mt-4 grid gap-2">
          {filtered.length === 0 ? (
            <EmptyState
              title="No exercises match"
              body={
                mode === "favourites"
                  ? "Tap the heart on any exercise card to build your favourites list."
                  : "Try clearing a filter or searching for a different term."
              }
              action={
                <Button variant="outline" size="sm" onClick={clearAll}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            filtered.map((e) => <ExerciseCard key={e.id} id={e.id} />)
          )}
        </div>

        <p className="mt-6 text-center text-[10px] text-foreground-muted/60">
          Muscle involvement shown here is curated seed data, not measured activation. External source integrations are planned, not connected.
        </p>
      </div>
    </PageBody>
  );
}
