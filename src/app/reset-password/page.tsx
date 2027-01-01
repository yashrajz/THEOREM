"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      toast.error("Supabase is not configured.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: value });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Password updated");
    router.push("/dashboard");
  };

  return (
    <div className="mx-auto flex min-h-[76vh] max-w-[440px] flex-col justify-center px-5 py-16">
      <h1 className="mb-6 text-[30px] font-semibold tracking-[-0.03em] text-black dark:text-white">Choose a new password</h1>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-[12.5px] font-medium text-neutral-700 dark:text-neutral-300">
          New password
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0e0e0e] px-4 py-2.5 text-[14px] text-black dark:text-white focus:border-black dark:focus:border-white focus:outline-none"
          />
        </label>
        <button type="submit" disabled={loading} className="w-full rounded-full bg-black dark:bg-white py-3 text-[13.5px] font-medium text-white dark:text-black disabled:opacity-50 cursor-pointer">
          Update password
        </button>
      </form>
    </div>
  );
}
