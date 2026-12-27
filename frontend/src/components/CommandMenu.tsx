import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  ShieldAlert,
  Monitor,
  Settings,
  FileText,
  CheckSquare,
  Sparkles,
  LayoutDashboard,
  Network,
  FileUp,
} from "lucide-react";
import { cn } from "../utils/cn";
import { useEndpointsData } from "../hooks/queries/useVyuhaQueries";

interface CommandMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CommandItem {
  id: string;
  title: string;
  category: "Navigation" | "Endpoints" | "Quick Actions";
  icon: React.ReactNode;
  action: () => void;
}

export function CommandMenu({ isOpen, onClose }: CommandMenuProps) {
  const navigate = useNavigate();
  const { data: endpoints } = useEndpointsData();
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const endpointCommands = (endpoints || []).map((ep: any) => ({
    id: `ep-${ep.id}`,
    title: `${ep.hostname} (${ep.ip} · ${ep.os})`,
    category: "Endpoints" as const,
    icon: <Monitor className="h-4 w-4" />,
    action: () => navigate(`/endpoints/${ep.id}`),
  }));

  const commands: CommandItem[] = [
    { id: "dash", title: "Overview", category: "Navigation", icon: <LayoutDashboard className="h-4 w-4" />, action: () => navigate("/dashboard") },
    { id: "findings", title: "Threat Intelligence", category: "Navigation", icon: <ShieldAlert className="h-4 w-4" />, action: () => navigate("/findings") },
    { id: "endpoints", title: "Endpoints", category: "Navigation", icon: <Monitor className="h-4 w-4" />, action: () => navigate("/endpoints") },
    { id: "scan", title: "Scan Center", category: "Navigation", icon: <FileUp className="h-4 w-4" />, action: () => navigate("/scan-import") },
    { id: "graph", title: "Attack Graph", category: "Navigation", icon: <Network className="h-4 w-4" />, action: () => navigate("/graph") },
    { id: "copilot", title: "Astra Intelligence", category: "Navigation", icon: <Sparkles className="h-4 w-4" />, action: () => navigate("/copilot") },
    { id: "approvals", title: "Response Center", category: "Navigation", icon: <CheckSquare className="h-4 w-4" />, action: () => navigate("/approvals") },
    { id: "reports", title: "Reports", category: "Navigation", icon: <FileText className="h-4 w-4" />, action: () => navigate("/reports") },
    { id: "settings", title: "Settings", category: "Navigation", icon: <Settings className="h-4 w-4" />, action: () => navigate("/settings") },
    ...endpointCommands,
    {
      id: "act-copilot",
      title: "Ask Astra Intelligence to scan for vulnerabilities",
      category: "Quick Actions",
      icon: <Sparkles className="h-4 w-4 text-[#d4ff4f]" />,
      action: () => navigate("/copilot?query=scan+vulnerabilities"),
    },
  ];

  const filtered = commands.filter(
    (cmd) =>
      cmd.title.toLowerCase().includes(search.toLowerCase()) ||
      cmd.category.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setSearch("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen || filtered.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filtered[activeIndex]) {
          filtered[activeIndex].action();
          onClose();
        }
      } else if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, filtered, activeIndex, onClose]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4">
      <div className="fixed inset-0 bg-[#080a0d]/80 backdrop-blur-sm" />

      <div
        ref={containerRef}
        className="relative z-50 w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-[#111619] shadow-2xl"
      >
        <div className="flex items-center border-b border-white/10 bg-[#0b0e10] px-4 py-3.5">
          <Search className="mr-3 h-4 w-4 text-[#d4ff4f]" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Jump to page, endpoint, or action..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setActiveIndex(0);
            }}
            className="w-full bg-transparent text-sm text-[#f0f1eb] placeholder:text-[#6d7373] focus:outline-none"
          />
          <kbd className="hidden rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[9px] text-[#969b9b] sm:inline-block">
            ESC
          </kbd>
        </div>

        <div className="max-h-[320px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center font-mono text-[10px] uppercase tracking-wider text-[#969b9b]">
              No matches for &quot;{search}&quot;
            </div>
          ) : (
            <div>
              {["Navigation", "Endpoints", "Quick Actions"].map((cat) => {
                const catCmds = filtered.filter((c) => c.category === cat);
                if (catCmds.length === 0) return null;

                return (
                  <div key={cat} className="mb-2 last:mb-0">
                    <div className="px-3 py-1.5 font-mono text-[8.5px] uppercase tracking-[0.16em] text-[#6d7373]">
                      {cat}
                    </div>
                    <div className="space-y-0.5">
                      {catCmds.map((cmd) => {
                        const globalIdx = filtered.findIndex((c) => c.id === cmd.id);
                        const isSelected = globalIdx === activeIndex;

                        return (
                          <div
                            key={cmd.id}
                            onClick={() => {
                              cmd.action();
                              onClose();
                            }}
                            className={cn(
                              "flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors",
                              isSelected
                                ? "bg-[#d4ff4f]/10 text-[#f0f1eb] border border-[#d4ff4f]/25"
                                : "text-[#969b9b] border border-transparent hover:bg-white/[0.04] hover:text-[#f0f1eb]"
                            )}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className={cn("shrink-0", isSelected ? "text-[#d4ff4f]" : "text-[#6d7373]")}>
                                {cmd.icon}
                              </span>
                              <span className="truncate">{cmd.title}</span>
                            </div>
                            {isSelected && (
                              <kbd className="rounded border border-[#d4ff4f]/25 bg-[#d4ff4f]/10 px-1.5 py-0.5 font-mono text-[8.5px] text-[#d4ff4f]">
                                ENTER
                              </kbd>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CommandMenu;
