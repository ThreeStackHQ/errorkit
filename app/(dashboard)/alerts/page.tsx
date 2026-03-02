"use client";

import { useState } from "react";
import { Plus, Bell, Pencil, Trash2, X, ChevronDown } from "lucide-react";

interface AlertRule {
  id: string;
  name: string;
  condition: string;
  actions: string[];
  project: string;
  status: "active" | "paused";
  lastTriggered: string;
}

const MOCK_ALERTS: AlertRule[] = [
  {
    id: "1",
    name: "High Error Rate",
    condition: "errors > 100 in 1 hour",
    actions: ["Email", "Slack"],
    status: "active",
    lastTriggered: "2h ago",
    project: "frontend-app",
  },
  {
    id: "2",
    name: "New Issue Detected",
    condition: "new issue first seen",
    actions: ["Email"],
    status: "active",
    lastTriggered: "Never",
    project: "api-service",
  },
  {
    id: "3",
    name: "Error Spike Alert",
    condition: "errors 300% above baseline",
    actions: ["Slack", "PagerDuty"],
    status: "paused",
    lastTriggered: "3d ago",
    project: "my-project",
  },
  {
    id: "4",
    name: "Zero Events Warning",
    condition: "events < 1 in 30 minutes",
    actions: ["Email"],
    status: "active",
    lastTriggered: "1w ago",
    project: "api-service",
  },
  {
    id: "5",
    name: "Affected Users Threshold",
    condition: "unique users > 50 in 1 hour",
    actions: ["Slack"],
    status: "active",
    lastTriggered: "5d ago",
    project: "frontend-app",
  },
];

const actionColors: Record<string, string> = {
  Email: "bg-blue-900/30 text-blue-400 border border-blue-900/50",
  Slack: "bg-purple-900/30 text-purple-400 border border-purple-900/50",
  PagerDuty: "bg-orange-900/30 text-orange-400 border border-orange-900/50",
};

interface CreateForm {
  name: string;
  trigger: string;
  threshold: string;
  timeWindow: string;
  emailEnabled: boolean;
  emailAddress: string;
  slackEnabled: boolean;
  slackWebhook: string;
  envProduction: boolean;
  envStaging: boolean;
  envDev: boolean;
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertRule[]>(MOCK_ALERTS);
  const [showCreatePanel, setShowCreatePanel] = useState(false);
  const [form, setForm] = useState<CreateForm>({
    name: "",
    trigger: "error_rate",
    threshold: "100",
    timeWindow: "1h",
    emailEnabled: true,
    emailAddress: "",
    slackEnabled: false,
    slackWebhook: "",
    envProduction: true,
    envStaging: false,
    envDev: false,
  });

