import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { EXERCISES, getExercise } from "@/data/exercises";
import { MUSCLE_GROUPS, getMuscleById, type MuscleGroupId } from "@/data/muscles";
import { useProfile } from "@/stores/user";
import { useTraining } from "@/stores/training";
import {
  exerciseProgression,
  muscleSetVolume,
  personalRecords,
  sessionDates,
  weeklyVolume,
} from "@/lib/analytics";
import { Chip, PageBody, PageHeader, Panel, SectionTitle, StatTile, cx } from "@/components/ui";

export const Route = createFileRoute("/progress")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Progress Analytics — Muscle Map" },
      {
        name: "description",
        content: "Weekly volume, frequency, personal records, consistency and body measurements.",
      },
      { property: "og:title", content: "Progress Analytics — Muscle Map" },
      { property: "og:description", content: "Training history by muscle, volume and strength progression." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Progress,
});

const GROUP_COLORS: Record<MuscleGroupId, string> = {
  chest: "#5B9CFF",
  shoulders: "#38B985",
  back: "#FFB547",
  arms: "#E7AD4A",
  core: "#9AA5B3",
  glutes: "#E56C72",
  legs: "#8A7BFF",
};

function Progress() {
  const profile = useProfile();
  const { sessions, measurements } = useTraining();
  const [weeks, setWeeks] = useState(8);
  const [progressionId, setProgressionId] = useState<string | null>(null);

  const completed = useMemo(() => sessions.filter((s) => s.completed), [sessions]);
  const volume = useMemo(() => weeklyVolume(completed, weeks), [completed, weeks]);
  const prs = useMemo(() => personalRecords(completed).slice(0, 8), [completed]);
  const dates = useMemo(() => sessionDates(completed, weeks), [completed, weeks]);

  const loggedExercises = useMemo(() => {
    const ids = new Set(completed.flatMap((s) => s.entries.map((e) => e.exerciseId)));
    return EXERCISES.filter((e) => ids.has(e.id));
  }, [completed]);

  const progression = useMemo(
    () => (progressionId ? exerciseProgression(completed, progressionId) : null),
    [completed, progressionId],
  );

  const distribution = useMemo(() => {
    const out = {} as Record<MuscleGroupId, number>;
    const cutoff = Date.now() - weeks * 7 * 864e5;
    for (const s of completed) {
      if (new Date(s.date).getTime() < cutoff) continue;
      const vol = muscleSetVolume(s);
      for (const [mid, sets] of vol) {
        const g = getMuscleById(mid)?.group;
        if (g) out[g] = (out[g] ?? 0) + sets;
      }
    }
    return out;
  }, [completed, weeks]);

  const maxDist = Math.max(1, ...Object.values(distribution));
  const maxWeekly = Math.max(1, ...volume.map((v) => v.totalSets));

  const weightHistory = measurements.map((m) => ({ date: m.date, value: m.weightKg }));
  const lastMeasurement = measurements[measurements.length - 1];
  const armLeft = lastMeasurement?.armLeftCm ?? 0;
  const armRight = lastMeasurement?.armRightCm ?? 0;
  const imbalance = armLeft + armRight > 0 ? Math.round(Math.abs(armLeft - armRight) * 10) / 10 : 0;

  return (
    <PageBody className="min-h-screen studio-bg px-4 py-6">
      <div className="mx-auto max-w-2xl">
        <PageHeader title="Progress" subtitle="Training history from your logged sessions and measurements." />

        <div className="mb-4 flex gap-1.5">
          {[4, 8, 12].map((w) => (
            <Chip key={w} active={weeks === w} onClick={() => setWeeks(w)}>
              {w} weeks
            </Chip>
          ))}
        </div>

        <div className="mb-4 grid grid-cols-3 gap-2">
          <StatTile label="Sessions" value={dates.length} hint={`last ${weeks} weeks`} />
          <StatTile label="Avg sets/wk" value={Math.round(volume.reduce((a, v) => a + v.totalSets, 0) / weeks)} hint="estimated" />
          <StatTile label="Weight" value={lastMeasurement ? `${lastMeasurement.weightKg}kg` : "—"} hint={profile.units === "metric" ? "latest entry" : "switch units in profile"} />
        </div>

        {/* Weekly volume */}
        <Panel className="mb-4">
          <SectionTitle>Weekly training volume</SectionTitle>
          <div className="mt-3 flex h-32 items-end gap-1.5">
            {volume.map((v) => (
              <div key={v.weekStart} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-primary/40 to-primary transition-all"
                  style={{ height: `${(v.totalSets / maxWeekly) * 100}%`, minHeight: v.totalSets ? 4 : 2 }}
                  title={`${v.totalSets} sets`}
                />
                <span className="text-[8px] text-foreground-muted">{v.label.split(" ")[1]}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-2 text-[10px]">
            {(Object.keys(MUSCLE_GROUPS) as MuscleGroupId[]).map((g) => (
              <span key={g} className="flex items-center gap-1 text-foreground-muted">
                <i className="h-2 w-2 rounded-full" style={{ background: GROUP_COLORS[g] }} /> {MUSCLE_GROUPS[g].label} {distribution[g] ?? 0}
              </span>
            ))}
          </div>
        </Panel>

        {/* Muscle distribution */}
        <Panel className="mb-4">
          <SectionTitle>Muscle distribution</SectionTitle>
          <div className="mt-2 space-y-1.5">
            {(Object.keys(MUSCLE_GROUPS) as MuscleGroupId[])
              .sort((a, b) => (distribution[b] ?? 0) - (distribution[a] ?? 0))
              .map((g) => (
                <div key={g} className="flex items-center gap-2">
                  <span className="w-16 text-[11px] text-foreground-muted">{MUSCLE_GROUPS[g].label}</span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface/60">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${((distribution[g] ?? 0) / maxDist) * 100}%`, background: GROUP_COLORS[g] }}
                    />
                  </div>
                  <span className="w-10 text-right text-[11px] tabular-nums text-foreground-muted">{Math.round(distribution[g] ?? 0)}</span>
                </div>
              ))}
          </div>
        </Panel>

        {/* Strength progression */}
        <Panel className="mb-4">
          <SectionTitle>Strength progression</SectionTitle>
          <select
            value={progressionId ?? ""}
            onChange={(e) => setProgressionId(e.target.value || null)}
            className="mt-2 h-10 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none focus:border-primary"
          >
            <option value="">Select an exercise…</option>
            {loggedExercises.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
          {progression && progression.length > 0 ? (
            <LineChart
              points={progression.map((p) => ({ x: p.date, y: p.best }))}
              color="#5B9CFF"
              unit="kg"
              className="mt-3"
            />
          ) : (
            <p className="mt-2 text-xs text-foreground-muted">
              {progressionId ? "Not enough logged sessions for this exercise yet." : "Choose an exercise to see its best-set progression."}
            </p>
          )}
          <p className="mt-1 text-[10px] text-foreground-muted/60">
            Charts show logged training, not direct muscle growth measurement.
          </p>
        </Panel>

        {/* PRs */}
        <Panel className="mb-4">
          <SectionTitle>Personal records</SectionTitle>
          <div className="mt-2 grid gap-1.5">
            {prs.length === 0 ? (
              <p className="text-sm text-foreground-muted">Log a session in the tracker to set your first records.</p>
            ) : (
              prs.map((pr) => {
                const ex = getExercise(pr.exerciseId);
                return (
                  <Link
                    key={pr.exerciseId}
                    to="/exercises/$id"
                    params={{ id: pr.exerciseId }}
                    className="flex items-center justify-between rounded-xl bg-surface/40 px-3 py-2 text-sm hover:bg-surface"
                  >
                    <span className="font-medium">{ex?.name ?? pr.exerciseId}</span>
                    <span className="tabular-nums text-foreground-muted">
                      {pr.bestWeight > 0 ? `${pr.bestWeight}kg × ${pr.bestReps}` : `${pr.bestReps} reps`}
                    </span>
                  </Link>
                );
              })
            )}
          </div>
        </Panel>

        {/* Consistency */}
        <Panel className="mb-4">
          <SectionTitle>Consistency</SectionTitle>
          <div className="mt-2 grid grid-cols-7 gap-1.5">
            {Array.from({ length: weeks * 7 }).map((_, i) => {
              const day = new Date(Date.now() - (weeks * 7 - 1 - i) * 864e5);
              const key = day.toISOString().slice(0, 10);
              const count = dates.filter((d) => d.toISOString().slice(0, 10) === key).length;
              return (
                <div
                  key={i}
                  title={`${key}: ${count} session${count === 1 ? "" : "s"}`}
                  className={cx(
                    "aspect-square rounded-sm",
                    count === 0 && "bg-surface/50",
                    count === 1 && "bg-primary/40",
                    count > 1 && "bg-primary",
                  )}
                />
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-foreground-muted">{dates.length} sessions in the selected window.</p>
        </Panel>

        {/* Measurements */}
        <Panel>
          <SectionTitle>Body measurements</SectionTitle>
          {weightHistory.length > 1 ? (
            <LineChart
              points={weightHistory.map((w) => ({ x: w.date, y: w.value }))}
              color="#38B985"
              unit="kg"
              className="mt-3"
            />
          ) : (
            <p className="mt-2 text-xs text-foreground-muted">Add measurements in your profile to see trends.</p>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-surface/40 p-3">
              <p className="text-[10px] uppercase tracking-wider text-foreground-muted">Left arm</p>
              <p className="font-display text-lg font-bold">{armLeft} cm</p>
            </div>
            <div className="rounded-xl bg-surface/40 p-3">
              <p className="text-[10px] uppercase tracking-wider text-foreground-muted">Right arm</p>
              <p className="font-display text-lg font-bold">{armRight} cm</p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-foreground-muted">
            Left/right difference: {imbalance} cm — from your tape measurements, not estimates.
          </p>
        </Panel>
      </div>
    </PageBody>
  );
}

function LineChart({
  points,
  color,
  unit,
  className,
}: {
  points: { x: string; y: number }[];
  color: string;
  unit: string;
  className?: string;
}) {
  const w = 320;
  const h = 120;
  const pad = 24;
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) return null;
  const ys = points.map((p) => p.y);
  const minY = Math.min(...ys) * 0.98;
  const maxY = Math.max(...ys) * 1.02;
  const xs = points.map((_, i) => pad + (i / Math.max(1, points.length - 1)) * (w - pad * 2));
  const yScale = (v: number) => h - pad - ((v - minY) / Math.max(0.001, maxY - minY)) * (h - pad * 2);
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${(xs[i] ?? pad).toFixed(1)},${yScale(p.y).toFixed(1)}`)
    .join(" ");
  const firstX = xs[0] ?? pad;
  const lastX = xs[xs.length - 1] ?? firstX;

  return (
    <div className={cx("rounded-xl bg-surface/40 p-3", className)}>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
        <path d={`${path} L${lastX},${h - pad} L${firstX},${h - pad} Z`} fill={color} opacity={0.12} />
        <path d={path} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
        {xs.map((x, i) => {
          const point = points[i];
          return point ? <circle key={i} cx={x} cy={yScale(point.y)} r={2.5} fill={color} /> : null;
        })}
      </svg>
      <div className="flex justify-between text-[10px] text-foreground-muted">
        <span>
          {new Date(first.x).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {first.y}
          {unit}
        </span>
        <span>
          {new Date(last.x).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {last.y}
          {unit}
        </span>
      </div>
    </div>
  );
}
