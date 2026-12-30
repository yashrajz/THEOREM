import { getAllProblems, getPhases } from "@/lib/dsa-data";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { DSAProblem } from "@/lib/types";

/** Published problems from Supabase; the bundled JSON is the fallback. */
export async function getProblems(): Promise<DSAProblem[]> {
  const seed = getAllProblems();
  const sb = await createServerSupabaseClient();
  if (!sb) return seed;

  // Supabase returns at most 1000 rows per request by default; paginate beyond that.
  const { data, error } = await sb
    .from("problems")
    .select("sr_no, sub_sr_no, slug, title, external_url, platform, difficulty, source_status, source_notes, source_revisit, phases(name, display_order), categories(name), subcategories(name)")
    .eq("is_published", true)
    .order("sr_no");
  if (error || !data?.length) {
    if (error) console.error("Failed to load problems:", error.message);
    return seed;
  }

  const bySlug = new Map(seed.map((p) => [p.slug, p]));
  const phases = getPhases();
  const one = <T,>(v: T | T[] | null): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

  return data.map((row) => {
    const base = bySlug.get(row.slug);
    const phase = one(row.phases);
    const order = phase?.display_order ?? base?.phase_order ?? 0;
    return {
      sr_no: row.sr_no,
      sub_sr_no: row.sub_sr_no,
      excel_row: base?.excel_row ?? 0,
      phase: phase?.name ?? base?.phase ?? phases[order - 1]?.name ?? "Unassigned",
      phase_order: order,
      topic: one(row.categories)?.name ?? base?.topic ?? "General",
      subtopic: one(row.subcategories)?.name ?? base?.subtopic ?? "General",
      name: row.title,
      slug: row.slug,
      url: row.external_url,
      platform: row.platform,
      difficulty: row.difficulty as DSAProblem["difficulty"],
      source_status: row.source_status,
      source_notes: row.source_notes,
      source_revisit: row.source_revisit,
    };
  });
}
