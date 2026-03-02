"use client";

import { useState, use } from "react";
import Link from "next/link";
import { ChevronRight, ChevronDown, User, Tag, Globe, Monitor, Clock, Eye, MousePointer, Terminal } from "lucide-react";
import { MOCK_ISSUES } from "@/lib/mock-data";

const stackFrames = [
  {
    filename: "app/components/UserCard.tsx",
    function: "render",
    lineno: 45,
    contextLine: "  return users.map(u => <UserCard key={u.id} user={u} />)",
    preLine: "  const users = props.data ?? null;",
    postLine: "}",
    inApp: true,
    isError: true,
  },
  {
    filename: "app/components/UserList.tsx",
    function: "UserList",
    lineno: 23,
    contextLine: "  const items = getItems(props.data)",
    preLine: "export default function UserList(props: Props) {",
    postLine: "  return <div>{items.map(renderItem)}</div>",
    inApp: true,
    isError: false,
  },
  {
    filename: "node_modules/react-dom/cjs/react-dom.development.js",
    function: "commitRootImpl",
    lineno: 2033,
    contextLine: "  root.memoizedState = null;",
    preLine: "  root.callbackNode = null;",
    postLine: "  root.callbackPriority = NoLane;",
    inApp: false,
    isError: false,
  },
  {
    filename: "node_modules/react-dom/cjs/react-dom.development.js",
    function: "performSyncWorkOnRoot",
    lineno: 1998,
    contextLine: "  commitRoot(root, workInProgressRootRecoverableErrors);",
    preLine: "  if (includesSomeLane(lanes, InputContinuousLane)) {",
    postLine: "  return null;",
    inApp: false,
    isError: false,
  },
  {
    filename: "node_modules/scheduler/cjs/scheduler.development.js",
    function: "unstable_runWithPriority",
    lineno: 468,
    contextLine: "  return callback(...args);",
    preLine: "  try {",
    postLine: "  } finally { currentPriorityLevel = previousPriorityLevel; }",
    inApp: false,
    isError: false,
  },
];

const breadcrumbs = [
  { time: "14:32:01.123", category: "navigation", message: "Navigated to /dashboard/users", icon: Globe },
  { time: "14:32:01.456", category: "ui.click", message: 'User clicked "Load more" button', icon: MousePointer },
  { time: "14:32:01.789", category: "http", message: "GET /api/users?page=2 → 200", icon: Globe },
  { time: "14:32:02.012", category: "console", message: 'console.warn: "Deprecated API usage"', icon: Terminal },
  { time: "14:32:02.234", category: "ui.click", message: 'User clicked "UserCard" component', icon: MousePointer },
  { time: "14:32:02.345", category: "error", message: "TypeError: Cannot read properties of null", icon: Terminal },
];

const categoryColors: Record<string, string> = {
  navigation: "#3b82f6",
  "ui.click": "#a855f7",
  http: "#22c55e",
  console: "#f59e0b",
  error: "#f53d59",
};

const statusOptions = ["unresolved", "resolved", "regressed", "ignored"] as const;

