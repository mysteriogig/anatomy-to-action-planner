import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { EQUIPMENT, EQUIPMENT_CATEGORIES, EQUIPMENT_CATEGORY_ORDER } from "@/data/equipment";
import { MUSCLES, MUSCLE_GROUPS } from "@/data/muscles";
import {
  useFavourites,
  usePriorities,
  useProfile,
  type Experience,
  type Goal,
  type Sex,
  type Units,
  type UserProfile,
} from "@/stores/user";
import { useTraining, type TrainingState } from "@/stores/training";
import { Button, Chip, PageBody, PageHeader, Panel, SectionTitle, StatTile, Toggle, cx } from "@/components/ui";

export const Route = createFileRoute("/profile")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Profile & Onboarding — Muscle Map" },
      {
        name: "description",
        content: "Goals, experience, equipment, units and privacy controls for your Muscle Map.",
      },
      { property: "og:title", content: "Profile & Onboarding — Muscle Map" },
      { property: "og:description", content: "Your goals, equipment and preferences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfileScreen,
});

const GOALS: { id: Goal; label: string }[] = [
  { id: "hypertrophy", label: "Muscle growth" },
  { id: "strength", label: "Max strength" },
  { id: "endurance", label: "Endurance" },
  { id: "recomposition", label: "Recomposition" },
  { id: "general", label: "General fitness" },
];

const EXPERIENCE: { id: Experience; label: string; note: string }[] = [
  { id: "beginner", label: "Beginner", note: "Under 6 months" },
  { id: "intermediate", label: "Intermediate", note: "6 months – 2 years" },
  { id: "advanced", label: "Advanced", note: "2+ years" },
];

function ProfileScreen() {
  const profile = useProfile();
  const training = useTraining();

  if (!profile.onboarded) return <Onboarding />;
  return <Settings profile={profile} training={training} />;
}

