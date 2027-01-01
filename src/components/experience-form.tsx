"use client";

import Link from "next/link";
import React, { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/components/providers/auth-provider";
import { createClient } from "@/lib/supabase/client";

const text = (max: number) => z.string().trim().min(2).max(max);
const schema = z.object({
  company_name: text(100),
  job_role: text(100),
  round_details: text(3000),
  questions_asked: text(3000),
  preparation_advice: z.string().trim().max(3000),
});
const LABELS = {
  company_name: "Company",
  job_role: "Role",
  round_details: "Rounds",
  questions_asked: "Questions asked",
  preparation_advice: "Preparation advice (optional)",
};

export function ExperienceForm() {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  if (!user) return <p><Link href="/login" className="underline">Sign in</Link> to share your experience.</p>;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) return void toast.error("Fill in each required field with at least 2 characters.");
    const sb = createClient();
    if (!sb) return;
    setBusy(true);
    const { error } = await sb.from("interview_experiences").insert({ ...parsed.data, user_id: user.id, status: "pending" });
    setBusy(false);
    if (error) return void toast.error(error.message);
    form.reset();
    toast.success("Submitted. It appears after an admin approves it.");
  };

  return (
    <form onSubmit={submit} className="space-y-3 pt-6">
      <h2 className="text-[20px] font-semibold">Share yours</h2>
      {Object.entries(LABELS).map(([name, label]) => (
        <label key={name} className="block text-[13px]">
          {label}
          <textarea name={name} rows={name === "company_name" || name === "job_role" ? 1 : 3} maxLength={name === "company_name" || name === "job_role" ? 100 : 3000} required={name !== "preparation_advice"} className="w-full rounded-xl border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0e0e0e] px-4 py-2.5 text-[14px] text-black dark:text-white" />
        </label>
      ))}
      <button disabled={busy} className="rounded-full bg-black dark:bg-white px-5 py-2 text-[13px] font-medium text-white dark:text-black disabled:opacity-50 cursor-pointer">Submit</button>
    </form>
  );
}
