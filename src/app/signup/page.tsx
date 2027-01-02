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

  const [sent, setSent] = useState(false);

  const resend = async () => {
    const { error } = await createClient()!.auth.resend({ type: "signup", email, options: { emailRedirectTo: `${window.location.origin}/auth/callback` } });
    if (error) toast.error(error.message);
    else toast.success("Confirmation email sent again.");
  };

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
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="mx-auto min-h-[60vh] max-w-[440px] px-5 py-24 space-y-4">
        <h1 className="text-2xl font-semibold">Check your email</h1>
        <p>Open the confirmation link sent to {email}.</p>
        <button type="button" className="underline cursor-pointer" onClick={resend}>Resend email</button>
      </div>
    );
  }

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
          <label htmlFor="text" className="block text-[12.5px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
            Full name
          </label>
          <input
            type="text"
            id="text"
            autoComplete="name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0e0e0e] px-4 py-2.5 text-[14px] text-black dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-black dark:focus:border-white"
          />
        </div>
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
          <input
            type="password"
            id="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            className="w-full rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0e0e0e] px-4 py-2.5 text-[14px] text-black dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-black dark:focus:border-white"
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
