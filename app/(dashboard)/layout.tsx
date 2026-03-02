"use client";

import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, Bug, Zap, Tag, GitBranch, Bell,
  FolderOpen, Settings, LogOut, Menu, X, ChevronDown,
} from "lucide-react";

const navGroups = [
  {
    label: "MONITOR",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/issues", label: "Issues", icon: Bug },
      { href: "/performance", label: "Performance", icon: Zap },
    ],
  },
  {
    label: "RELEASES",
    items: [
      { href: "/releases", label: "Releases", icon: Tag },
      { href: "/commits", label: "Commits", icon: GitBranch },
    ],
  },
  {
    label: "CONFIGURE",
    items: [
      { href: "/alerts", label: "Alerts", icon: Bell },
      { href: "/projects", label: "Projects", icon: FolderOpen },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

const envOptions = ["Production", "Staging", "Dev"] as const;
type Env = (typeof envOptions)[number];

function Sidebar({
  onClose,
  pathname,
  userEmail,
}: {
  onClose?: () => void;
  pathname: string;
  userEmail?: string | null;
}) {
  return (
    <div className="flex flex-col h-full bg-[#161b22] border-r border-[#30363d]">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-[#30363d]">
        <div className="w-8 h-8 rounded-full bg-[#f53d59] flex items-center justify-center text-white font-bold text-base flex-shrink-0">
          ⚡
        </div>
        <span className="text-[#e6edf3] font-bold text-base">ErrorKit</span>
        {onClose && (
          <button onClick={onClose} className="ml-auto text-[#8b949e] hover:text-[#e6edf3]">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="text-[10px] font-semibold text-[#6e7681] uppercase tracking-widest px-2 mb-1">
              {group.label}
            </p>
            {group.items.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                    active
                      ? "bg-[#1c2128] text-[#f53d59] border-l-2 border-[#f53d59]"
                      : "text-[#8b949e] hover:bg-[#1c2128] hover:text-[#e6edf3]"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User */}
      <div className="border-t border-[#30363d] px-3 py-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-[#f53d59] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {userEmail?.[0]?.toUpperCase() ?? "U"}
          </div>
          <span className="text-xs text-[#8b949e] flex-1 truncate">{userEmail ?? "user@example.com"}</span>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-[#8b949e] hover:text-[#f53d59] transition-colors"
            title="Sign out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [env, setEnv] = useState<Env>("Production");
  const { data: session } = useSession();
  const pathname = usePathname();

  const pageTitle = navGroups
    .flatMap((g) => g.items)
    .find((i) => pathname.startsWith(i.href))?.label ?? "Dashboard";

  return (
    <div className="flex h-screen bg-[#0d1117] overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 h-full flex-shrink-0">
        <Sidebar pathname={pathname} userEmail={session?.user?.email} />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 h-full">
            <Sidebar
              pathname={pathname}
              userEmail={session?.user?.email}
              onClose={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center gap-3 h-14 px-4 bg-[#0d1117] border-b border-[#30363d] flex-shrink-0">
          <button
            className="md:hidden text-[#8b949e] hover:text-[#e6edf3]"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} />
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-1 text-sm">
            <span className="text-[#8b949e]">my-project</span>
            <span className="text-[#6e7681]">/</span>
            <span className="text-[#e6edf3] font-medium">{pageTitle}</span>
          </div>

          <div className="ml-auto flex items-center gap-3">
            {/* Environment selector */}
            <div className="relative">
              <select
                value={env}
                onChange={(e) => setEnv(e.target.value as Env)}
                className="text-xs bg-[#1c2128] border border-[#30363d] rounded-md px-2 py-1 text-[#e6edf3] cursor-pointer appearance-none pr-5"
              >
                {envOptions.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
              <ChevronDown size={10} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#8b949e] pointer-events-none" />
            </div>

            {/* Bell */}
            <button className="text-[#8b949e] hover:text-[#e6edf3] relative">
              <Bell size={18} />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#f53d59] rounded-full text-[8px] flex items-center justify-center text-white">
                3
              </span>
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
