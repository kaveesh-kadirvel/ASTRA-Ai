import React, { useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  Menu,
  Search,
  Sparkles,
  Bell,
  Sun,
  Moon,
  ShieldCheck,
  ShieldAlert,
  CheckSquare,
  FileText,
  Server,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useIncidentsData, useNotificationsData } from "../hooks/queries/useVyuhaQueries";
import { formatRelativeIST } from "../utils/dateUtils";
import { cn } from "../utils/cn";

interface NavbarProps {
  onOpenCommandMenu: () => void;
  onToggleCopilot: () => void;
  isCopilotOpen: boolean;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

const ROUTE_LABELS: Record<string, string> = {
  dashboard: "Overview",
  findings: "Threat Intelligence",
  endpoints: "Endpoints",
  "scan-import": "Scan Center",
  graph: "Attack Graph",
  copilot: "Astra Intelligence",
  approvals: "Response Center",
  reports: "Reports",
  settings: "Settings",
};

export function Navbar({
  onOpenCommandMenu,
  onToggleCopilot,
  isCopilotOpen,
  onToggleSidebar,
}: NavbarProps) {
  const { user } = useAuth();
  const location = useLocation();
  const [themeMode, setThemeMode] = useState<"day" | "night">("night");

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [readNotifications, setReadNotifications] = useState<string[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data: incidents } = useIncidentsData();
  const { data: notifications } = useNotificationsData();

  useEffect(() => {
    const storedTheme = window.localStorage.getItem("vyuha-theme");
    const isDark = storedTheme ? storedTheme === "dark" : true;
    setThemeMode(isDark ? "night" : "day");
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  }, []);

  useEffect(() => {
    const storedRead = localStorage.getItem("vyuha_read_notifications");
    if (storedRead) {
      try {
        setReadNotifications(JSON.parse(storedRead));
      } catch {
        // ignore invalid json
      }
    }
  }, []);

  const toggleTheme = () => {
    const nextMode = themeMode === "day" ? "night" : "day";
    const isDark = nextMode === "night";
    setThemeMode(nextMode);
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    window.localStorage.setItem("vyuha-theme", isDark ? "dark" : "light");
  };

  const getBreadcrumbs = () => {
    const parts = location.pathname.split("/").filter(Boolean);
    if (parts.length === 0 || (parts.length === 1 && parts[0] === "dashboard")) {
      return ["ASTRA.AI", "Overview"];
    }
    return [
      "ASTRA.AI",
      ...parts.map((part) => ROUTE_LABELS[part] || part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, " ")),
    ];
  };

  const markAllAsRead = () => {
    if (notifications) {
      const allIds = notifications.map((n: any) => n.id);
      localStorage.setItem("vyuha_read_notifications", JSON.stringify(allIds));
      setReadNotifications(allIds);
    }
  };

