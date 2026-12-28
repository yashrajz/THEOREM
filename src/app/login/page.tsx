"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertCircle, ArrowRight } from "lucide-react";
import { TheoremLogo } from "@/components/brand/theorem-logo";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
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
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Signed in successfully");
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[76vh] max-w-[440px] flex-col justify-center px-5 py-16">
      <div className="mb-8">
        <TheoremLogo />
        <h1 className="mt-6 text-[30px] font-semibold tracking-[-0.03em] text-black">
          Welcome back
        </h1>
        <p className="mt-2 text-[14px] text-neutral-500">
          Sign in to sync your solved problems, private notes, bookmarks, and goals.
        </p>
      </div>

      {!configured && (
        <div className="mb-6 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-[12.5px] text-neutral-700 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-black" />
          <div>
            <p className="font-semibold text-black">Supabase credentials required</p>
            <p className="mt-1 text-neutral-500">
              Add <span className="font-mono text-black">NEXT_PUBLIC_SUPABASE_URL</span> and{" "}
              <span className="font-mono text-black">NEXT_PUBLIC_SUPABASE_ANON_KEY</span> in{" "}
              <span className="font-mono text-black">.env.local</span> to enable live authentication.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-[12.5px] font-medium text-neutral-700 mb-1.5">
            Email address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@university.edu"
            className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-[14px] text-black placeholder:text-neutral-400 focus:border-black focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[12.5px] font-medium text-neutral-700 mb-1.5">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-[14px] text-black placeholder:text-neutral-400 focus:border-black focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-black py-3 text-[13.5px] font-medium text-white hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Signing in..." : "Sign in"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      <p className="mt-6 text-center text-[13px] text-neutral-500">
        New to THEOREM?{" "}
        <Link href="/signup" className="font-medium text-black hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
