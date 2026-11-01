import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { EQUIPMENT } from "@/data/equipment";

// ── Shared safe storage (no window access during SSR graph evaluation) ──
function safeStorage() {
  const store = {
    getItem: (name: string): string | null => {
      if (typeof window === "undefined") return null;
      return window.localStorage.getItem(name);
    },
    setItem: (name: string, value: string) => {
      if (typeof window === "undefined") return;
      window.localStorage.setItem(name, value);
    },
    removeItem: (name: string) => {
      if (typeof window === "undefined") return;
      window.localStorage.removeItem(name);
    },
  };
  return store;
}

export function persisted<T>(
  name: string,
  initializer: (set: any, get: any) => T,
) {
  return create<T>()(
    persist(initializer, {
      name,
      storage: createJSONStorage(safeStorage),
      // Data shape may evolve across versions; drop unknown keys silently.
      version: 1,
      merge: (persistedState: any, currentState: any) => ({
        ...currentState,
        ...(persistedState ?? {}),
      }),
    }),
  );
}

// ── Profile ────────────────────────────────────────────────────
export type Sex = "male" | "female";
export type Units = "metric" | "imperial";
export type Experience = "beginner" | "intermediate" | "advanced";
export type Goal = "hypertrophy" | "strength" | "endurance" | "recomposition" | "general";

export interface UserProfile {
  onboarded: boolean;
  name: string;
  age: number;
  heightCm: number;
  weightKg: number;
  sex: Sex;
  units: Units;
  goal: Goal;
  experience: Experience;
  trainingDaysPerWeek: number;
  sessionMinutes: number;
  equipmentIds: string[];
  defaultView: "front" | "back";
  shareAnonymousData: boolean;
}

const FULL_GYM = EQUIPMENT.map((e) => e.id);

export const DEFAULT_PROFILE: UserProfile = {
  onboarded: false,
  name: "Athlete",
  age: 26,
  heightCm: 178,
  weightKg: 76,
  sex: "male",
  units: "metric",
  goal: "hypertrophy",
  experience: "intermediate",
  trainingDaysPerWeek: 5,
  sessionMinutes: 60,
  equipmentIds: FULL_GYM,
  defaultView: "front",
  shareAnonymousData: false,
};

export const useProfile = persisted<UserProfile & { update: (p: Partial<UserProfile>) => void; reset: () => void }>(
  "mm-profile",
  (set) => ({
    ...DEFAULT_PROFILE,
    update: (p) => set(p),
    reset: () => set({ ...DEFAULT_PROFILE }),
  }),
);

// ── Priorities ─────────────────────────────────────────────────
export type PriorityLevel = "critical" | "high" | "medium" | "low" | "unassigned";

export const PRIORITY_ORDER: PriorityLevel[] = ["critical", "high", "medium", "low", "unassigned"];

export const PRIORITY_META: Record<PriorityLevel, { label: string; color: string }> = {
  critical: { label: "Critical", color: "var(--color-danger)" },
  high: { label: "High", color: "var(--color-selected)" },
  medium: { label: "Medium", color: "var(--color-primary)" },
  low: { label: "Low", color: "var(--color-success)" },
  unassigned: { label: "Unassigned", color: "var(--color-muted-foreground)" },
};

/** Sample starting priorities — the user can change every one of them. */
export const SAMPLE_PRIORITIES: Record<string, PriorityLevel> = {
  "MUS-00024": "critical", // glute max
  "MUS-00001": "high", // pec major
  "MUS-00009": "high", // lats
  "MUS-00005": "medium", // lateral delts
  "MUS-00031": "high", // biceps femoris
  "MUS-00027": "medium", // rectus femoris
  "MUS-00014": "medium", // biceps
  "MUS-00017": "low", // triceps
  "MUS-00034": "low", // gastroc
  "MUS-00018": "low", // forearm flexors
};

export const usePriorities = persisted<{
  byMuscle: Record<string, PriorityLevel>;
  setPriority: (muscleId: string, level: PriorityLevel) => void;
  reset: () => void;
}>("mm-priorities", (set) => ({
  byMuscle: SAMPLE_PRIORITIES,
  setPriority: (muscleId, level) =>
    set((s: { byMuscle: Record<string, PriorityLevel> }) => ({
      byMuscle: { ...s.byMuscle, [muscleId]: level },
    })),
  reset: () => set({ byMuscle: SAMPLE_PRIORITIES }),
}));

// ── Favourites ─────────────────────────────────────────────────
export const useFavourites = persisted<{
  ids: string[];
  toggle: (exerciseId: string) => void;
  has: (exerciseId: string) => boolean;
}>("mm-favourites", (set, get) => ({
  ids: [],
  toggle: (exerciseId) =>
    set((s: { ids: string[] }) => ({
      ids: s.ids.includes(exerciseId)
        ? s.ids.filter((id) => id !== exerciseId)
        : [...s.ids, exerciseId],
    })),
  has: (exerciseId) => get().ids.includes(exerciseId),
}));

// ── Anatomy viewer state ───────────────────────────────────────
export type AnatomyView = "front" | "back" | "side";

export interface AnatomyState {
  selectedMuscleId: string | null;
  hoveredMuscleId: string | null;
  view: AnatomyView;
  isolated: boolean;
  showDeep: boolean;
  select: (muscleId: string | null) => void;
  hover: (muscleId: string | null) => void;
  setView: (view: AnatomyView) => void;
  setIsolated: (v: boolean) => void;
  setShowDeep: (v: boolean) => void;
  reset: () => void;
}

export const useAnatomy = create<AnatomyState>((set) => ({
  selectedMuscleId: null,
  hoveredMuscleId: null,
  view: "front",
  isolated: false,
  showDeep: true,
  select: (muscleId) => set({ selectedMuscleId: muscleId }),
  hover: (muscleId) => set({ hoveredMuscleId: muscleId }),
  setView: (view) => set({ view }),
  setIsolated: (isolated) => set({ isolated }),
  setShowDeep: (showDeep) => set({ showDeep }),
  reset: () =>
    set({ selectedMuscleId: null, hoveredMuscleId: null, isolated: false, view: "front" }),
}));
