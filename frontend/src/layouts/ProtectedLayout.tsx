import React, { useState, useEffect, useCallback } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { Sparkles, Terminal, Send, ArrowRight, Trash2, Server, ChevronLeft, ChevronRight } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { Sidebar } from "../components/Sidebar";
import { Navbar } from "../components/Navbar";
import { CommandMenu } from "../components/CommandMenu";
import { useCopilotMutation, useEndpointsData } from "../hooks/queries/useVyuhaQueries";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Markdown } from "../components/Markdown";
import { WebSources, type WebSource } from "../components/WebSources";
import { cn } from "../utils/cn";

interface Message {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
  sources?: WebSource[];
  codeBlock?: { language: string; code: string };
  referenceCard?: { hostname: string; ip: string; cve?: string; severity: "critical" | "high" | "medium" | "low" };
  actions?: Array<{ label: string; action: string; payload: string }>;
}

export function ProtectedLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  const { data: assets } = useEndpointsData();
  const copilotMutation = useCopilotMutation();
  
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isCommandMenuOpen, setIsCommandMenuOpen] = useState(false);

  // This is the sole source of truth for the responsive sidebar. On compact
  // screens, a collapsed sidebar is off-canvas; on desktop it is minimized.
  const toggleSidebar = useCallback(() => {
    setIsSidebarCollapsed((collapsed) => !collapsed);
  }, []);

  const closeSidebarOnMobile = useCallback(() => {
    if (window.matchMedia("(max-width: 767px)").matches) {
      setIsSidebarCollapsed(true);
    }
  }, []);

  // Collapse sidebar automatically on smaller screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarCollapsed(true);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Attach one keyboard listener only while the mobile drawer is visible.
  useEffect(() => {
    if (isSidebarCollapsed || !window.matchMedia("(max-width: 767px)").matches) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsSidebarCollapsed(true);
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isSidebarCollapsed]);

  // Lock the document only while the mobile drawer is open, then restore its
  // previous inline style on close/unmount.
  useEffect(() => {
    if (isSidebarCollapsed || !window.matchMedia("(max-width: 767px)").matches) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isSidebarCollapsed]);

  // AI Copilot state
  const [chatMessages, setChatMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Welcome to Astra Intelligence. I analyze security telemetry, investigate endpoint vulnerabilities, and orchestrate response playbooks. Ask about CVEs, credential access on ad-dc-windows-01, SSH logins on web-prod-ubuntu-01, or pending isolations.",
      actions: [
        { label: "Analyze web-prod-ubuntu-01", action: "ask", payload: "analyze xz-backdoor vulnerability" },
        { label: "Investigate ad-dc-windows-01", action: "ask", payload: "review lsass memory dump" }
      ]
    }
  ]);
  const [copilotInput, setCopilotInput] = useState("");
  const [isCopilotTyping, setIsCopilotTyping] = useState(false);
  const chatEndRef = React.useRef<HTMLDivElement>(null);

  // Global keyboard shortcuts (Cmd+K / Ctrl+K for search)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsCommandMenuOpen(prev => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "i") {
        e.preventDefault();
        setIsCopilotOpen(prev => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Scroll to bottom of chat when new message arrives
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isCopilotTyping]);

  const handleSendCopilotMessage = (contentText: string) => {
    if (!contentText.trim() || isCopilotTyping) return;

    const userMsg: Message = { role: "user" as const, content: contentText };
    setChatMessages(prev => [...prev, userMsg]);
    setCopilotInput("");
    setIsCopilotTyping(true);

    copilotMutation.mutate(contentText, {
      onSuccess: (data: any) => {
        setIsCopilotTyping(false);
        const { answer, sources } = data;

        // Parse code blocks from Markdown content
        const match = answer.match(/```(\w+)?\n([\s\S]+?)\n```/);
        let codeBlock: { language: string; code: string } | undefined;
        let cleanContent = answer;
        if (match) {
          codeBlock = {
            language: match[1] || "bash",
            code: match[2].trim()
          };
          cleanContent = answer.replace(/```(\w+)?\n([\s\S]+?)\n```/g, "").trim();
        }

        // Dynamically find host references in the response text
        const matchedAsset = assets?.find((a: any) => 
          answer.toLowerCase().includes(a.hostname.toLowerCase()) || 
          answer.toLowerCase().includes(a.ip.toLowerCase())
        );

        let referenceCard: { hostname: string; ip: string; cve?: string; severity: "critical" | "high" | "medium" | "low" } | undefined;
        if (matchedAsset) {
          const maxCve = matchedAsset.cves?.[0]?.id;
          referenceCard = {
            hostname: matchedAsset.hostname,
            ip: matchedAsset.ip,
            cve: maxCve,
            severity: matchedAsset.criticalAlertsCount > 0 ? "critical" as const : matchedAsset.highAlertsCount > 0 ? "high" as const : "medium" as const
          };
        }

        // Emulate streaming increments for typing effect
        const sentences = cleanContent.split("\n");
        let currentSentenceIndex = 0;

        const streamMsg: Message = {
          role: "assistant",
          content: "",
          isStreaming: true
        };
        
        setChatMessages(prev => [...prev, streamMsg]);

        const interval = setInterval(() => {
          if (currentSentenceIndex < sentences.length) {
            const chunk = sentences.slice(0, currentSentenceIndex + 1).join("\n");
            setChatMessages(prev => {
              const updated = [...prev];
              const last = updated[updated.length - 1];
              if (last && last.role === "assistant") {
                last.content = chunk;
              }
              return updated;
            });
            currentSentenceIndex++;
          } else {
            clearInterval(interval);
            setChatMessages(prev => {
              const updated = [...prev];
              const last = updated[updated.length - 1];
              if (last && last.role === "assistant") {
                last.content = cleanContent;
                last.isStreaming = false;
                last.codeBlock = codeBlock;
                last.sources = sources;
                last.referenceCard = referenceCard;
              }
              return updated;
            });
          }
        }, 85);
      },
      onError: (err: any) => {
        setIsCopilotTyping(false);
        const errMsg = err?.response?.data?.error || err?.message || "RAG Copilot Pipeline failed.";
        setChatMessages(prev => [
          ...prev,
          {
            role: "assistant",
            content: `Failed to query Security Copilot: ${errMsg}`
          }
        ]);
      }
    });
  };

  const handleCopilotAction = (act: any) => {
    if (act.action === "ask") {
      handleSendCopilotMessage(act.payload);
    }
  };

  const clearChatHistory = () => {
    setChatMessages([
      {
        role: "assistant",
        content: "Chat session reset. Ask me about system telemetry, vulnerabilities, or action approvals."
      }
    ]);
  };

  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-[#080a0d] flex flex-col items-center justify-center space-y-3">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#d4ff4f]/25 border-t-[#d4ff4f]" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#969b9b]">
          Authenticating...
        </span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-[var(--background)]">
      {/* Collapsible Left Sidebar */}
      <div className="relative flex shrink-0 h-full overflow-visible">
        <Sidebar isCollapsed={isSidebarCollapsed} onToggleCollapse={toggleSidebar} onNavigate={closeSidebarOnMobile} />

        {/* Floating circular collapse/expand button */}
        <div className="absolute -right-3 top-[22px] z-50 hidden md:block overflow-visible">
          <button
            onClick={toggleSidebar}
            title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border)] bg-[#111619] text-[#969b9b] shadow-md transition-colors hover:border-[#d4ff4f]/50 hover:text-[#d4ff4f]"
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar overlay backdrop */}
      <div
        aria-hidden="true"
        onClick={closeSidebarOnMobile}
        className={cn(
          "fixed inset-0 z-40 bg-[#080a0d]/75 backdrop-blur-[2px] transition-opacity duration-300 md:hidden",
          isSidebarCollapsed ? "pointer-events-none opacity-0" : "pointer-events-auto opacity-100"
        )}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        {/* Top Navbar */}
        <Navbar
          onOpenCommandMenu={() => setIsCommandMenuOpen(true)}
          onToggleCopilot={() => setIsCopilotOpen(!isCopilotOpen)}
          isCopilotOpen={isCopilotOpen}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={toggleSidebar}
        />

        {/* Content Outlet scroll frame */}
        <main className="flex-1 overflow-y-auto bg-[var(--background)] relative">
          <div className="absolute inset-0 cyber-grid-overlay opacity-40 pointer-events-none" />
          <div className="relative z-10 mx-auto max-w-[1600px] p-4 sm:p-6 min-h-full">
            <Outlet />
          </div>
        </main>

        {/* Global Command Menu Dialog */}
        <CommandMenu isOpen={isCommandMenuOpen} onClose={() => setIsCommandMenuOpen(false)} />
      </div>

      {/* Persistent slide-out Astra Intelligence Copilot Pane */}
      <div className={cn(
        "fixed inset-y-0 right-0 lg:static border-l border-[var(--border)] bg-[#0b0e10] h-screen transition-all duration-300 flex flex-col justify-between shrink-0 z-40 select-none shadow-2xl",
        isCopilotOpen ? "w-full max-w-[380px] sm:w-[380px]" : "w-0 overflow-hidden border-l-0"
      )}>
        {/* Header */}
        <div className="h-16 shrink-0 border-b border-[var(--border)] flex items-center justify-between px-4 bg-[#080a0d]">
          <div className="flex items-center space-x-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#d4ff4f]/30 bg-[#d4ff4f]/10 text-[#d4ff4f]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#f0f1eb]">
                Astra Intelligence
              </span>
              <p className="text-[10px] text-[#969b9b]">Guided SOC response workspace</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={clearChatHistory}
              title="Clear Chat"
              className="rounded-lg p-1.5 text-[#969b9b] transition-colors hover:bg-white/5 hover:text-[#f0f1eb]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setIsCopilotOpen(false)}
              title="Close Copilot"
              className="rounded-lg p-1.5 text-[#969b9b] transition-colors hover:bg-white/5 hover:text-[#f0f1eb] lg:hidden"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Chat History Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {chatMessages.map((msg, index) => (
            <div key={index} className={cn("space-y-1.5", msg.role === "user" ? "items-end" : "items-start")}>
              <div className="flex items-center space-x-1.5 px-0.5">
                <span className={cn(
                  "text-[8.5px] font-mono uppercase tracking-[0.14em]",
                  msg.role === "user" ? "text-[#969b9b] ml-auto" : "text-[#d4ff4f]"
                )}>
                  {msg.role === "user" ? "OPERATOR" : "ASTRA AGENT"}
                </span>
              </div>

              <div className={cn(
                "rounded-2xl p-3 text-xs leading-relaxed max-w-[95%]",
                msg.role === "user"
                  ? "bg-[#d4ff4f] text-[#080a0d] font-medium ml-auto"
                  : "bg-[#111619] text-[#e6e8e1] border border-[var(--border)]"
              )}>
                {msg.role === "assistant" ? (
                  <Markdown>{msg.content}</Markdown>
                ) : (
                  <p className="whitespace-pre-line">{msg.content}</p>
                )}

                {msg.codeBlock && (
                  <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-[#080a0d]">
                    <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-3 py-1.5">
                      <span className="text-[9px] font-mono text-[#969b9b]">{msg.codeBlock.language || "code"}</span>
                      <Terminal className="h-3 w-3 text-[#d4ff4f]" />
                    </div>
                    <pre className="p-3 text-[10px] font-mono text-[#d4ff4f] overflow-x-auto">
                      <code>{msg.codeBlock.code}</code>
                    </pre>
                  </div>
                )}

                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 border-t border-white/10 pt-2">
                    <WebSources sources={msg.sources} />
                  </div>
                )}

                {msg.referenceCard && (() => {
                  const refCard = msg.referenceCard;
                  return (
                    <div className="mt-3 rounded-xl border border-white/10 bg-[#080a0d] p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-medium text-[#f0f1eb]">
                          {refCard.hostname}
                        </span>
                        <Badge severity={refCard.severity} className="h-4.5 px-1.5 text-[8px]">
                          {refCard.severity}
                        </Badge>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 font-mono text-[9px] text-[#969b9b]">
                        <div>IP: {refCard.ip}</div>
                        {refCard.cve && <div>CVE: {refCard.cve}</div>}
                      </div>
                      <Button
                        variant="cyber"
                        size="sm"
                        className="mt-3 w-full text-[9px] font-mono h-7"
                        onClick={() => {
                          setIsCopilotOpen(false);
                          navigate(`/endpoints/${refCard.hostname}`);
                        }}
                      >
                        <Server className="mr-1 h-3 w-3" />
                        Inspect Endpoint
                      </Button>
                    </div>
                  );
                })()}

                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {msg.actions.map((act, aIdx) => (
                      <button
                        key={aIdx}
                        onClick={() => handleCopilotAction(act)}
                        className="flex items-center text-[10px] font-mono font-medium bg-[#d4ff4f]/10 hover:bg-[#d4ff4f]/20 text-[#d4ff4f] border border-[#d4ff4f]/25 rounded-lg px-2.5 py-1 transition-colors"
                      >
                        {act.label}
                        <ArrowRight className="ml-1 h-2.5 w-2.5" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isCopilotTyping && (
            <div className="space-y-1.5">
              <span className="text-[8.5px] font-mono uppercase tracking-[0.14em] text-[#d4ff4f]">
                ASTRA AGENT
              </span>
              <div className="bg-[#111619] border border-[var(--border)] rounded-2xl p-3 max-w-[68px] flex items-center justify-center space-x-1">
                <span className="h-1.5 w-1.5 bg-[#d4ff4f] rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="h-1.5 w-1.5 bg-[#d4ff4f] rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="h-1.5 w-1.5 bg-[#d4ff4f] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input panel */}
        <div className="shrink-0 border-t border-[var(--border)] bg-[#080a0d] p-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendCopilotMessage(copilotInput);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              placeholder="Ask Astra Intelligence..."
              value={copilotInput}
              onChange={(e) => setCopilotInput(e.target.value)}
              className="flex-1 rounded-xl border border-white/10 bg-[#111619] px-3 py-2 text-xs text-[#f0f1eb] placeholder:text-[#6d7373] focus:outline-none focus:border-[#d4ff4f]/50"
            />
            <Button type="submit" variant="default" size="icon" className="shrink-0 h-9 w-9 rounded-xl">
              <Send className="h-3.5 w-3.5" />
            </Button>
          </form>
          <div className="mt-2 text-center">
            <span className="text-[9px] font-mono text-[#6d7373]">
              Try: &quot;analyze xz-backdoor vulnerability&quot;
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProtectedLayout;
