"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("demo@errorkit.io");
  const [password, setPassword] = useState("demo");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: "/issues",
      });
      if (result?.error) {
        setError("Invalid credentials");
      } else if (result?.url) {
        window.location.href = result.url;
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-full bg-[#f53d59] flex items-center justify-center text-2xl mx-auto mb-3">
            ⚡
          </div>
          <h1 className="text-xl font-bold text-[#e6edf3]">Sign in to ErrorKit</h1>
          <p className="text-sm text-[#8b949e] mt-1">Error tracking for indie developers</p>
        </div>

        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6">
          {error && (
            <div className="mb-4 text-sm text-[#f53d59] bg-[#f53d59]/10 border border-[#f53d59]/30 rounded-md px-3 py-2">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#8b949e] mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-md px-3 py-2.5 text-sm text-[#e6edf3] placeholder-[#6e7681] focus:outline-none focus:border-[#f53d59] transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#8b949e] mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-[#0d1117] border border-[#30363d] rounded-md px-3 py-2.5 text-sm text-[#e6edf3] placeholder-[#6e7681] focus:outline-none focus:border-[#f53d59] transition-colors"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#f53d59] hover:bg-[#e0304d] disabled:opacity-50 text-white font-semibold py-2.5 rounded-md transition-colors text-sm"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-4 text-center text-xs text-[#6e7681]">
            Demo credentials pre-filled. Any email + password works.
          </div>
        </div>

        <p className="text-center text-xs text-[#6e7681] mt-5">
          No account?{" "}
          <Link href="/" className="text-[#f53d59] hover:underline">
            Learn more about ErrorKit
          </Link>
        </p>
      </div>
    </div>
  );
}
