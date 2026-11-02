import { Link, useRouterState } from "@tanstack/react-router";
import { Dumbbell, LayoutDashboard, PersonStanding, Target, UserRound, Zap } from "lucide-react";
import { cx } from "./ui";

const NAV = [
  { to: "/", label: "Explore", icon: PersonStanding },
  { to: "/exercises", label: "Exercises", icon: Dumbbell },
  { to: "/priorities", label: "Priorities", icon: Target },
  { to: "/planner", label: "Planner", icon: LayoutDashboard },
  { to: "/profile", label: "Profile", icon: UserRound },
] as const;

export function AppNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const isActive = (to: string) => {
    if (to === "/") return pathname === "/" || pathname.startsWith("/muscles");
    if (to === "/planner") return pathname.startsWith("/planner") || pathname.startsWith("/tracker") || pathname.startsWith("/progress");
    return pathname.startsWith(to);
  };

  return (
    <>
      {/* Mobile bottom bar */}
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-50 flex h-16 items-stretch justify-around border-t border-border bg-background-secondary/95 backdrop-blur lg:hidden safe-bottom"
      >
        {NAV.map(({ to, label, icon: Icon }) => {
          const active = isActive(to);
          return (
            <Link
              key={to}
              to={to as never}
              className={cx(
                "flex min-w-14 flex-col items-center justify-center gap-0.5 px-2 pt-2 text-[10px] font-medium transition-colors",
                active ? "text-primary" : "text-foreground-muted",
              )}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 1.8} />
              <span>{label}</span>
              <span className={cx("mt-0.5 h-0.5 w-6 rounded-full", active ? "bg-primary" : "bg-transparent")} />
            </Link>
          );
        })}
      </nav>

      {/* Desktop sidebar */}
      <nav
        aria-label="Primary"
        className="fixed left-0 top-0 z-50 hidden h-full w-20 flex-col items-center gap-2 border-r border-border bg-background-secondary/80 py-6 backdrop-blur lg:flex"
      >
        <Link to="/" className="mb-6 flex flex-col items-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Zap size={20} />
          </span>
          <span className="mt-1 text-[9px] font-bold uppercase tracking-widest text-foreground-muted">Muscle</span>
        </Link>
        {NAV.map(({ to, label, icon: Icon }) => {
          const active = isActive(to);
          return (
            <Link
              key={to}
              to={to as never}
              className={cx(
                "flex w-16 flex-col items-center gap-1 rounded-xl py-3 text-[10px] font-medium transition-colors",
                active ? "bg-primary/10 text-primary" : "text-foreground-muted hover:bg-surface/60 hover:text-foreground",
              )}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 1.8} />
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

/** Page wrapper: adds mobile bottom padding + desktop left margin. */
export function PageBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx("pb-24 lg:pl-20", className)}>{children}</div>;
}
