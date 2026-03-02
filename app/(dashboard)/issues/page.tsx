"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, ChevronDown } from "lucide-react";
import { MOCK_ISSUES, type Issue } from "@/lib/mock-data";

function Sparkline({ data, color = "#f53d59" }: { data: number[]; color?: string }) {
  const max = Math.max(...data, 1);
  const w = 60;
  const h = 20;
  const points = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * h}`)
    .join(" ");
  return (
    <svg width={w} height={h} className="inline-block">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

const platformColors: Record<Issue["platform"], string> = {
  javascript: "#f59e0b",
  python: "#3b82f6",
  node: "#22c55e",
  ruby: "#ef4444",
};

const platformLabels: Record<Issue["platform"], string> = {
  javascript: "JS",
  python: "Py",
  node: "Node",
  ruby: "Ruby",
};

function StatusBadge({ status }: { status: Issue["status"] }) {
  const styles: Record<Issue["status"], string> = {
    unresolved: "bg-red-900/30 text-red-400 border border-red-800/50",
    resolved: "bg-green-900/30 text-green-400 border border-green-800/50",
    ignored: "bg-gray-800 text-[#6e7681] border border-[#30363d]",
  };
  return (
    <span className={`text-xs px-1.5 py-0.5 rounded font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}

function LevelBadge({ level }: { level: Issue["level"] }) {
  const styles: Record<Issue["level"], string> = {
    error: "bg-red-900/40 text-red-400 border border-red-900/50",
    warning: "bg-amber-900/40 text-amber-400 border border-amber-900/50",
    info: "bg-blue-900/40 text-blue-400 border border-blue-900/50",
  };
  return (
    <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-semibold tracking-wide ${styles[level]}`}>
      {level}
    </span>
  );
}

export default function IssuesPage() {
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("lastSeen");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    let items = [...MOCK_ISSUES];

    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (i) => i.title.toLowerCase().includes(q) || i.culprit.toLowerCase().includes(q)
      );
    }
    if (levelFilter !== "all") {
      items = items.filter((i) => i.level === levelFilter);
    }
    if (platformFilter !== "all") {
      items = items.filter((i) => i.platform === platformFilter);
    }

    return items;
  }, [search, levelFilter, platformFilter]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((i) => i.id)));
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 px-5 py-2.5 bg-[#1c2128] border-b border-[#30363d] text-sm">
          <span className="text-[#8b949e]">{selected.size} selected</span>
          <button className="text-xs bg-green-900/30 text-green-400 border border-green-800/50 px-2.5 py-1 rounded hover:bg-green-900/50 transition-colors">
            Resolve
          </button>
          <button className="text-xs bg-[#1c2128] text-[#8b949e] border border-[#30363d] px-2.5 py-1 rounded hover:bg-[#161b22] transition-colors">
            Ignore
          </button>
          <button onClick={() => setSelected(new Set())} className="text-xs text-[#8b949e] hover:text-[#e6edf3] ml-auto">
            Clear
          </button>
        </div>
      )}

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 px-5 py-3 border-b border-[#30363d]">
        {/* Search */}
        <div className="relative flex-1 min-w-48 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6e7681]" />
          <input
            type="text"
            placeholder="Search issues..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#1c2128] border border-[#30363d] rounded-md pl-8 pr-3 py-1.5 text-sm text-[#e6edf3] placeholder-[#6e7681] focus:outline-none focus:border-[#f53d59] transition-colors"
          />
        </div>

        {/* Filters */}
        {[
          {
            value: levelFilter,
            onChange: setLevelFilter,
            options: ["all", "error", "warning", "info"],
            labels: { all: "All Levels", error: "Error", warning: "Warning", info: "Info" },
          },
          {
            value: platformFilter,
            onChange: setPlatformFilter,
            options: ["all", "javascript", "python", "node", "ruby"],
            labels: {
              all: "All Platforms",
              javascript: "JavaScript",
              python: "Python",
              node: "Node.js",
              ruby: "Ruby",
            },
          },
        ].map((filter, idx) => (
          <div key={idx} className="relative">
            <select
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
              className="bg-[#1c2128] border border-[#30363d] rounded-md pl-3 pr-7 py-1.5 text-sm text-[#e6edf3] appearance-none cursor-pointer focus:outline-none focus:border-[#f53d59]"
            >
              {filter.options.map((o) => (
                <option key={o} value={o}>
                  {filter.labels[o as keyof typeof filter.labels]}
                </option>
              ))}
            </select>
            <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6e7681] pointer-events-none" />
          </div>
        ))}

        <span className="ml-auto text-sm text-[#8b949e]">
          <span className="text-[#e6edf3] font-medium">{filtered.length}</span> issues
        </span>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-[#30363d] bg-[#0d1117]">
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={selected.size === filtered.length && filtered.length > 0}
                  onChange={toggleAll}
                  className="accent-[#f53d59] cursor-pointer"
                />
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide">
                Issue
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide w-24">
                Events
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide w-20">
                Users
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide w-24">
                First Seen
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide w-24">
                Last Seen
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide w-28">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((issue) => (
              <tr
                key={issue.id}
                className="border-b border-[#30363d] hover:bg-[#1c2128] transition-colors cursor-pointer"
                onClick={() => toggleSelect(issue.id)}
              >
                <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={selected.has(issue.id)}
                    onChange={() => toggleSelect(issue.id)}
                    className="accent-[#f53d59] cursor-pointer"
                  />
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/issues/${issue.id}`}
                    className="block"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-start gap-2">
                      <span
                        className="inline-flex items-center justify-center w-5 h-5 rounded text-[10px] font-bold mt-0.5 flex-shrink-0"
                        style={{
                          backgroundColor: platformColors[issue.platform] + "22",
                          color: platformColors[issue.platform],
                          border: `1px solid ${platformColors[issue.platform]}44`,
                        }}
                      >
                        {platformLabels[issue.platform]}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm text-[#e6edf3] font-medium truncate hover:text-[#f53d59] transition-colors">
                          {issue.title}
                        </p>
                        <p className="text-xs text-[#6e7681] font-mono truncate mt-0.5">
                          {issue.culprit}
                        </p>
                      </div>
                    </div>
                    <div className="mt-1 ml-7">
                      <LevelBadge level={issue.level} />
                    </div>
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col items-start gap-1">
                    <span className="text-sm text-[#e6edf3] font-medium">
                      {issue.events.toLocaleString()}
                    </span>
                    <Sparkline
                      data={issue.trend}
                      color={issue.status === "resolved" ? "#22c55e" : "#f53d59"}
                    />
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-[#8b949e]">{issue.users}</td>
                <td className="px-4 py-3 text-sm text-[#8b949e] whitespace-nowrap">
                  {issue.firstSeen}
                </td>
                <td className="px-4 py-3 text-sm text-[#8b949e] whitespace-nowrap">
                  {issue.lastSeen}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={issue.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Search size={32} className="text-[#30363d] mb-3" />
            <p className="text-[#e6edf3] font-medium">No issues found</p>
            <p className="text-sm text-[#8b949e] mt-1">
              Try adjusting your search or filters
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
