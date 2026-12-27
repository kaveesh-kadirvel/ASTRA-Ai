import React from "react";
import { NavLink, useNavigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  ShieldAlert,
  Sparkles,
  CheckSquare,
  FileText,
  Settings,
  LogOut,
  X,
  UserCheck,
  Server,
  Network,
  FileUp,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useIncidentsData, useApprovalsData } from "../hooks/queries/useVyuhaQueries";
import { AstraBrandMark } from "./astra/AstraBrandMark";
import { cn } from "../utils/cn";

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate: () => void;
}

export function Sidebar({ isCollapsed, onToggleCollapse, onNavigate }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const { data: incidents } = useIncidentsData();
  const { data: approvals } = useApprovalsData();

  const activeFindingsCount = (incidents || []).filter(
    (i: any) => i.status === "active" || i.status === "open"
  ).length;
  const pendingApprovalsCount = (approvals || []).filter(
    (t: any) => t.status === "pending"
  ).length;

  const menuGroups = [
    {
      label: "Monitor",
      items: [
        { path: "/dashboard", name: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
        {
          path: "/findings",
          name: "Threat Intelligence",
          icon: <ShieldAlert className="h-4 w-4" />,
          badge: activeFindingsCount > 0 ? activeFindingsCount : undefined,
          badgeTone: "critical" as const,
        },
        { path: "/endpoints", name: "Endpoints", icon: <Server className="h-4 w-4" /> },
        { path: "/scan-import", name: "Scan Center", icon: <FileUp className="h-4 w-4" /> },
      ],
    },
    {
      label: "Respond",
      items: [
        { path: "/graph", name: "Attack Graph", icon: <Network className="h-4 w-4" /> },
        { path: "/copilot", name: "Astra Intelligence", icon: <Sparkles className="h-4 w-4" /> },
        {
          path: "/approvals",
          name: "Response Center",
          icon: <CheckSquare className="h-4 w-4" />,
          badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
          badgeTone: "warning" as const,
        },
      ],
    },
    {
      label: "System",
      items: [
        { path: "/reports", name: "Reports", icon: <FileText className="h-4 w-4" /> },
        { path: "/settings", name: "Settings", icon: <Settings className="h-4 w-4" /> },
      ],
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex h-screen shrink-0 flex-col justify-between overflow-hidden border-r border-[var(--border)] bg-[#0b0e10] transition-all duration-300 select-none md:relative",
        isCollapsed
          ? "w-[72px] -translate-x-full md:w-[72px] md:translate-x-0"
          : "w-[260px] translate-x-0 md:w-[260px]"
      )}
    >
      {/* Top section */}
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Brand header */}
        <div
          className={cn(
            "relative flex h-16 shrink-0 items-center border-b border-[var(--border)] px-4",
            isCollapsed ? "justify-center px-2" : "justify-between"
          )}
        >
          <Link
            to="/dashboard"
            onClick={onNavigate}
            className="flex items-center gap-3 group"
            title="ASTRA.AI — Security Operations Center"
          >
            <AstraBrandMark className="transition-transform duration-300 group-hover:scale-105" />
            {!isCollapsed && (
              <div className="min-w-0 leading-none">
                <p className="text-[16px] font-extrabold tracking-[-0.06em] text-[#f0f1eb]">
                  ASTRA<span className="text-[#d4ff4f]">.</span>AI
                </p>
                <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.18em] text-[#969b9b]">
                  Security Operations
                </p>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#969b9b] transition-colors hover:bg-white/5 hover:text-[#f0f1eb] md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation groups */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {menuGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              {!isCollapsed && (
                <p className="px-3 pb-1.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#6d7373]">
                  {group.label}
                </p>
              )}
              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onNavigate}
                  title={isCollapsed ? item.name : undefined}
                  className={({ isActive }) =>
                    cn(
                      "group relative flex items-center rounded-xl transition-all duration-150",
                      isCollapsed ? "h-10 w-10 mx-auto justify-center" : "justify-between px-3 py-2.5",
                      isActive
                        ? "bg-[#d4ff4f]/10 text-[#d4ff4f] border border-[#d4ff4f]/25"
                        : "text-[#969b9b] border border-transparent hover:bg-white/[0.04] hover:text-[#f0f1eb]"
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && !isCollapsed && (
                        <span className="absolute left-0 top-2 bottom-2 w-[2.5px] rounded-r bg-[#d4ff4f]" />
                      )}
                      <div className={cn("flex items-center min-w-0", isCollapsed ? "justify-center" : "gap-3")}>
                        <span className={cn("shrink-0 transition-colors", isActive ? "text-[#d4ff4f]" : "text-[#7c8282] group-hover:text-[#d4ff4f]")}>
                          {item.icon}
                        </span>
                        {!isCollapsed && (
                          <span className={cn("truncate text-[12.5px] font-medium tracking-tight", isActive ? "text-[#f0f1eb] font-semibold" : "")}>
                            {item.name}
                          </span>
                        )}
                      </div>

                      {!isCollapsed && item.badge !== undefined && (
                        <span
                          className={cn(
                            "ml-2 rounded-full border px-2 py-0.5 font-mono text-[9px] font-medium tabular-nums",
                            item.badgeTone === "critical"
                              ? "border-red-500/30 bg-red-500/10 text-red-400"
                              : "border-amber-500/30 bg-amber-500/10 text-amber-400"
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                      {isCollapsed && item.badge !== undefined && (
                        <span
                          className={cn(
                            "absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full",
                            item.badgeTone === "critical" ? "bg-red-500" : "bg-amber-400"
                          )}
                        />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom user profile */}
      <div className="shrink-0 border-t border-[var(--border)] bg-[#080a0d]/80 p-3">
        <div
          className={cn(
            "flex items-center rounded-xl transition-colors",
            isCollapsed
              ? "justify-center py-1"
              : "justify-between border border-white/[0.08] bg-[#111619] px-3 py-2.5"
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src={user?.avatar || "https://api.dicebear.com/7.x/identicon/svg?seed=astra"}
              alt="Operator avatar"
              className="h-8 w-8 shrink-0 rounded-lg border border-white/10 bg-[#0b0e10]"
            />
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#f0f1eb]">
                  {user?.username || "Operator"}
                </p>
                <div className="mt-0.5 flex items-center gap-1">
                  <UserCheck className="h-3 w-3 shrink-0 text-[#d4ff4f]" />
                  <p className="truncate font-mono text-[8.5px] uppercase tracking-[0.12em] text-[#969b9b]">
                    {user?.role || "ANALYST"}
                  </p>
                </div>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <button
              onClick={handleLogout}
              title="Sign out"
              className="rounded-lg p-1.5 text-[#969b9b] transition-colors hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>

        {isCollapsed && (
          <button
            onClick={handleLogout}
            title="Sign out"
            className="mt-2 flex h-9 w-full items-center justify-center rounded-lg text-[#969b9b] transition-colors hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
          </button>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
