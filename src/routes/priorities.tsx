import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, TriangleAlert } from "lucide-react";
import { BodyViewer } from "@/features/anatomy/BodyViewer";
import { MUSCLES, MUSCLE_GROUPS, getMuscleById, type MuscleGroupId } from "@/data/muscles";
import { PRIORITY_META, useAnatomy, usePriorities, type PriorityLevel } from "@/stores/user";
import { useTraining } from "@/stores/training";
import { trainingFrequency, unaddressedPriorities, weeklyVolume } from "@/lib/analytics";
import { Badge, PageBody, PageHeader, Panel, SectionTitle, StatTile, cx } from "@/components/ui";

export const Route = createFileRoute("/priorities")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Muscle Priorities — Muscle Map" },
      {
        name: "description",
        content: "Set development priorities per muscle and see where your plan falls short.",
      },
      { property: "og:title", content: "Muscle Priorities — Muscle Map" },
      { property: "og:description", content: "Personal muscle priorities, weekly frequency and coverage gaps." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PrioritiesDashboard,
});

const RANK: PriorityLevel[] = ["critical", "high", "medium", "low", "unassigned"];

function PrioritiesDashboard() {
  const priorities = usePriorities((s) => s.byMuscle);
  const setPriority = usePriorities((s) => s.setPriority);
  const { sessions, plans, schedule } = useTraining();
  const { view, setView: setAnatomyView } = useAnatomy();
  const [expanded, setExpanded] = useState<string | null>(null);

  const freq7 = useMemo(() => trainingFrequency(sessions, 7), [sessions]);
  const gaps = useMemo(() => unaddressedPriorities(plans, schedule, priorities), [plans, schedule, priorities]);
  const volume = useMemo(() => weeklyVolume(sessions, 4), [sessions]);

  const ranked = useMemo(
    () => [...MUSCLES].sort((a, b) => RANK.indexOf(priorities[a.id] ?? "unassigned") - RANK.indexOf(priorities[b.id] ?? "unassigned") || a.name.localeCompare(b.name)),
    [priorities],
  );

  const groupFrequency = useMemo(() => {
    const out = {} as Record<MuscleGroupId, { days: number; sets: number }>;
    for (const g of Object.keys(MUSCLE_GROUPS) as MuscleGroupId[]) {
      const muscles = MUSCLES.filter((m) => m.group === g);
      const days = new Set<string>();
      let sets = 0;
      for (const m of muscles) {
        const f = freq7.get(m.id);
        if (f?.lastTrained) days.add(f.lastTrained.slice(0, 10));
        sets += volume.reduce((acc, w) => acc + (w.byGroup[g] ?? 0), 0);
      }
      out[g] = { days: days.size, sets: Math.round(sets) };
    }
    return out;
  }, [freq7, volume]);

  return (
    <PageBody className="min-h-screen studio-bg px-4 py-6">
      <div className="mx-auto max-w-2xl">
        <PageHeader
          title="Muscle Priorities"
          subtitle="Your goals drive the recommendations — nothing here is inferred from your body or photos."
        />

        {/* Heatmap */}
        <Panel className="mb-4">
          <SectionTitle
            action={
              <div className="flex gap-1.5">
                {(["front", "back"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setAnatomyView(v)}
                    className={cx(
                      "rounded-full border px-2.5 py-1 text-[11px] font-medium",
                      view === v ? "border-primary bg-primary/15 text-primary" : "border-border text-foreground-muted",
                    )}
                  >
                    {v}
                  </button>
                ))}
              </div>
            }
          >
            Anatomical heatmap
          </SectionTitle>
          <div className="mt-2 h-[280px] overflow-hidden rounded-xl border border-border">
            <BodyViewer
              className="h-full w-full"
              mode="heatmap"
              priorities={priorities}
              view={view}
              showDeep
              label="Priority heatmap over the 3D body"
            />
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-2 text-[11px]">
            {RANK.map((lvl) => (
              <span key={lvl} className="flex items-center gap-1.5 text-foreground-muted">
                <i className="h-2.5 w-2.5 rounded-full" style={{ background: PRIORITY_META[lvl].color }} />
                {PRIORITY_META[lvl].label}
              </span>
            ))}
          </div>
        </Panel>

        {/* Weekly stats */}
        <div className="mb-4 grid grid-cols-3 gap-2">
          <StatTile label="Sets / week" value={volume[volume.length - 1]?.totalSets ?? 0} hint="last 7 days, estimated" />
          <StatTile label="Sessions" value={sessions.filter((s) => s.completed && new Date(s.date).getTime() > Date.now() - 7 * 864e5).length} hint="last 7 days" />
          <StatTile label="Gaps" value={gaps.length} hint="priority ≠ plan" accent={gaps.length ? "var(--color-warning)" : "var(--color-success)"} />
        </div>

        {/* Coverage gaps */}
        {gaps.length > 0 ? (
          <Panel className="mb-4 border-warning/40">
            <SectionTitle>Muscles with insufficient planned training</SectionTitle>
            <ul className="mt-2 space-y-2">
              {gaps.map((id) => {
                const m = getMuscleById(id)!;
                return (
                  <li key={id} className="flex gap-2 rounded-xl bg-surface/40 px-3 py-2 text-sm">
                    <TriangleAlert size={16} className="mt-0.5 shrink-0 text-warning" />
                    <div>
                      <p>
                        <strong>{m.name}</strong> is {priorities[id]} priority but this week's plan gives it fewer than 4 sets.
                      </p>
                      <p className="mt-0.5 text-xs text-foreground-muted">
                        Explanation: your stated priority ({priorities[id]}) is not matched by scheduled weekly volume.{" "}
                        <Link to="/planner" className="text-primary underline">
                          Add exercises in the Planner
                        </Link>{" "}
                        or lower the priority.
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>
        ) : null}

        {/* Group frequency */}
        <Panel className="mb-4">
          <SectionTitle>Weekly frequency by group</SectionTitle>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(Object.keys(MUSCLE_GROUPS) as MuscleGroupId[]).map((g) => (
              <div key={g} className="rounded-xl bg-surface/40 px-3 py-2">
                <p className="text-xs font-semibold">{MUSCLE_GROUPS[g].label}</p>
                <p className="text-[11px] text-foreground-muted">
                  {groupFrequency[g].days > 0 ? `${groupFrequency[g].days}d this week` : "not trained"} · {groupFrequency[g].sets} sets/4wk
                </p>
              </div>
            ))}
          </div>
        </Panel>

        {/* Editable priority list */}
        <Panel>
          <SectionTitle>All muscles · tap to adjust</SectionTitle>
          <div className="mt-2 divide-y divide-border">
            {ranked.map((m) => {
              const lvl = priorities[m.id] ?? "unassigned";
              const open = expanded === m.id;
              return (
                <div key={m.id}>
                  <button
                    type="button"
                    onClick={() => setExpanded(open ? null : m.id)}
                    className="flex w-full items-center justify-between py-3 text-left"
                  >
                    <div className="flex items-center gap-2">
                      <i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: PRIORITY_META[lvl].color }} />
                      <div>
                        <p className="text-sm font-medium">{m.name}</p>
                        <p className="text-[11px] text-foreground-muted">
                          {MUSCLE_GROUPS[m.group].label} · {freq7.get(m.id)?.days ?? 0} sessions this week
                        </p>
                      </div>
                    </div>
                    <span className="flex items-center gap-2">
                      <Badge color={PRIORITY_META[lvl].color}>{PRIORITY_META[lvl].label}</Badge>
                      <ChevronDown size={14} className={cx("text-foreground-muted transition-transform", open && "rotate-180")} />
                    </span>
                  </button>
                  {open ? (
                    <div className="flex flex-wrap gap-1.5 pb-3">
                      {RANK.map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setPriority(m.id, option)}
                          style={lvl === option ? { background: PRIORITY_META[option].color, color: "var(--color-background)", borderColor: PRIORITY_META[option].color } : undefined}
                          className={cx(
                            "rounded-full border px-3 py-1.5 text-xs font-medium tap-scale",
                            lvl === option ? "" : "border-border bg-surface/40 text-foreground-muted",
                          )}
                        >
                          {PRIORITY_META[option].label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[10px] text-foreground-muted/70">
            Priorities are user-selected goals combined with your logged frequency and plan coverage. No body-type classification or photo assessment is used.
          </p>
        </Panel>
      </div>
    </PageBody>
  );
}
