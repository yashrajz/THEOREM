import Link from "next/link";
import { ExperienceForm } from "@/components/experience-form";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function ExperiencesPage({ searchParams }: { searchParams: Promise<{ company?: string }> }) {
  const company = (await searchParams).company?.toString().trim() ?? "";
  const sb = await createServerSupabaseClient();
  let query = sb?.from("interview_experiences")
    .select("id, company_name, job_role, round_details, questions_asked, preparation_advice")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(100);
  if (company) query = query?.ilike("company_name", `%${company}%`);
  const { data, error } = query ? await query : { data: null, error: null };

  return (
    <div className="mx-auto max-w-[900px] space-y-4 px-5 py-12 text-black dark:text-white">
      <Link href="/interview-preparation" className="text-[13px] text-neutral-500 hover:underline">← Interview preparation</Link>
      <h1 className="text-[32px] font-semibold">Interview experiences</h1>
      <form className="flex gap-2">
        <input name="company" aria-label="Company" defaultValue={company} placeholder="Filter by company" className="w-full rounded-xl border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0e0e0e] px-4 py-2.5 text-[14px] text-black dark:text-white" />
        <button className="rounded-full bg-black dark:bg-white px-5 py-2 text-[13px] font-medium text-white dark:text-black disabled:opacity-50 cursor-pointer">Filter</button>
      </form>
      {error && <p>Could not load experiences.</p>}
      {!error && !data?.length && <p className="text-neutral-500">No approved experiences yet.</p>}
      {data?.map((e) => (
        <article key={e.id} className="rounded-2xl border border-black/[0.08] dark:border-white/10 p-5 space-y-2 whitespace-pre-wrap text-[14px]">
          <h2 className="text-[17px] font-semibold">{e.company_name}: {e.job_role}</h2>
          <p><b>Rounds:</b> {e.round_details}</p>
          <p><b>Questions:</b> {e.questions_asked}</p>
          {e.preparation_advice && <p><b>Advice:</b> {e.preparation_advice}</p>}
        </article>
      ))}
      <ExperienceForm />
    </div>
  );
}
