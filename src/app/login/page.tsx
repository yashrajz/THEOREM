"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertCircle, ArrowRight } from "lucide-react";
import { TheoremLogo } from "@/components/brand/theorem-logo";
import { useTheme } from "@/components/providers/theme-provider";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configured) {
      toast.error("Supabase environment variables are not configured yet. Check .env.example.");
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        toast.error(error.message);
        return;
      }
      let redirectTo = "/dashboard";
      if (data.user) {
        const { data: roleRows } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", data.user.id);
        if (roleRows?.some((r) => r.role === "admin")) {
          redirectTo = "/admin";
        }
      }
      toast.success("Signed in successfully");
      const next = new URLSearchParams(window.location.search).get("next");
      // Same-origin paths only.
      if (next && /^\/(?![\/\\])[\w\-\/]*$/.test(next)) redirectTo = next;
      router.push(redirectTo);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[76vh] max-w-[440px] flex-col justify-center px-5 py-16">
      <div className="mb-8">
        <TheoremLogo inverted={theme === "dark"} />
        <h1 className="mt-6 text-[30px] font-semibold tracking-[-0.03em] text-black dark:text-white">
          Welcome back
        </h1>
        <p className="mt-2 text-[14px] text-neutral-500 dark:text-neutral-400">
          Sign in to sync your solved problems, private notes, bookmarks, and goals.
        </p>
      </div>

      {!configured && (
        <div className="mb-6 rounded-2xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0e0e0e] p-4 text-[12.5px] text-neutral-700 dark:text-neutral-300 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-black dark:text-white" />
          <div>
            <p className="font-semibold text-black dark:text-white">Supabase credentials required</p>
            <p className="mt-1 text-neutral-500 dark:text-neutral-400">
              Add <span className="font-mono text-black dark:text-white">NEXT_PUBLIC_SUPABASE_URL</span> and{" "}
              <span className="font-mono text-black dark:text-white">NEXT_PUBLIC_SUPABASE_ANON_KEY</span> in{" "}
              <span className="font-mono text-black dark:text-white">.env.local</span> to enable live authentication.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-[12.5px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
            Email address
          </label>
          <input
            type="email"
            id="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@university.edu"
            className="w-full rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0e0e0e] px-4 py-2.5 text-[14px] text-black dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-black dark:focus:border-white"
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-[12.5px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
            Password
          </label>
          <Link href="/forgot-password" className="float-right -mt-6 text-[12.5px] text-neutral-500 hover:underline">
            Forgot password?
          </Link>
          <input
            type="password"
            id="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0e0e0e] px-4 py-2.5 text-[14px] text-black dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-black dark:focus:border-white"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-black dark:bg-white py-3 text-[13.5px] font-medium text-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Signing in..." : "Sign in"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      <p className="mt-6 text-center text-[13px] text-neutral-500 dark:text-neutral-400">
        New to THEOREM?{" "}
        <Link href="/signup" className="font-medium text-black dark:text-white hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
