"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

type Row = { id: string; company_name: string; job_role: string; round_details: string; questions_asked: string; preparation_advice: string | null };

export default function ModerateExperiencesPage() {
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    createClient()
      ?.from("interview_experiences")
      .select("id, company_name, job_role, round_details, questions_asked, preparation_advice")
      .eq("status", "pending")
      .order("created_at")
      .then(({ data, error }) => {
        if (error) toast.error(error.message);
        else setRows(data);
      });
  }, []);

  const review = async (id: string, status: "approved" | "rejected") => {
    const sb = createClient();
    if (!sb) return;
    const { error } = await sb.from("interview_experiences").update({ status }).eq("id", id);
    if (error) return void toast.error(error.message);
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="mx-auto max-w-[900px] space-y-4 px-5 py-12 text-black dark:text-white">
      <h1 className="text-[32px] font-semibold">Pending experiences</h1>
      {!rows.length && <p className="text-neutral-500">Nothing to review.</p>}
      {rows.map((r) => (
        <article key={r.id} className="rounded-2xl border border-black/[0.08] dark:border-white/10 p-5 space-y-2 whitespace-pre-wrap text-[14px]">
          <h2 className="font-semibold">{r.company_name}: {r.job_role}</h2>
          <p>{r.round_details}</p>
          <p>{r.questions_asked}</p>
          <p>{r.preparation_advice}</p>
          <button type="button" className="rounded-full bg-black dark:bg-white px-5 py-2 text-[13px] font-medium text-white dark:text-black disabled:opacity-50 cursor-pointer mr-2" onClick={() => review(r.id, "approved")}>Approve</button>
          <button type="button" className="underline" onClick={() => review(r.id, "rejected")}>Reject</button>
        </article>
      ))}
    </div>
  );
}