export default function IssueDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [activeTab, setActiveTab] = useState<"stack" | "breadcrumbs" | "http">("stack");
  const [status, setStatus] = useState<string>("unresolved");
  const [expandedFrames, setExpandedFrames] = useState<Set<number>>(new Set());

  const issue = MOCK_ISSUES.find((i) => i.id === id) ?? MOCK_ISSUES[0];

  const toggleFrame = (idx: number) => {
    setExpandedFrames((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div className="p-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-[#8b949e] mb-4">
        <Link href="/issues" className="hover:text-[#f53d59] transition-colors">
          Issues
        </Link>
        <ChevronRight size={14} />
        <span className="text-[#e6edf3] truncate max-w-xs">{issue.title.slice(0, 50)}...</span>
      </nav>

      <div className="flex gap-5">
        {/* LEFT — 70% */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs bg-red-900/40 text-red-400 border border-red-900/50 px-1.5 py-0.5 rounded uppercase font-semibold tracking-wide">
                ERROR
              </span>
              <span className="text-xs text-[#8b949e] font-mono">JavaScript</span>
            </div>
            <h1 className="text-xl font-bold text-[#e6edf3] mb-1">{issue.title}</h1>
            <p className="text-sm text-[#6e7681] font-mono">{issue.culprit}</p>
          </div>

          {/* Action bar */}
          <div className="flex items-center gap-2 mb-5 flex-wrap">
            <div className="relative">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="bg-[#1c2128] border border-[#30363d] rounded-md pl-3 pr-7 py-1.5 text-sm text-[#e6edf3] appearance-none cursor-pointer focus:outline-none focus:border-[#f53d59]"
              >
                {statusOptions.map((s) => (
                  <option key={s} value={s} className="capitalize">
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
              <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6e7681] pointer-events-none" />
            </div>
            <button className="text-sm bg-[#1c2128] border border-[#30363d] text-[#8b949e] px-3 py-1.5 rounded-md hover:text-[#e6edf3] hover:border-[#484f58] transition-colors">
              Ignore 7 days
            </button>
            <button className="text-sm bg-[#1c2128] border border-[#30363d] text-[#8b949e] px-3 py-1.5 rounded-md hover:text-[#e6edf3] hover:border-[#484f58] transition-colors">
              Assign to me
            </button>
          </div>

          {/* Tabs */}
          <div className="border-b border-[#30363d] mb-4">
            <div className="flex gap-0">
              {[
                { key: "stack", label: "Stack Trace" },
                { key: "breadcrumbs", label: "Breadcrumbs" },
                { key: "http", label: "HTTP Request" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as typeof activeTab)}
                  className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.key
                      ? "border-[#f53d59] text-[#f53d59]"
                      : "border-transparent text-[#8b949e] hover:text-[#e6edf3]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Stack trace */}
          {activeTab === "stack" && (
            <div className="bg-[#010409] rounded-lg overflow-hidden border border-[#30363d] font-mono text-xs">
              {stackFrames.map((frame, idx) => {
                const isCollapsible = !frame.inApp;
                const isExpanded = expandedFrames.has(idx);
                return (
                  <div
                    key={idx}
                    className={`border-b border-[#1c2128] last:border-0 ${
                      frame.isError
                        ? "bg-[#1a0808] border-l-2 border-l-[#f53d59]"
                        : frame.inApp
                        ? "bg-[#0d1117]"
                        : "bg-[#010409] opacity-60"
                    }`}
                  >
                    <div
                      className={`flex items-center gap-2 px-4 py-2.5 ${isCollapsible ? "cursor-pointer hover:opacity-80" : ""}`}
                      onClick={() => isCollapsible && toggleFrame(idx)}
                    >
                      {isCollapsible && (
                        <span className="text-[#6e7681]">
                          {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                        </span>
                      )}
                      <div className="flex-1 min-w-0">
                        <span
                          className={frame.inApp ? "text-blue-300 font-bold" : "text-[#6e7681]"}
                        >
                          {frame.filename}
                        </span>
                        <span className="text-[#6e7681]"> in </span>
                        <span className={frame.inApp ? "text-[#e6edf3]" : "text-[#6e7681]"}>
                          {frame.function}
                        </span>
                        <span className="text-[#6e7681]"> at line </span>
                        <span className={frame.isError ? "text-[#f53d59] font-bold" : "text-[#8b949e]"}>
                          {frame.lineno}
                        </span>
                      </div>
                      {frame.inApp && (
                        <span className="text-[9px] bg-blue-900/30 text-blue-400 border border-blue-900/50 px-1 py-0.5 rounded uppercase">
                          in app
                        </span>
                      )}
                    </div>

                    {/* Context lines */}
                    {(frame.inApp || isExpanded) && (
                      <div className="px-8 pb-3 text-[11px] leading-relaxed">
                        <div className="text-[#6e7681]">
                          <span className="select-none w-8 inline-block text-right mr-3 text-[#3d444e]">
                            {frame.lineno - 1}
                          </span>
                          {frame.preLine}
                        </div>
                        <div
                          className={
                            frame.isError
                              ? "text-[#f53d59] bg-[#f53d59]/10 -mx-4 px-4 py-0.5"
                              : "text-[#e6edf3]"
                          }
                        >
                          <span className="select-none w-8 inline-block text-right mr-3 text-[#3d444e]">
                            {frame.lineno}
                          </span>
                          {frame.contextLine}
                        </div>
                        <div className="text-[#6e7681]">
                          <span className="select-none w-8 inline-block text-right mr-3 text-[#3d444e]">
                            {frame.lineno + 1}
                          </span>
                          {frame.postLine}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Breadcrumbs */}
          {activeTab === "breadcrumbs" && (
            <div className="bg-[#161b22] border border-[#30363d] rounded-lg overflow-hidden">
              {breadcrumbs.map((crumb, idx) => {
                const Icon = crumb.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-3 px-4 py-3 border-b border-[#30363d] last:border-0"
                  >
                    <span
                      className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: (categoryColors[crumb.category] ?? "#8b949e") + "22" }}
                    >
                      <Icon size={10} style={{ color: categoryColors[crumb.category] ?? "#8b949e" }} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#e6edf3]">{crumb.message}</p>
                      <p className="text-[10px] text-[#6e7681] font-mono mt-0.5">{crumb.category}</p>
                    </div>
                    <span className="text-[10px] text-[#6e7681] font-mono flex-shrink-0">
                      {crumb.time}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* HTTP request */}
          {activeTab === "http" && (
            <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4 space-y-3">
              <div className="flex gap-2">
                <span className="text-xs bg-blue-900/40 text-blue-400 border border-blue-900/50 px-1.5 py-0.5 rounded font-mono font-bold">
                  GET
                </span>
                <span className="text-sm text-[#e6edf3] font-mono">/dashboard/users?page=1</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  ["URL", "https://app.example.com/dashboard/users?page=1"],
                  ["Method", "GET"],
                  ["Status", "200 OK"],
                  ["User-Agent", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"],
                  ["Referer", "https://app.example.com/dashboard"],
                  ["IP", "192.168.1.xxx"],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-[#6e7681] mb-0.5">{k}</p>
                    <p className="text-[#e6edf3] font-mono truncate">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT — sidebar */}
        <div className="w-72 flex-shrink-0 space-y-3">
          {/* Occurrences */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4">
            <h3 className="text-xs font-semibold text-[#8b949e] uppercase tracking-wide mb-3 flex items-center gap-1.5">
              <Clock size={12} /> OCCURRENCES
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#8b949e]">Last seen</span>
                <span className="text-[#e6edf3]">{issue.lastSeen}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8b949e]">First seen</span>
                <span className="text-[#e6edf3]">{issue.firstSeen}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8b949e]">Times seen</span>
                <span className="text-[#e6edf3] font-semibold">{issue.events.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Affected users */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4">
            <h3 className="text-xs font-semibold text-[#8b949e] uppercase tracking-wide mb-3 flex items-center gap-1.5">
              <User size={12} /> AFFECTED USERS
            </h3>
            <p className="text-2xl font-bold text-[#e6edf3] mb-3">{issue.users}</p>
            <div className="space-y-2">
              {["alice@example.com", "bob@acme.io", "charlie@demo.dev"].map((email) => (
                <div key={email} className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#f53d59]/20 border border-[#f53d59]/30 flex items-center justify-center text-[10px] text-[#f53d59] font-bold flex-shrink-0">
                    {email[0].toUpperCase()}
                  </div>
                  <span className="text-xs text-[#8b949e] truncate">{email}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4">
            <h3 className="text-xs font-semibold text-[#8b949e] uppercase tracking-wide mb-3 flex items-center gap-1.5">
              <Tag size={12} /> TAGS
            </h3>
            <div className="space-y-1.5">
              {[
                ["platform", "javascript"],
                ["browser", "Chrome 120"],
                ["os", "macOS 14.2"],
                ["environment", "production"],
                ["release", "v2.4.1"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center gap-2 text-xs">
                  <span className="text-[#6e7681] min-w-0 truncate">{k}</span>
                  <span className="text-[#8b949e]">:</span>
                  <span className="bg-[#1c2128] text-[#e6edf3] border border-[#30363d] px-1.5 py-0.5 rounded font-mono">
                    {v}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Device */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4">
            <h3 className="text-xs font-semibold text-[#8b949e] uppercase tracking-wide mb-3 flex items-center gap-1.5">
              <Monitor size={12} /> DEVICE
            </h3>
            <div className="space-y-1.5 text-xs">
              <p className="text-[#e6edf3]">Chrome 120.0.6099.216</p>
              <p className="text-[#8b949e]">macOS 14.2.1 (Sonoma)</p>
              <p className="text-[#6e7681]">Desktop • 1920×1080</p>
            </div>
          </div>

          {/* Eye (views) */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4">
            <h3 className="text-xs font-semibold text-[#8b949e] uppercase tracking-wide mb-3 flex items-center gap-1.5">
              <Eye size={12} /> LINKED ISSUES
            </h3>
            <button className="w-full text-xs text-[#8b949e] border border-dashed border-[#30363d] rounded-md py-2 hover:border-[#484f58] hover:text-[#e6edf3] transition-colors">
              + Link to Linear / GitHub
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
