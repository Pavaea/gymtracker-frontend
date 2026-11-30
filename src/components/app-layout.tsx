import { NavLink, Outlet } from "react-router-dom";
import { ChartLine, Dumbbell, History, User, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const items: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/workout", label: "Workout", icon: Dumbbell },
  { to: "/history", label: "History", icon: History },
  { to: "/progress", label: "Progress", icon: ChartLine },
  { to: "/profile", label: "Profile", icon: User },
];

export default function AppLayout() {
  return (
    <div className="min-h-dvh pb-16 lg:pb-0 lg:pl-60">
      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-border bg-surface-1 lg:inset-y-0 lg:right-auto lg:w-60 lg:flex-col lg:gap-1 lg:border-t-0 lg:border-r lg:p-4">
        <span className="hidden px-3 pb-4 text-lg font-semibold lg:block">GymTracker</span>
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-gold lg:h-11 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:rounded-control lg:px-3 lg:text-base",
                isActive
                  ? "text-gold lg:bg-surface-3 lg:text-fg"
                  : "text-fg-muted hover:text-fg lg:text-fg-secondary lg:hover:bg-surface-2",
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={cn("size-6", isActive && "text-gold")} strokeWidth={1.75} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
