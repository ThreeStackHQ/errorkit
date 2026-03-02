import { Construction } from "lucide-react";

export default function StubPage({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <Construction size={40} className="text-[#30363d] mb-4" />
      <h2 className="text-lg font-semibold text-[#e6edf3] mb-2">{title}</h2>
      <p className="text-sm text-[#8b949e]">Coming soon — backend in progress.</p>
    </div>
  );
}