// ── Onboarding wizard ──────────────────────────────────────────
function Onboarding() {
  const profile = useProfile();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState({ ...profile });
  const set = (patch: Partial<typeof draft>) => setDraft((d) => ({ ...d, ...patch }));

  const steps = ["The basics", "Your goals", "Your equipment", "Your schedule"];

  return (
    <PageBody className="min-h-screen studio-bg px-4 py-6">
      <div className="mx-auto max-w-md">
        <div className="mb-4 flex items-center gap-2">
          {steps.map((s, i) => (
            <div key={s} className={cx("h-1.5 flex-1 rounded-full transition-colors", i <= step ? "bg-primary" : "bg-surface")} />
          ))}
        </div>
        <PageHeader
          title={`Welcome — ${steps[step]}`}
          subtitle={`Step ${step + 1} of 4 · this sets your plan generator and display preferences.`}
        />

        {step === 0 ? (
          <Panel className="space-y-3">
            <Field label="Name">
              <input
                value={draft.name === "Athlete" ? "" : draft.name}
                onChange={(e) => set({ name: e.target.value || "Athlete" })}
                placeholder="Your name"
                className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none focus:border-primary"
              />
            </Field>
            <div className="grid grid-cols-3 gap-2">
              <Field label="Age">
                <NumberInput value={draft.age} onChange={(v) => set({ age: v })} min={14} max={90} />
              </Field>
              <Field label="Height (cm)">
                <NumberInput value={draft.heightCm} onChange={(v) => set({ heightCm: v })} min={120} max={230} />
              </Field>
              <Field label="Weight (kg)">
                <NumberInput value={draft.weightKg} onChange={(v) => set({ weightKg: v })} step={0.5} min={30} max={300} />
              </Field>
            </div>
            <Field label="Body model (changes the anatomical visualization only)">
              <div className="flex gap-1.5">
                {(["male", "female"] as Sex[]).map((s) => (
                  <Chip key={s} active={draft.sex === s} onClick={() => set({ sex: s })}>
                    {s === "male" ? "Male" : "Female"}
                  </Chip>
                ))}
              </div>
            </Field>
            <Field label="Units">
              <div className="flex gap-1.5">
                {(["metric", "imperial"] as Units[]).map((u) => (
                  <Chip key={u} active={draft.units === u} onClick={() => set({ units: u })}>
                    {u === "metric" ? "Metric (kg/cm)" : "Imperial (lb/in)"}
                  </Chip>
                ))}
              </div>
            </Field>
          </Panel>
        ) : null}

        {step === 1 ? (
          <Panel className="space-y-3">
            <Field label="Primary goal">
              <div className="flex flex-wrap gap-1.5">
                {GOALS.map((g) => (
                  <Chip key={g.id} active={draft.goal === g.id} onClick={() => set({ goal: g.id })}>
                    {g.label}
                  </Chip>
                ))}
              </div>
            </Field>
            <Field label="Training experience">
              <div className="grid gap-1.5">
                {EXPERIENCE.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => set({ experience: e.id })}
                    className={cx(
                      "flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm tap-scale",
                      draft.experience === e.id ? "border-primary bg-primary/10" : "border-border bg-surface/40",
                    )}
                  >
                    <span className="font-medium">{e.label}</span>
                    <span className="text-xs text-foreground-muted">{e.note}</span>
                  </button>
                ))}
              </div>
            </Field>
            <p className="text-[11px] text-foreground-muted">
              Recommendations use your goals, experience and training history — never body-type labels or photo assessment.
            </p>
          </Panel>
        ) : null}

        {step === 2 ? (
          <Panel>
            <Field label="Select everything you have access to">
              {EQUIPMENT_CATEGORY_ORDER.map((cat) => (
                <div key={cat} className="mt-2">
                  <p className="haptic-label mb-1 text-[10px] text-foreground-muted">{EQUIPMENT_CATEGORIES[cat]}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {EQUIPMENT.filter((e) => e.category === cat).map((e) => (
                      <Chip
                        key={e.id}
                        active={draft.equipmentIds.includes(e.id)}
                        onClick={() =>
                          set({
                            equipmentIds: draft.equipmentIds.includes(e.id)
                              ? draft.equipmentIds.filter((i) => i !== e.id)
                              : [...draft.equipmentIds, e.id],
                          })
                        }
                      >
                        {e.name}
                      </Chip>
                    ))}
                  </div>
                </div>
              ))}
            </Field>
          </Panel>
        ) : null}

        {step === 3 ? (
          <Panel className="space-y-3">
            <Field label={`Training days per week: ${draft.trainingDaysPerWeek}`}>
              <input
                type="range"
                min={2}
                max={6}
                value={draft.trainingDaysPerWeek}
                onChange={(e) => set({ trainingDaysPerWeek: Number(e.target.value) })}
                className="w-full accent-[var(--color-primary)]"
              />
            </Field>
            <Field label="Session length">
              <div className="flex gap-1.5">
                {[30, 45, 60, 90].map((m) => (
                  <Chip key={m} active={draft.sessionMinutes === m} onClick={() => set({ sessionMinutes: m })}>
                    {m} min
                  </Chip>
                ))}
              </div>
            </Field>
            <Field label="Default anatomy view">
              <div className="flex gap-1.5">
                {(["front", "back"] as const).map((v) => (
                  <Chip key={v} active={draft.defaultView === v} onClick={() => set({ defaultView: v })}>
                    {v === "front" ? "Front first" : "Back first"}
                  </Chip>
                ))}
              </div>
            </Field>
            <div className="flex items-center justify-between rounded-xl bg-surface/40 px-3 py-3">
              <div className="pr-3">
                <p className="text-sm font-medium">Anonymous usage analytics</p>
                <p className="text-[11px] text-foreground-muted">Optional. All personal data stays on this device in this first draft.</p>
              </div>
              <Toggle checked={draft.shareAnonymousData} onChange={(v) => set({ shareAnonymousData: v })} label="Anonymous usage analytics" />
            </div>
          </Panel>
        ) : null}

        <div className="mt-4 flex gap-2">
          {step > 0 ? (
            <Button variant="outline" onClick={() => setStep((s) => s - 1)} className="flex-1">
              Back
            </Button>
          ) : null}
          {step < 3 ? (
            <Button onClick={() => setStep((s) => s + 1)} className="flex-1">
              Continue
            </Button>
          ) : (
            <Button
              className="flex-1"
              onClick={() => profile.update({ ...draft, onboarded: true })}
            >
              Start training
            </Button>
          )}
        </div>
      </div>
    </PageBody>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-foreground-muted">{label}</span>
      {children}
    </label>
  );
}

function NumberInput({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 9999,
}: {
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
}) {
  return (
    <input
      type="number"
      value={value}
      step={step}
      min={min}
      max={max}
      onChange={(e) => onChange(Math.min(max, Math.max(min, Number(e.target.value))))}
      className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none focus:border-primary"
    />
  );
}

