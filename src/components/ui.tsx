import { Link } from "@tanstack/react-router";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export function cx(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ── Button ─────────────────────────────────────────────────────
type ButtonVariant = "primary" | "amber" | "ghost" | "outline" | "danger" | "success";
type ButtonSize = "sm" | "md" | "lg" | "icon";

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-[var(--shadow-glow-blue)]",
  amber: "bg-selected text-selected-foreground hover:bg-selected/90 shadow-[var(--shadow-glow-amber)]",
  ghost: "text-foreground-muted hover:text-foreground hover:bg-surface/60",
  outline: "border border-border bg-transparent text-foreground hover:bg-surface/60",
  danger: "bg-danger/15 text-danger border border-danger/40 hover:bg-danger/25",
  success: "bg-success/15 text-success border border-success/40 hover:bg-success/25",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
  icon: "h-10 w-10",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return (
    <button
      className={cx(
        "inline-flex items-center justify-center rounded-xl font-semibold tap-scale transition-colors disabled:pointer-events-none disabled:opacity-40",
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
      {...props}
    />
  );
}

// ── Link button ────────────────────────────────────────────────
export function LinkButton({
  to,
  params,
  search,
  children,
  variant = "primary",
  size = "md",
  className,
}: {
  to: string;
  params?: Record<string, string> | undefined;
  search?: Record<string, unknown> | undefined;
  children: ReactNode;
  variant?: ButtonVariant | undefined;
  size?: ButtonSize | undefined;
  className?: string | undefined;
}) {
  return (
    <Link
      // TanStack types routes strictly; a small cast keeps this shared kit generic.
      to={to as never}
      params={params as never}
      search={search as never}
      className={cx(
        "inline-flex items-center justify-center rounded-xl font-semibold tap-scale transition-colors",
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
    >
      {children}
    </Link>
  );
}

// ── Chip ───────────────────────────────────────────────────────
export function Chip({
  active,
  onClick,
  children,
  color,
  className,
}: {
  active?: boolean;
  onClick?: () => void;
  children: ReactNode;
  color?: string | undefined;
  className?: string | undefined;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={active && color ? { background: color, color: "var(--color-background)", borderColor: color } : undefined}
      className={cx(
        "rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap tap-scale transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-surface/40 text-foreground-muted hover:text-foreground hover:border-primary/50",
        className,
      )}
    >
      {children}
    </button>
  );
}

// ── Page body (mobile bottom-nav clearance + desktop sidebar offset) ──
export function PageBody({ children, className }: { children: ReactNode; className?: string | undefined }) {
  return <div className={cx("pb-24 lg:pl-20", className)}>{children}</div>;
}

// ── Badge ──────────────────────────────────────────────────────
export function Badge({ color = "var(--color-primary)", children }: { color?: string | undefined; children: ReactNode }) {
  return (
    <span
      className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
      style={{ background: `color-mix(in oklab, ${color} 18%, transparent)`, color }}
    >
      {children}
    </span>
  );
}

// ── Section title ──────────────────────────────────────────────
export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode | undefined }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="haptic-label text-[11px] text-foreground-muted">{children}</h2>
      {action}
    </div>
  );
}

// ── Panel ──────────────────────────────────────────────────────
export function Panel({ children, className }: { children: ReactNode; className?: string | undefined }) {
  return <div className={cx("panel p-4", className)}>{children}</div>;
}

// ── Stat tile ──────────────────────────────────────────────────
export function StatTile({ label, value, hint, accent }: { label: string; value: ReactNode; hint?: string | undefined; accent?: string | undefined }) {
  return (
    <div className="panel-soft flex flex-col gap-0.5 p-3">
      <span className="text-[10px] uppercase tracking-wider text-foreground-muted">{label}</span>
      <span className="font-display text-xl font-semibold" style={accent ? { color: accent } : undefined}>
        {value}
      </span>
      {hint ? <span className="text-[11px] text-foreground-muted">{hint}</span> : null}
    </div>
  );
}

// ── Toggle ─────────────────────────────────────────────────────
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative h-7 w-12 shrink-0 rounded-full border transition-colors",
        checked ? "border-primary bg-primary" : "border-border bg-surface",
      )}
    >
      <span
        className={cx(
          "absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-foreground transition-all",
          checked ? "left-6 bg-background" : "left-1",
        )}
      />
    </button>
  );
}

// ── Stepper ────────────────────────────────────────────────────
export function Stepper({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 1000,
  suffix,
}: {
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, Math.round((value - step) * 10) / 10))}
        className="h-8 w-8 rounded-lg bg-surface text-foreground tap-scale"
        aria-label="decrease"
      >
        −
      </button>
      <span className="min-w-14 text-center text-sm font-semibold tabular-nums">
        {value}
        {suffix ? <span className="text-foreground-muted text-xs"> {suffix}</span> : null}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, Math.round((value + step) * 10) / 10))}
        className="h-8 w-8 rounded-lg bg-surface text-foreground tap-scale"
        aria-label="increase"
      >
        +
      </button>
    </div>
  );
}

// ── Empty state ────────────────────────────────────────────────
export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode | undefined }) {
  return (
    <div className="panel-soft flex flex-col items-center gap-2 rounded-2xl px-6 py-10 text-center">
      <div className="text-4xl">◍</div>
      <h3 className="font-display text-base font-semibold">{title}</h3>
      <p className="max-w-xs text-sm text-foreground-muted">{body}</p>
      {action}
    </div>
  );
}

// ── Page header with back ──────────────────────────────────────
export function PageHeader({ title, subtitle, back, action }: { title: string; subtitle?: string | undefined; back?: string | undefined; action?: ReactNode | undefined }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        {back ? (
          <Link to={back as never} className="mb-1 inline-flex items-center gap-1 text-xs text-foreground-muted hover:text-foreground">
            ← Back
          </Link>
        ) : null}
        <h1 className="font-display text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle ? <p className="mt-0.5 text-sm text-foreground-muted">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}
