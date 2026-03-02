import Link from "next/link";
import { CheckCircle, XCircle, Zap, Code, Bell, Map, Database, Shield } from "lucide-react";

const features = [
  { icon: Zap, title: "Auto Error Capture", desc: "window.onerror, unhandledrejection, and more — captured automatically." },
  { icon: Code, title: "Stack Traces", desc: "Readable, deobfuscated stack traces with source map support." },
  { icon: Map, title: "Source Maps", desc: "Upload source maps via CLI for readable production stack traces." },
  { icon: Bell, title: "Smart Alerts", desc: "Email and Slack alerts. Alert rules based on rate, count, or new issues." },
  { icon: Database, title: "SDKs", desc: "Browser (< 5KB) and Node.js SDKs. Express middleware included." },
  { icon: Shield, title: "30-Day Retention", desc: "Full event history for 30 days. Never lose context on a bug." },
];

const competitors = [
  { name: "Sentry", free: "5K events", paid: "$26/mo", retention: "24h (free)" },
  { name: "Bugsnag", free: "7.5K events", paid: "$40/mo", retention: "Limited" },
  { name: "Rollbar", free: "5K events", paid: "$26/mo", retention: "7 days" },
  { name: "ErrorKit", free: "5K events", paid: "$9/mo ✅", retention: "30 days ✅" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0d1117] text-[#e6edf3]">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[#30363d] bg-[#0d1117]/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-[#e6edf3]">
            <span className="w-7 h-7 rounded-full bg-[#f53d59] flex items-center justify-center text-sm">⚡</span>
            ErrorKit
          </Link>
          <nav className="hidden md:flex items-center gap-5 ml-6">
            {["Features", "Pricing", "Docs"].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="text-sm text-[#8b949e] hover:text-[#e6edf3] transition-colors">
                {item}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <Link href="/login" className="text-sm text-[#8b949e] hover:text-[#e6edf3] transition-colors">
              Sign in
            </Link>
            <Link
              href="/login"
              className="text-sm bg-[#f53d59] hover:bg-[#e0304d] text-white font-medium px-4 py-1.5 rounded-md transition-colors"
            >
              Start Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-[#f53d59]/10 border border-[#f53d59]/30 text-[#f53d59] text-xs font-medium px-3 py-1.5 rounded-full mb-6">
          ⚡ Error tracking that doesn&apos;t bankrupt you
        </div>
        <h1 className="text-5xl font-extrabold text-[#e6edf3] leading-tight mb-5">
          Error tracking for<br />
          <span className="text-[#f53d59]">indie developers</span>
        </h1>
        <p className="text-lg text-[#8b949e] max-w-2xl mx-auto mb-8">
          Full error visibility — 100K events, 30-day retention, unlimited projects, Slack &amp; email alerts. All for <strong className="text-[#e6edf3]">$9/mo</strong>.
          Stop shipping bugs blindly.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link
            href="/login"
            className="bg-[#f53d59] hover:bg-[#e0304d] text-white font-semibold px-6 py-3 rounded-md transition-colors text-sm"
          >
            Start for free →
          </Link>
          <Link
            href="/issues"
            className="border border-[#30363d] text-[#8b949e] hover:text-[#e6edf3] hover:border-[#484f58] font-semibold px-6 py-3 rounded-md transition-colors text-sm"
          >
            View demo
          </Link>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-4 mt-12 max-w-xl mx-auto">
          {[
            { label: "Sentry", price: "$26/mo", ok: false },
            { label: "Bugsnag", price: "$40/mo", ok: false },
            { label: "ErrorKit", price: "$9/mo", ok: true },
          ].map((item) => (
            <div
              key={item.label}
              className={`rounded-lg p-4 border ${
                item.ok ? "bg-[#f53d59]/10 border-[#f53d59]/40" : "bg-[#1c2128] border-[#30363d] opacity-60"
              }`}
            >
              {item.ok ? (
                <CheckCircle size={18} className="text-[#f53d59] mx-auto mb-1.5" />
              ) : (
                <XCircle size={18} className="text-[#6e7681] mx-auto mb-1.5" />
              )}
              <p className={`text-sm font-bold ${item.ok ? "text-[#f53d59]" : "text-[#6e7681]"}`}>{item.price}</p>
              <p className="text-xs text-[#6e7681] mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SDK snippet */}
      <section className="max-w-3xl mx-auto px-6 mb-16">
        <h2 className="text-center text-2xl font-bold text-[#e6edf3] mb-6">
          Two lines. Done.
        </h2>
        <div className="bg-[#010409] border border-[#30363d] rounded-xl overflow-hidden">
          <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-[#30363d] bg-[#161b22]">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
            <span className="text-xs text-[#6e7681] ml-2 font-mono">terminal</span>
          </div>
          <pre className="font-mono text-sm p-5 text-[#e6edf3] overflow-x-auto">
            <code>
              <span className="text-[#6e7681]">$ </span>
              <span className="text-[#22c55e]">npm</span>
              <span className="text-[#e6edf3]"> install @errorkit/js</span>
              {"\n\n"}
              <span className="text-[#6e7681]">// In your app entry point</span>
              {"\n"}
              <span className="text-[#f59e0b]">import</span>
              <span className="text-[#e6edf3]"> {"{ ErrorKit }"} </span>
              <span className="text-[#f59e0b]">from</span>
              <span className="text-blue-300"> {"'@errorkit/js'"}</span>
              {"\n"}
              <span className="text-[#f59e0b]">ErrorKit</span>
              <span className="text-[#e6edf3]">.init({"{ dsn: "}</span>
              <span className="text-blue-300">{`'https://YOUR_DSN@errors.errorkit.io'`}</span>
              <span className="text-[#e6edf3]">{" })"}</span>
            </code>
          </pre>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 mb-16">
        <h2 className="text-center text-2xl font-bold text-[#e6edf3] mb-10">
          Everything you need. Nothing you don&apos;t.
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="bg-[#161b22] border border-[#30363d] rounded-xl p-5 hover:border-[#484f58] transition-colors"
              >
                <div className="w-9 h-9 bg-[#f53d59]/15 rounded-lg flex items-center justify-center mb-3">
                  <Icon size={18} className="text-[#f53d59]" />
                </div>
                <h3 className="font-semibold text-[#e6edf3] mb-1.5">{feature.title}</h3>
                <p className="text-sm text-[#8b949e]">{feature.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-5xl mx-auto px-6 mb-16">
        <h2 className="text-center text-2xl font-bold text-[#e6edf3] mb-2">Simple pricing</h2>
        <p className="text-center text-[#8b949e] text-sm mb-10">No credit card required. Start free, upgrade when you need.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              name: "Free",
              price: "$0",
              period: "/mo",
              features: ["5K events/month", "1 project", "7-day retention", "Email alerts", "1 team member"],
              cta: "Start free",
              highlight: false,
            },
            {
              name: "Pro",
              price: "$9",
              period: "/mo",
              features: ["100K events/month", "Unlimited projects", "30-day retention", "Email + Slack alerts", "Unlimited members", "Source maps", "API access"],
              cta: "Get Pro",
              highlight: true,
            },
            {
              name: "Team",
              price: "$19",
              period: "/mo",
              features: ["1M events/month", "Unlimited projects", "90-day retention", "All channels + PagerDuty", "SSO / SAML", "Priority support"],
              cta: "Get Team",
              highlight: false,
            },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`rounded-xl p-6 border flex flex-col ${
                plan.highlight
                  ? "bg-[#f53d59]/10 border-[#f53d59]/50"
                  : "bg-[#161b22] border-[#30363d]"
              }`}
            >
              {plan.highlight && (
                <span className="text-xs bg-[#f53d59] text-white px-2 py-0.5 rounded-full font-semibold mb-3 self-start">
                  Most Popular
                </span>
              )}
              <h3 className="text-lg font-bold text-[#e6edf3]">{plan.name}</h3>
              <div className="flex items-baseline gap-0.5 mt-1 mb-4">
                <span className="text-3xl font-extrabold text-[#e6edf3]">{plan.price}</span>
                <span className="text-sm text-[#8b949e]">{plan.period}</span>
              </div>
              <ul className="space-y-2 flex-1 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-[#8b949e]">
                    <CheckCircle size={14} className="text-[#f53d59] flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/login"
                className={`text-center text-sm font-medium py-2.5 rounded-md transition-colors ${
                  plan.highlight
                    ? "bg-[#f53d59] hover:bg-[#e0304d] text-white"
                    : "border border-[#30363d] text-[#8b949e] hover:text-[#e6edf3] hover:border-[#484f58]"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Competitor table */}
      <section className="max-w-4xl mx-auto px-6 mb-16">
        <h2 className="text-center text-2xl font-bold text-[#e6edf3] mb-8">
          How we compare
        </h2>
        <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#30363d] bg-[#1c2128]">
                <th className="px-5 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide">Tool</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide">Free Tier</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide">Paid Plan</th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide">Retention</th>
              </tr>
            </thead>
            <tbody>
              {competitors.map((row, idx) => (
                <tr
                  key={row.name}
                  className={`border-b border-[#30363d] last:border-0 ${
                    idx === competitors.length - 1 ? "bg-[#f53d59]/5" : ""
                  }`}
                >
                  <td className={`px-5 py-3 font-semibold text-sm ${idx === competitors.length - 1 ? "text-[#f53d59]" : "text-[#e6edf3]"}`}>
                    {row.name}
                  </td>
                  <td className="px-5 py-3 text-sm text-[#8b949e]">{row.free}</td>
                  <td className={`px-5 py-3 text-sm font-medium ${row.paid.includes("✅") ? "text-[#f53d59]" : "text-[#8b949e]"}`}>
                    {row.paid}
                  </td>
                  <td className={`px-5 py-3 text-sm ${row.retention.includes("✅") ? "text-[#f53d59] font-medium" : "text-[#8b949e]"}`}>
                    {row.retention}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-2xl mx-auto px-6 mb-16 text-center">
        <div className="bg-gradient-to-br from-[#f53d59]/20 to-[#1c2128] border border-[#f53d59]/30 rounded-2xl p-10">
          <h2 className="text-3xl font-extrabold text-[#e6edf3] mb-3">
            Start catching errors today
          </h2>
          <p className="text-[#8b949e] mb-6">
            Free forever. No credit card required. 2-minute setup.
          </p>
          <Link
            href="/login"
            className="inline-block bg-[#f53d59] hover:bg-[#e0304d] text-white font-semibold px-8 py-3 rounded-md transition-colors"
          >
            Get started free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#30363d] py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#e6edf3]">
            <span className="w-6 h-6 rounded-full bg-[#f53d59] flex items-center justify-center text-xs">⚡</span>
            ErrorKit
          </div>
          <p className="text-xs text-[#6e7681]">© 2026 ErrorKit · ThreeStack · All rights reserved</p>
          <div className="flex gap-4 text-xs text-[#8b949e]">
            <a href="#" className="hover:text-[#e6edf3]">Privacy</a>
            <a href="#" className="hover:text-[#e6edf3]">Terms</a>
            <a href="#" className="hover:text-[#e6edf3]">Docs</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
