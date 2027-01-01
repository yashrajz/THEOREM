"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { AlertCircle, ArrowRight } from "lucide-react";
import { TheoremLogo } from "@/components/brand/theorem-logo";
import { useTheme } from "@/components/providers/theme-provider";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function SignupPage() {
  const { theme } = useTheme();
  const configured = isSupabaseConfigured();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configured) {
      toast.error("Supabase environment variables are not configured yet. Check .env.example.");
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Account created! Check your email to confirm.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[76vh] max-w-[440px] flex-col justify-center px-5 py-16">
      <div className="mb-8">
        <TheoremLogo inverted={theme === "dark"} />
        <h1 className="mt-6 text-[30px] font-semibold tracking-[-0.03em] text-black dark:text-white">
          Create your account
        </h1>
        <p className="mt-2 text-[14px] text-neutral-500 dark:text-neutral-400">
          Every account gets an isolated workspace for DSA progress, notes, and revision streaks.
        </p>
      </div>

      {!configured && (
        <div className="mb-6 rounded-2xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0e0e0e] p-4 text-[12.5px] text-neutral-700 dark:text-neutral-300 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-black dark:text-white" />
          <div>
            <p className="font-semibold text-black dark:text-white">Supabase credentials required</p>
            <p className="mt-1 text-neutral-500 dark:text-neutral-400">
              Configure <span className="font-mono text-black dark:text-white">.env.local</span> using{" "}
              <span className="font-mono text-black dark:text-white">.env.example</span> and run{" "}
              <span className="font-mono text-black dark:text-white">supabase/migrations/001_initial_schema.sql</span>.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSignup} className="space-y-4">
        <div>
          <label className="block text-[12.5px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
            Full name
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0e0e0e] px-4 py-2.5 text-[14px] text-black dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-black dark:focus:border-white focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[12.5px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
            Email address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@university.edu"
            className="w-full rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0e0e0e] px-4 py-2.5 text-[14px] text-black dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-black dark:focus:border-white focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[12.5px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
            Password
          </label>
          <input
            type="password"
            minLength={6}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className="w-full rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0e0e0e] px-4 py-2.5 text-[14px] text-black dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-black dark:focus:border-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-black dark:bg-white py-3 text-[13.5px] font-medium text-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Creating account..." : "Create Account"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      <p className="mt-6 text-center text-[13px] text-neutral-500 dark:text-neutral-400">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-black dark:text-white hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
