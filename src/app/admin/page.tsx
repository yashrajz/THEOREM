import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const CARDS = [
  ["DSA problems", "problems", "problems"],
  ["Missing links", "problems", "problems", "has_missing_link", true],
  ["Lessons", "content", "tutorials"],
  ["Questions", "questions", "interview_questions"],
  ["Materials", "resources", "resources"],
  ["Roadmaps", "roadmaps", "roadmaps"],
  ["Pending experiences", "experiences", "interview_experiences", "status", "pending"],
] as const;

export default async function AdminOverview() {
  const sb = await createServerSupabaseClient();
  const counts = await Promise.all(
    CARDS.map(async ([, , table, column, value]) => {
      if (!sb) return null;
      let query = sb.from(table).select("id", { count: "exact", head: true });
      if (column) query = query.eq(column, value);
      const { count, error } = await query;
      return error ? null : count;
    })
  );
  return (
    <div className="space-y-6 text-black dark:text-white">
      <h1 className="text-[30px] font-semibold">Overview</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {CARDS.map(([label, href], i) => (
          <Link key={label} href={`/admin/${href}`} className="rounded-2xl border border-black/10 p-5 hover:border-black dark:border-white/10 dark:hover:border-white">
            <div className="text-[12px] text-neutral-500">{label}</div>
            <div className="mt-1 text-[30px] font-semibold tabular-nums">{counts[i] ?? "–"}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