// ── Settings (after onboarding) ────────────────────────────────
function Settings({
  profile,
  training,
}: {
  profile: UserProfile & { update: (patch: Partial<UserProfile>) => void };
  training: TrainingState;
}) {
  const priorities = usePriorities();
  const favourites = useFavourites();
  const [confirmReset, setConfirmReset] = useState(false);

  const resetEverything = () => {
    ["mm-profile", "mm-priorities", "mm-favourites", "mm-training"].forEach((k) => localStorage.removeItem(k));
    profile.update({ onboarded: false });
  };

  return (
    <PageBody className="min-h-screen studio-bg px-4 py-6">
      <div className="mx-auto max-w-2xl">
        <PageHeader title={profile.name} subtitle="Goals, equipment and display preferences" />

        <div className="mb-4 grid grid-cols-3 gap-2">
          <StatTile label="Experience" value={profile.experience} />
          <StatTile label="Days / week" value={profile.trainingDaysPerWeek} hint={`${profile.sessionMinutes} min`} />
          <StatTile label="Routines" value={training.plans.length} hint={`${training.sessions.filter((s) => s.completed).length} sessions logged`} />
        </div>

        <Panel className="mb-4">
          <SectionTitle>Goals</SectionTitle>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {GOALS.map((g) => (
              <Chip key={g.id} active={profile.goal === g.id} onClick={() => profile.update({ goal: g.id })}>
                {g.label}
              </Chip>
            ))}
          </div>
          <SectionTitle>Experience</SectionTitle>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {EXPERIENCE.map((e) => (
              <Chip key={e.id} active={profile.experience === e.id} onClick={() => profile.update({ experience: e.id })}>
                {e.label}
              </Chip>
            ))}
          </div>
        </Panel>

        <Panel className="mb-4">
          <SectionTitle>Body model & units</SectionTitle>
          <p className="mt-1 text-[11px] text-foreground-muted">
            The body model changes the anatomical visualization only — the exercise catalogue is never restricted.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(["male", "female"] as Sex[]).map((s) => (
              <Chip key={s} active={profile.sex === s} onClick={() => profile.update({ sex: s })}>
                {s === "male" ? "Male model" : "Female model"}
              </Chip>
            ))}
            {(["metric", "imperial"] as Units[]).map((u) => (
              <Chip key={u} active={profile.units === u} onClick={() => profile.update({ units: u })}>
                {u}
              </Chip>
            ))}
            {(["front", "back"] as const).map((v) => (
              <Chip key={v} active={profile.defaultView === v} onClick={() => profile.update({ defaultView: v })}>
                {v === "front" ? "Front first" : "Back first"}
              </Chip>
            ))}
          </div>
        </Panel>

        <Panel className="mb-4">
          <SectionTitle>Equipment ({profile.equipmentIds.length})</SectionTitle>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {EQUIPMENT.map((e) => (
              <Chip
                key={e.id}
                active={profile.equipmentIds.includes(e.id)}
                onClick={() =>
                  profile.update({
                    equipmentIds: profile.equipmentIds.includes(e.id)
                      ? profile.equipmentIds.filter((i) => i !== e.id)
                      : [...profile.equipmentIds, e.id],
                  })
                }
              >
                {e.name}
              </Chip>
            ))}
          </div>
          <Link to="/exercises" search={{ muscle: undefined }} className="mt-3 inline-block text-xs text-primary underline">
            Browse the library filtered to your equipment →
          </Link>
        </Panel>

        <Panel className="mb-4">
          <SectionTitle>Privacy</SectionTitle>
          <div className="mt-2 flex items-center justify-between rounded-xl bg-surface/40 px-3 py-3">
            <div className="pr-3">
              <p className="text-sm font-medium">Anonymous usage analytics</p>
              <p className="text-[11px] text-foreground-muted">Off by default. Profile, plans, sessions and measurements stay on this device.</p>
            </div>
            <Toggle
              checked={profile.shareAnonymousData}
              onChange={(v) => profile.update({ shareAnonymousData: v })}
              label="Anonymous usage analytics"
            />
          </div>
        </Panel>

        <Panel className="mb-4">
          <SectionTitle>Data</SectionTitle>
          <p className="mt-1 text-xs text-foreground-muted">
            {MUSCLES.length} canonical muscles · {Object.keys(MUSCLE_GROUPS).length} groups · {training.plans.length} plans ·{" "}
            {training.sessions.filter((s) => s.completed).length} sessions · {favourites.ids.length} favourites ·{" "}
            {Object.values(priorities.byMuscle).filter((p) => p !== "unassigned").length} priorities set
          </p>
          {confirmReset ? (
            <div className="mt-2 flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 p-3">
              <p className="flex-1 text-xs">This clears profile, plans, sessions and priorities on this device.</p>
              <Button variant="danger" size="sm" onClick={resetEverything}>
                Erase
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button variant="danger" size="sm" className="mt-2" onClick={() => setConfirmReset(true)}>
              Reset all app data
            </Button>
          )}
        </Panel>

        <p className="text-center text-[10px] text-foreground-muted/60">
          Muscle Map first draft · anatomy & exercise data are seeded samples; external sources (wger, kinetic.place, free-exercise-db) are planned integrations, not connected.
        </p>
      </div>
    </PageBody>
  );
}
