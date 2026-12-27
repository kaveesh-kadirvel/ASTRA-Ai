import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Tooltip as ChartTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  ShieldAlert,
  Monitor,
  CheckSquare,
  Activity,
  ArrowUpRight,
  ChevronRight,
  ArrowRight,
  Clock,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { useDashboardData } from "../../hooks/queries/useVyuhaQueries";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { StatusPill } from "../../components/ui/StatusPill";
import {
  PageHeader,
  StatCard,
  ChartCard,
  ErrorState,
  LoadingState,
} from "../../components/astra";
import { formatISTTime, formatRelativeIST } from "../../utils/dateUtils";
import { cn } from "../../utils/cn";

export function DashboardPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError, isFetching, refetch } = useDashboardData();

  const timelineEvents = useMemo(() => {
    if (!data) return [];
    const events: any[] = [];

    (data.auditLogs || []).forEach((log: any) => {
      let title = "Security Action";
      let desc = log.action;
      let type: "critical" | "high" | "medium" | "low" | "neutral" = "neutral";

      if (log.action === "asset_isolated") {
        title = "Host isolated";
        desc = `Host ${log.details?.hostname || "unknown"} isolated from production segment.`;
        type = "critical";
      } else if (log.action === "asset_reconnected") {
        title = "Host reconnected";
        desc = `Host ${log.details?.hostname || "unknown"} reconnected to production segment.`;
        type = "low";
      } else if (log.action === "process_terminated") {
        title = "Process terminated";
        desc = `Process (PID ${log.details?.pid}) terminated on host ${log.details?.hostname || "unknown"}.`;
        type = "high";
      } else if (log.action === "approval_requested") {
        title = "Playbook requested";
        desc = `Containment approval requested for finding ${log.details?.finding_id || ""}.`;
        type = "medium";
      } else if (log.action === "approval_approved") {
        title = "Approval granted";
        desc = `Administrative approval granted for request ${log.details?.approval_id || ""}.`;
        type = "low";
      } else if (log.action === "approval_rejected") {
        title = "Approval rejected";
        desc = `Administrative approval rejected for request ${log.details?.approval_id || ""}.`;
        type = "neutral";
      } else if (log.action === "remediation_applied") {
        title = "Remediation applied";
        desc = `Playbook mitigation applied for finding ${log.details?.finding_id || ""}.`;
        type = "low";
      } else if (log.action === "remediation_verified") {
        title = "Remediation verified";
        desc = `Remediation verified for finding ${log.details?.finding_id || ""}.`;
        type = "low";
      } else if (log.action === "report_generated") {
        title = "Report generated";
        desc = `Report "${log.details?.title || ""}" compiled and generated.`;
        type = "neutral";
      }

      const rawTs = log.created_at || log.timestamp;
      events.push({
        id: `audit-${log.id}`,
        title,
        description: desc,
        timestamp: formatISTTime(rawTs),
        relative: formatRelativeIST(rawTs),
        rawTime: new Date(rawTs).getTime(),
        type,
      });
    });

    (data.approvals || []).forEach((appr: any) => {
      if (appr.status === "pending") {
        events.push({
          id: `appr-${appr.id}`,
          title: "Approval pending",
          description: `Isolation approval required for ${appr.target}. ${appr.reason || ""}`,
          timestamp: formatISTTime(appr.timestamp),
          relative: formatRelativeIST(appr.timestamp),
          rawTime: new Date(appr.timestamp).getTime(),
          type: "medium",
        });
      }
    });

    (data.incidents || []).forEach((inc: any) => {
      events.push({
        id: `inc-${inc.id}`,
        title: "Threat detected",
        description: `${inc.title} on ${inc.hostname}.`,
        timestamp: formatISTTime(inc.timestamp),
        relative: formatRelativeIST(inc.timestamp),
        rawTime: new Date(inc.timestamp).getTime(),
        type:
          inc.severity === "critical"
            ? "critical"
            : inc.severity === "high"
            ? "high"
            : inc.severity === "medium"
            ? "medium"
            : "low",
      });
    });

    return events.sort((a, b) => (b.rawTime || 0) - (a.rawTime || 0));
  }, [data]);

  const incidents = data?.incidents || [];
  const endpoints = data?.endpoints || [];
  const approvals = data?.approvals || [];

  const activeIncidents = incidents.filter(
    (i: any) => i.status === "active" || i.status === "investigating"
  );
  const criticalCount = incidents.filter(
    (i: any) => i.severity === "critical" && (i.status === "active" || i.status === "investigating")
  ).length;
  const highPriorityCount = incidents.filter(
    (i: any) => i.severity === "high" && (i.status === "active" || i.status === "investigating")
  ).length;
  const highRiskHosts = endpoints.filter(
    (e: any) => e.criticalAlertsCount > 0 || e.highAlertsCount > 0
  ).length;
  const healthyHosts = Math.max(0, endpoints.length - highRiskHosts);
  const pendingApprovals = approvals.filter((t: any) => t.status === "pending").length;

  const securityScore = useMemo(() => {
    if (!data) return 94;
    const penalty = criticalCount * 8 + highPriorityCount * 4 + pendingApprovals * 2;
    return Math.max(42, Math.min(98, 100 - penalty));
  }, [data, criticalCount, highPriorityCount, pendingApprovals]);

  const severityData = useMemo(
    () => [
      { name: "Critical", value: incidents.filter((i: any) => i.severity === "critical").length, color: "#EF4444" },
      { name: "High", value: incidents.filter((i: any) => i.severity === "high").length, color: "#F59E0B" },
      { name: "Medium", value: incidents.filter((i: any) => i.severity === "medium").length, color: "#EAB308" },
      { name: "Low", value: incidents.filter((i: any) => i.severity === "low").length, color: "#4ADE80" },
    ],
    [incidents]
  );

  const endpointHealthData = useMemo(
    () => [
      { name: "Online", value: endpoints.filter((e: any) => e.status === "online").length, color: "#D4FF4F" },
      { name: "Offline", value: endpoints.filter((e: any) => e.status === "offline").length, color: "#6B7272" },
      { name: "Isolated", value: endpoints.filter((e: any) => e.status === "isolated").length, color: "#EF4444" },
    ],
    [endpoints]
  );

  const criticalTrend = [{ v: 1 }, { v: 2 }, { v: 1 }, { v: 3 }, { v: 2 }, { v: criticalCount }];
  const riskTrend = [{ v: 0 }, { v: 1 }, { v: 1 }, { v: 2 }, { v: 1 }, { v: highRiskHosts }];
  const incidentTrend = [{ v: 4 }, { v: 6 }, { v: 5 }, { v: 8 }, { v: 7 }, { v: activeIncidents.length }];
  const approvalTrend = [{ v: 2 }, { v: 1 }, { v: 3 }, { v: 2 }, { v: 1 }, { v: pendingApprovals }];

  const getTimelineDot = (type: string) => {
    switch (type) {
      case "critical":
        return "bg-red-500 pulse-red";
      case "high":
        return "bg-amber-400 pulse-orange";
      case "medium":
        return "bg-yellow-400";
      case "low":
        return "bg-emerald-400 pulse-green";
      default:
        return "bg-[#969b9b]";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Always render page header immediately — zero blank screen */}
      <PageHeader
        kicker="01 / Security Command Center"
        title="Operations Overview"
        description="Live visibility across your attack surface, endpoint posture, active threats, and automated response actions."
        actions={
          <>
            {isFetching && data && <LoadingState compact label="Refreshing" />}
            <Button
              variant="outline"
              size="sm"
              className="font-mono text-[10px] uppercase tracking-wider h-9"
              onClick={() => refetch()}
            >
              <RefreshCw className={cn("mr-1.5 h-3.5 w-3.5", isFetching && "animate-spin")} />
              Sync
            </Button>
            <Button
              variant="default"
              size="sm"
              className="font-mono text-[10px] uppercase tracking-wider h-9"
              onClick={() => navigate("/copilot?query=analyze+lsass+memory+dump")}
            >
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Ask Astra AI
            </Button>
          </>
        }
      />

      {/* Graceful error state — never infinite skeleton */}
      {isError && !data ? (
        <ErrorState
          title="Telemetry feed unavailable"
          message="Could not reach the ASTRA backend API within the timeout window. Check your backend server or API override in Settings."
          onRetry={() => refetch()}
        />
      ) : isLoading && !data ? (
        <LoadingState label="Initializing security command center..." />
      ) : (
        <>
          {/* Hero Posture Band */}
          <div className="relative overflow-hidden rounded-2xl border border-[#d4ff4f]/20 bg-[#151d16] p-5 md:p-6">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#d4ff4f]/10 blur-3xl" />
            <div className="relative grid gap-5 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#d4ff4f]/25 bg-[#d4ff4f]/10 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#d4ff4f]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#d4ff4f]" />
                  <span>
                    {criticalCount > 0
                      ? "Active Critical Exposure"
                      : highPriorityCount > 0
                      ? "Elevated Watch"
                      : "Perimeter Nominal"}
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-[-0.03em] text-[#f0f1eb] md:text-2xl">
                  See the threat. Before it sees you.
                </h2>
                <p className="max-w-xl text-xs leading-relaxed text-[#a7acab]">
                  Monitoring <span className="font-mono text-[#f0f1eb]">{endpoints.length}</span> endpoints
                  ({healthyHosts} healthy, {highRiskHosts} at risk) with{" "}
                  <span className="font-mono text-[#f0f1eb]">{activeIncidents.length}</span> active investigations
                  and <span className="font-mono text-[#d4ff4f]">{pendingApprovals}</span> pending approvals.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 rounded-xl border border-white/10 bg-[#0b0e10]/80 p-4">
                <div>
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#969b9b]">
                    Score
                  </p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight text-[#d4ff4f] tabular-nums">
                    {securityScore}
                    <span className="text-xs font-normal text-[#969b9b]">/100</span>
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#969b9b]">
                    Healthy
                  </p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight text-[#f0f1eb] tabular-nums">
                    {healthyHosts}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#969b9b]">
                    At Risk
                  </p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight text-red-400 tabular-nums">
                    {highRiskHosts}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* KPI Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Critical Findings"
              value={criticalCount}
              meta={criticalCount > 0 ? "Action required" : "Clear"}
              accent="critical"
              icon={<ShieldAlert className="h-4 w-4" />}
              onClick={() => navigate("/findings")}
              trend={
                <div className="h-8">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={criticalTrend}>
                      <Area type="monotone" dataKey="v" stroke="#EF4444" strokeWidth={1.6} fill="rgba(239,68,68,0.14)" dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              }
            />
            <StatCard
              label="High-Risk Endpoints"
              value={highRiskHosts}
              meta={`${endpoints.length} total`}
              accent="high"
              icon={<Monitor className="h-4 w-4" />}
              onClick={() => navigate("/endpoints")}
              trend={
                <div className="h-8">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={riskTrend}>
                      <Area type="monotone" dataKey="v" stroke="#F59E0B" strokeWidth={1.6} fill="rgba(245,158,11,0.14)" dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              }
            />
            <StatCard
              label="Active Incidents"
              value={activeIncidents.length}
              meta={`${highPriorityCount} high priority`}
              accent="lime"
              icon={<Activity className="h-4 w-4" />}
              onClick={() => navigate("/findings")}
              trend={
                <div className="h-8">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={incidentTrend}>
                      <Area type="monotone" dataKey="v" stroke="#D4FF4F" strokeWidth={1.6} fill="rgba(212,255,79,0.14)" dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              }
            />
            <StatCard
              label="Pending Approvals"
              value={pendingApprovals}
              meta="Response queue"
              accent="medium"
              icon={<CheckSquare className="h-4 w-4" />}
              onClick={() => navigate("/approvals")}
              trend={
                <div className="h-8">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={approvalTrend}>
                      <Area type="monotone" dataKey="v" stroke="#EAB308" strokeWidth={1.6} fill="rgba(234,179,8,0.14)" dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              }
            />
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <ChartCard
              kicker="Threat Intelligence"
              title="Severity Distribution"
              description="Active and historical findings categorized by risk level."
            >
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center h-56">
                <div className="relative h-44 w-44 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={severityData}
                        cx="50%"
                        cy="50%"
                        innerRadius={56}
                        outerRadius={76}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {severityData.map((entry, idx) => (
                          <Cell key={idx} fill={entry.color} stroke="transparent" />
                        ))}
                      </Pie>
                      <ChartTooltip
                        contentStyle={{
                          background: "var(--chart-tooltip-bg)",
                          border: "1px solid var(--border)",
                          borderRadius: "10px",
                          fontSize: "11px",
                          fontFamily: "DM Mono, monospace",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
                      {incidents.length}
                    </span>
                    <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                      Findings
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-1 font-mono text-xs">
                  {severityData.map((val) => (
                    <div key={val.name} className="flex items-center gap-2.5">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: val.color }} />
                      <span className="w-16 text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        {val.name}
                      </span>
                      <span className="text-[11px] font-medium text-[var(--text-primary)] tabular-nums">
                        {val.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </ChartCard>

            <ChartCard
              kicker="Endpoint Telemetry"
              title="Endpoint Health Status"
              description="Real-time connectivity and containment state across monitored hosts."
            >
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={endpointHealthData} barSize={34}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                    <XAxis
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 10, fontFamily: "DM Mono, monospace", fill: "var(--text-muted)" }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 10, fontFamily: "DM Mono, monospace", fill: "var(--text-muted)" }}
                    />
                    <ChartTooltip
                      cursor={{ fill: "rgba(255,255,255,0.03)" }}
                      contentStyle={{
                        background: "var(--chart-tooltip-bg)",
                        border: "1px solid var(--border)",
                        borderRadius: "10px",
                        fontSize: "11px",
                        fontFamily: "DM Mono, monospace",
                      }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {endpointHealthData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          {/* Recent Findings + Activity Timeline */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            <ChartCard
              kicker="Recent Detections"
              title="Latest Threat Findings"
              description="Most recent security issues captured by active sensors."
              className="xl:col-span-2"
              contentClassName="p-0"
              action={
                <Button
                  variant="outline"
                  size="sm"
                  className="font-mono text-[9.5px] uppercase tracking-wider h-8"
                  onClick={() => navigate("/findings")}
                >
                  View all
                  <ChevronRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              }
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--surface-secondary)]">
                      <th>ID</th>
                      <th>Threat</th>
                      <th className="hidden sm:table-cell">Endpoint</th>
                      <th className="hidden md:table-cell">Severity</th>
                      <th>Status</th>
                      <th className="text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {incidents.slice(0, 5).map((inc: any) => (
                      <tr key={inc.id} className="transition-colors hover:bg-[#d4ff4f]/[0.03]">
                        <td className="font-mono text-[10.5px] text-[var(--text-muted)]">
                          {String(inc.id).slice(0, 8)}
                        </td>
                        <td className="max-w-[220px] truncate font-medium text-[var(--text-primary)]" title={inc.title}>
                          {inc.title}
                        </td>
                        <td className="hidden sm:table-cell font-mono text-[11px] text-[#d4ff4f]">
                          {inc.hostname}
                        </td>
                        <td className="hidden md:table-cell">
                          <Badge severity={inc.severity}>{inc.severity}</Badge>
                        </td>
                        <td>
                          <StatusPill status={inc.status} />
                        </td>
                        <td className="text-right">
                          <button
                            onClick={() => navigate("/findings")}
                            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#d4ff4f] hover:underline"
                          >
                            Triage
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {incidents.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                          No recent findings recorded.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </ChartCard>

            <ChartCard
              kicker="Live Feed"
              title="Security Activity"
              description="Chronological containment and detection events (IST)."
              action={<Clock className="h-4 w-4 text-[#d4ff4f]" />}
            >
              <div className="relative ml-2 space-y-3 border-l border-[var(--border)] pl-4 max-h-[340px] overflow-y-auto pr-1">
                {timelineEvents.length === 0 ? (
                  <p className="py-4 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    No recent activity logged.
                  </p>
                ) : (
                  timelineEvents.slice(0, 8).map((evt) => (
                    <div key={evt.id} className="relative rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
                      <span
                        className={cn(
                          "absolute -left-[21px] top-4 h-2.5 w-2.5 rounded-full border-2 border-[var(--surface)]",
                          getTimelineDot(evt.type)
                        )}
                      />
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">{evt.title}</span>
                        <span className="shrink-0 font-mono text-[9px] text-[#969b9b]" title={evt.timestamp}>
                          {evt.relative}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-[var(--text-muted)]">
                        {evt.description}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </ChartCard>
          </div>

          {/* AI Security Recommendation */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[#d4ff4f]/25 bg-[#151d16] p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d4ff4f]/30 bg-[#d4ff4f]/10 text-[#d4ff4f]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#d4ff4f]">
                  Astra Intelligence Recommendation
                </p>
                <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#cfd3cc]">
                  Review elevated credential access activity on{" "}
                  <span className="font-mono text-[#f0f1eb]">ad-dc-windows-01</span> and verify
                  pending isolation playbooks in the Response Center to reduce lateral movement risk.
                </p>
              </div>
            </div>
            <Button
              variant="default"
              size="sm"
              className="shrink-0 font-mono text-[10px] uppercase tracking-wider h-9"
              onClick={() => navigate("/copilot?query=analyze+lsass+memory+dump")}
            >
              Investigate
              <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </div>
        </>
      )}
    </motion.div>
  );
}

export default DashboardPage;