  const markAsRead = (id: string) => {
    if (!readNotifications.includes(id)) {
      const updated = [...readNotifications, id];
      localStorage.setItem("vyuha_read_notifications", JSON.stringify(updated));
      setReadNotifications(updated);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const crumbs = getBreadcrumbs();
  const liveIncidents = incidents || [];
  const criticalCount = liveIncidents.filter(
    (i: any) => (i.status === "active" || i.status === "open") && i.severity === "critical"
  ).length;
  const highCount = liveIncidents.filter(
    (i: any) => (i.status === "active" || i.status === "open") && i.severity === "high"
  ).length;

  let postureText = "SECURE";
  let postureClass = "border-emerald-500/25 bg-emerald-500/10 text-emerald-400";
  let dotClass = "bg-emerald-400";

  if (criticalCount > 0) {
    postureText = "CRITICAL ALERT";
    postureClass = "border-red-500/30 bg-red-500/10 text-red-400";
    dotClass = "bg-red-500";
  } else if (highCount > 0) {
    postureText = "ELEVATED RISK";
    postureClass = "border-amber-500/30 bg-amber-500/10 text-amber-400";
    dotClass = "bg-amber-400";
  }

  const unreadCount = (notifications || []).filter((n: any) => !readNotifications.includes(n.id)).length;

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--background)]/90 px-4 backdrop-blur-md md:px-6">
      {/* Left: mobile drawer toggle + breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors hover:border-[#d4ff4f]/40 hover:text-[#d4ff4f] md:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-xs">
          {crumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span className="font-mono text-[#525858]">/</span>}
              <span
                className={cn(
                  "truncate",
                  idx === 0
                    ? "font-mono text-[10px] tracking-[0.14em] text-[#969b9b] hidden sm:inline"
                    : idx === crumbs.length - 1
                    ? "font-semibold text-[var(--text-primary)] tracking-tight"
                    : "text-[var(--text-muted)] hidden md:inline"
                )}
              >
                {crumb}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Right controls */}
      <div className="flex shrink-0 items-center gap-2 md:gap-2.5">
        {/* Posture indicator */}
        <div
          className={cn(
            "hidden items-center gap-2 rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] lg:flex",
            postureClass
          )}
        >
          <span className="relative flex h-2 w-2">
            {criticalCount > 0 && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
            )}
            <span className={cn("relative inline-flex h-2 w-2 rounded-full", dotClass)} />
          </span>
          <span>{postureText}</span>
        </div>

        {/* Global search button */}
        <button
          onClick={onOpenCommandMenu}
          className="flex h-9 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs text-[var(--text-muted)] transition-colors hover:border-[#d4ff4f]/40 hover:text-[var(--text-primary)] sm:w-[175px] sm:justify-between sm:px-3"
          title="Search commands (Ctrl+K)"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search</span>
          </span>
          <kbd className="hidden rounded border border-[var(--border)] bg-[var(--surface-secondary)] px-1.5 py-0.5 font-mono text-[9px] text-[var(--text-muted)] sm:inline">
            Ctrl K
          </kbd>
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          title={themeMode === "day" ? "Switch to dark mode" : "Switch to light mode"}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-transparent text-[var(--text-secondary)] transition-colors hover:border-[var(--border)] hover:bg-[var(--surface)] hover:text-[#d4ff4f]"
        >
          {themeMode === "day" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            title="Notifications"
            className={cn(
              "relative flex h-9 w-9 items-center justify-center rounded-xl border border-transparent text-[var(--text-secondary)] transition-colors hover:border-[var(--border)] hover:bg-[var(--surface)] hover:text-[var(--text-primary)]",
              isNotificationsOpen && "border-[var(--border)] bg-[var(--surface)] text-[#d4ff4f]"
            )}
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#d4ff4f] px-1 font-mono text-[8px] font-bold text-[#080a0d]">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2.5 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[#111619] shadow-2xl z-50 text-left">
              <div className="flex items-center justify-between border-b border-[var(--border)] bg-[#0b0e10] px-4 py-3">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#f0f1eb]">
                  Alerts & Events
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="font-mono text-[9px] uppercase tracking-wider text-[#d4ff4f] hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.06]">
                {!notifications || notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 px-4 text-center space-y-2">
                    <AlertCircle className="h-5 w-5 text-[#6d7373]" />
                    <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#969b9b]">
                      No recent alerts
                    </span>
                  </div>
                ) : (
                  notifications.map((n: any) => {
                    const isUnread = !readNotifications.includes(n.id);
                    return (
                      <div
                        key={n.id}
                        onClick={() => markAsRead(n.id)}
                        className={cn(
                          "flex cursor-pointer gap-3 p-3.5 transition-colors hover:bg-white/[0.03]",
                          isUnread && "bg-[#d4ff4f]/[0.04]"
                        )}
                      >
                        <div
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border",
                            n.type === "finding" && "border-red-500/30 bg-red-500/10 text-red-400",
                            n.type === "approval" && "border-amber-500/30 bg-amber-500/10 text-amber-400",
                            n.type === "report" && "border-[#d4ff4f]/30 bg-[#d4ff4f]/10 text-[#d4ff4f]",
                            n.type === "endpoint" && "border-white/10 bg-white/5 text-[#969b9b]"
                          )}
                        >
                          {n.type === "finding" && <ShieldAlert className="h-3.5 w-3.5" />}
                          {n.type === "approval" && <CheckSquare className="h-3.5 w-3.5" />}
                          {n.type === "report" && <FileText className="h-3.5 w-3.5" />}
                          {n.type === "endpoint" && <Server className="h-3.5 w-3.5" />}
                        </div>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-[11px] font-semibold text-[#f0f1eb]">
                              {n.title}
                            </span>
                            <span className="shrink-0 font-mono text-[8.5px] text-[#969b9b]">
                              {formatRelativeIST(n.timestamp)}
                            </span>
                          </div>
                          <p className="text-[10.5px] leading-snug text-[#969b9b] break-words">
                            {n.message}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Astra Intelligence / Copilot shortcut */}
        <button
          onClick={onToggleCopilot}
          title="Toggle Astra Intelligence Copilot (Ctrl+I)"
          className={cn(
            "flex h-9 items-center gap-1.5 rounded-xl border px-3 font-mono text-[10px] uppercase tracking-[0.1em] transition-all",
            isCopilotOpen
              ? "border-[#d4ff4f]/40 bg-[#d4ff4f] text-[#080a0d] font-medium"
              : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[#d4ff4f]/40 hover:text-[#d4ff4f]"
          )}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Copilot</span>
        </button>

        {/* User profile chip */}
        <div className="hidden items-center gap-2.5 border-l border-[var(--border)] pl-3 xl:flex">
          <img
            src={user?.avatar || "https://api.dicebear.com/7.x/identicon/svg?seed=astra"}
            alt="Profile"
            className="h-8 w-8 rounded-lg border border-white/10 bg-[#0b0e10]"
          />
          <div className="text-left leading-tight">
            <p className="text-xs font-semibold text-[var(--text-primary)]">{user?.username || "Operator"}</p>
            <div className="flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-[#969b9b]">
              <ShieldCheck className="h-3 w-3 text-[#d4ff4f]" />
              {user?.role || "ANALYST"}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