  const toggleStatus = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: a.status === "active" ? "paused" : "active" }
          : a
      )
    );
  };

  const deleteAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const actions = [
      form.emailEnabled ? "Email" : null,
      form.slackEnabled ? "Slack" : null,
    ].filter(Boolean) as string[];

    const newAlert: AlertRule = {
      id: String(Date.now()),
      name: form.name || "New Alert",
      condition: `${form.trigger === "error_rate" ? `errors > ${form.threshold}` : form.trigger === "new_issue" ? "new issue first seen" : `events > ${form.threshold}`} in ${form.timeWindow}`,
      actions,
      project: "my-project",
      status: "active",
      lastTriggered: "Never",
    };
    setAlerts((prev) => [newAlert, ...prev]);
    setShowCreatePanel(false);
    setForm({
      name: "",
      trigger: "error_rate",
      threshold: "100",
      timeWindow: "1h",
      emailEnabled: true,
      emailAddress: "",
      slackEnabled: false,
      slackWebhook: "",
      envProduction: true,
      envStaging: false,
      envDev: false,
    });
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-[#e6edf3]">Alert Rules</h1>
          <p className="text-sm text-[#8b949e] mt-1">
            Get notified when things go wrong
          </p>
        </div>
        <button
          onClick={() => setShowCreatePanel(true)}
          className="flex items-center gap-2 bg-[#f53d59] hover:bg-[#e0304d] text-white text-sm font-medium px-4 py-2 rounded-md transition-colors"
        >
          <Plus size={16} />
          Create Alert
        </button>
      </div>

      {/* Table */}
      <div className="bg-[#161b22] border border-[#30363d] rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#30363d]">
              <th className="px-5 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide">
                Rule
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide">
                Notifications
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide w-32">
                Project
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide w-28">
                Last Triggered
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-[#8b949e] uppercase tracking-wide w-20">
                Status
              </th>
              <th className="px-5 py-3 w-20" />
            </tr>
          </thead>
          <tbody>
            {alerts.map((alert) => (
              <tr
                key={alert.id}
                className="border-b border-[#30363d] last:border-0 hover:bg-[#1c2128] transition-colors"
              >
                <td className="px-5 py-4">
                  <div className="flex items-start gap-2">
                    <Bell size={14} className="text-[#f53d59] mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-[#e6edf3]">{alert.name}</p>
                      <p className="text-xs text-[#8b949e] mt-0.5">{alert.condition}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1">
                    {alert.actions.map((action) => (
                      <span
                        key={action}
                        className={`text-xs px-1.5 py-0.5 rounded font-medium ${actionColors[action] ?? "bg-gray-800 text-gray-400"}`}
                      >
                        {action}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className="text-sm text-[#8b949e] font-mono text-xs">{alert.project}</span>
                </td>
                <td className="px-5 py-4 text-sm text-[#8b949e] whitespace-nowrap">
                  {alert.lastTriggered}
                </td>
                <td className="px-5 py-4">
                  <button
                    onClick={() => toggleStatus(alert.id)}
                    className="flex items-center gap-1.5 text-xs"
                    title={`Click to ${alert.status === "active" ? "pause" : "activate"}`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        alert.status === "active" ? "bg-green-400" : "bg-[#6e7681]"
                      }`}
                    />
                    <span className={alert.status === "active" ? "text-green-400" : "text-[#6e7681]"}>
                      {alert.status === "active" ? "Active" : "Paused"}
                    </span>
                  </button>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <button className="text-[#8b949e] hover:text-[#e6edf3] transition-colors">
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => deleteAlert(alert.id)}
                      className="text-[#8b949e] hover:text-[#f53d59] transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {alerts.length === 0 && (
          <div className="py-16 text-center">
            <Bell size={32} className="text-[#30363d] mx-auto mb-3" />
            <p className="text-[#e6edf3] font-medium">No alert rules yet</p>
            <p className="text-sm text-[#8b949e] mt-1">Create your first alert to get notified</p>
          </div>
        )}
      </div>

      {/* Create slide-over */}
      {showCreatePanel && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowCreatePanel(false)}
          />
          <div className="absolute inset-y-0 right-0 w-96 bg-[#161b22] border-l border-[#30363d] flex flex-col shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#30363d]">
              <h2 className="font-semibold text-[#e6edf3]">Create Alert Rule</h2>
              <button
                onClick={() => setShowCreatePanel(false)}
                className="text-[#8b949e] hover:text-[#e6edf3] transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreate} className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Name */}
              <div>
                <label className="block text-xs font-medium text-[#8b949e] uppercase tracking-wide mb-1.5">
                  Rule Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. High Error Rate"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded-md px-3 py-2 text-sm text-[#e6edf3] placeholder-[#6e7681] focus:outline-none focus:border-[#f53d59]"
                />
              </div>

              {/* Trigger */}
              <div>
                <label className="block text-xs font-medium text-[#8b949e] uppercase tracking-wide mb-1.5">
                  When
                </label>
                <div className="relative">
                  <select
                    value={form.trigger}
                    onChange={(e) => setForm({ ...form, trigger: e.target.value })}
                    className="w-full bg-[#0d1117] border border-[#30363d] rounded-md pl-3 pr-8 py-2 text-sm text-[#e6edf3] appearance-none cursor-pointer focus:outline-none focus:border-[#f53d59]"
                  >
                    <option value="error_rate">Error rate exceeds threshold</option>
                    <option value="new_issue">New issue is first seen</option>
                    <option value="event_count">Event count exceeds threshold</option>
                    <option value="user_count">Affected users exceeds threshold</option>
                  </select>
                  <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6e7681] pointer-events-none" />
                </div>
              </div>

              {/* Threshold + Window (hide for new_issue) */}
              {form.trigger !== "new_issue" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#8b949e] uppercase tracking-wide mb-1.5">
                      Threshold
                    </label>
                    <input
                      type="number"
                      value={form.threshold}
                      onChange={(e) => setForm({ ...form, threshold: e.target.value })}
                      className="w-full bg-[#0d1117] border border-[#30363d] rounded-md px-3 py-2 text-sm text-[#e6edf3] focus:outline-none focus:border-[#f53d59]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#8b949e] uppercase tracking-wide mb-1.5">
                      Time Window
                    </label>
                    <div className="relative">
                      <select
                        value={form.timeWindow}
                        onChange={(e) => setForm({ ...form, timeWindow: e.target.value })}
                        className="w-full bg-[#0d1117] border border-[#30363d] rounded-md pl-3 pr-8 py-2 text-sm text-[#e6edf3] appearance-none cursor-pointer focus:outline-none focus:border-[#f53d59]"
                      >
                        <option value="5m">5 minutes</option>
                        <option value="1h">1 hour</option>
                        <option value="24h">24 hours</option>
                      </select>
                      <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6e7681] pointer-events-none" />
                    </div>
                  </div>
                </div>
              )}

              {/* Notifications */}
              <div>
                <label className="block text-xs font-medium text-[#8b949e] uppercase tracking-wide mb-2">
                  Notifications
                </label>
                <div className="space-y-3">
                  {/* Email */}
                  <div className="bg-[#0d1117] border border-[#30363d] rounded-md p-3">
                    <label className="flex items-center gap-2 cursor-pointer mb-2">
                      <input
                        type="checkbox"
                        checked={form.emailEnabled}
                        onChange={(e) => setForm({ ...form, emailEnabled: e.target.checked })}
                        className="accent-[#f53d59]"
                      />
                      <span className="text-sm text-[#e6edf3]">Email</span>
                    </label>
                    {form.emailEnabled && (
                      <input
                        type="email"
                        placeholder="your@email.com"
                        value={form.emailAddress}
                        onChange={(e) => setForm({ ...form, emailAddress: e.target.value })}
                        className="w-full bg-[#161b22] border border-[#30363d] rounded px-2.5 py-1.5 text-xs text-[#e6edf3] placeholder-[#6e7681] focus:outline-none focus:border-[#f53d59]"
                      />
                    )}
                  </div>

                  {/* Slack */}
                  <div className="bg-[#0d1117] border border-[#30363d] rounded-md p-3">
                    <label className="flex items-center gap-2 cursor-pointer mb-2">
                      <input
                        type="checkbox"
                        checked={form.slackEnabled}
                        onChange={(e) => setForm({ ...form, slackEnabled: e.target.checked })}
                        className="accent-[#f53d59]"
                      />
                      <span className="text-sm text-[#e6edf3]">Slack</span>
                    </label>
                    {form.slackEnabled && (
                      <input
                        type="url"
                        placeholder="https://hooks.slack.com/..."
                        value={form.slackWebhook}
                        onChange={(e) => setForm({ ...form, slackWebhook: e.target.value })}
                        className="w-full bg-[#161b22] border border-[#30363d] rounded px-2.5 py-1.5 text-xs text-[#e6edf3] placeholder-[#6e7681] focus:outline-none focus:border-[#f53d59]"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Environments */}
              <div>
                <label className="block text-xs font-medium text-[#8b949e] uppercase tracking-wide mb-2">
                  Environments
                </label>
                <div className="flex flex-wrap gap-3">
                  {[
                    { key: "envProduction" as const, label: "Production" },
                    { key: "envStaging" as const, label: "Staging" },
                    { key: "envDev" as const, label: "Dev" },
                  ].map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-1.5 cursor-pointer text-sm text-[#8b949e]">
                      <input
                        type="checkbox"
                        checked={form[key]}
                        onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                        className="accent-[#f53d59]"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
            </form>

            {/* Footer */}
            <div className="flex items-center gap-3 px-5 py-4 border-t border-[#30363d]">
              <button
                type="button"
                onClick={() => setShowCreatePanel(false)}
                className="flex-1 text-sm text-[#8b949e] border border-[#30363d] rounded-md py-2 hover:text-[#e6edf3] hover:border-[#484f58] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                className="flex-1 text-sm bg-[#f53d59] hover:bg-[#e0304d] text-white font-medium rounded-md py-2 transition-colors"
              >
                Save Rule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
