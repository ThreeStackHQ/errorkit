import Link from "next/link";
import { TrendingUp, TrendingDown, Users, AlertCircle, Activity, BarChart2 } from "lucide-react";

function Sparkline({ data, color = "#f53d59" }: { data: number[]; color?: string }) {
  const max = Math.max(...data, 1);
  const w = 80;
  const h = 28;
  const points = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * h}`)
    .join(" ");
  return (
    <svg width={w} height={h} className="opacity-70">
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

const stats = [
  {
    label: "Total Issues",
    value: "2,847",
    change: "+12%",
    trend: "up",
    icon: AlertCircle,
    color: "#f53d59",
    sparkData: [60, 72, 68, 88, 95, 110, 120, 143],
  },
  {
    label: "Unresolved",
    value: "143",
    change: "+8",
    trend: "up",
    icon: Activity,
    color: "#f53d59",
    sparkData: [90, 102, 98, 115, 120, 130, 138, 143],
  },
  {
    label: "Events Today",
    value: "12,450",
    change: "-3%",
    trend: "down",
    icon: BarChart2,
    color: "#3b82f6",
    sparkData: [180, 200, 195, 190, 175, 160, 145, 130],
  },
  {
    label: "Affected Users",
    value: "89",
    change: "+5",
    trend: "up",
    icon: Users,
    color: "#f59e0b",
    sparkData: [20, 35, 42, 55, 65, 72, 81, 89],
  },
];

const recentIssues = [
  {
    id: "1",
    title: "TypeError: Cannot read properties of null",
    culprit: "app/components/UserCard.tsx:45",
    level: "error",
    events: 1243,
    lastSeen: "3m ago",
  },
  {
    id: "6",
    title: "SyntaxError: Unexpected token < in JSON",
    culprit: "pages/api/users.ts in handler",
    level: "error",
    events: 445,
    lastSeen: "1m ago",
  },
  {
    id: "9",
    title: "ChunkLoadError: Loading chunk 3 failed",
    culprit: "webpack-runtime.js in __webpack_require__",
    level: "error",
    events: 678,
    lastSeen: "2m ago",
  },
];

export default function DashboardPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#e6edf3]">Overview</h1>
        <p className="text-sm text-[#8b949e] mt-1">Last 7 days — Production</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const isUp = stat.trend === "up";
          return (
            <div
              key={stat.label}
              className="bg-[#161b22] border border-[#30363d] rounded-lg p-5 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#8b949e] font-medium uppercase tracking-wide">
                  {stat.label}
                </span>
                <Icon size={16} style={{ color: stat.color }} />
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-2xl font-bold text-[#e6edf3]">{stat.value}</p>
                  <p
                    className={`text-xs mt-0.5 flex items-center gap-1 ${
                      isUp ? "text-[#f53d59]" : "text-emerald-400"
                    }`}
                  >
                    {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {stat.change}
                  </p>
                </div>
                <Sparkline data={stat.sparkData} color={stat.color} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Issues */}
      <div className="bg-[#161b22] border border-[#30363d] rounded-lg overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#30363d]">
          <h2 className="text-sm font-semibold text-[#e6edf3]">Recent Issues</h2>
          <Link href="/issues" className="text-xs text-[#f53d59] hover:underline">
            View all →
          </Link>
        </div>
        <div className="divide-y divide-[#30363d]">
          {recentIssues.map((issue) => (
            <Link
              key={issue.id}
              href={`/issues/${issue.id}`}
              className="flex items-center gap-4 px-5 py-3 hover:bg-[#1c2128] transition-colors"
            >
              <span className="text-xs bg-red-900/40 text-red-400 border border-red-900 px-1.5 py-0.5 rounded uppercase font-medium flex-shrink-0">
                {issue.level}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#e6edf3] font-medium truncate">{issue.title}</p>
                <p className="text-xs text-[#6e7681] font-mono truncate">{issue.culprit}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-medium text-[#e6edf3]">{issue.events.toLocaleString()}</p>
                <p className="text-xs text-[#6e7681]">{issue.lastSeen}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
