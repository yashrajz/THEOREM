import { getAllProblems, getPhases } from "@/lib/dsa-data";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { DSAProblem } from "@/lib/types";

/** Published problems from Supabase; the bundled JSON is the fallback. */
export async function getProblems(): Promise<DSAProblem[]> {
  const seed = getAllProblems();
  const sb = await createServerSupabaseClient();
  if (!sb) return seed;

  const data = [];
  for (let from = 0; ; from += 1000) {
    const page = await sb
      .from("problems")
      .select("id, sr_no, sub_sr_no, slug, title, external_url, platform, difficulty, phases(name, display_order), categories(name), subcategories(name)")
      .eq("is_published", true)
      .order("sr_no")
      .order("id")
      .range(from, from + 999);
    if (page.error) {
      console.error("Failed to load problems:", page.error.message);
      if (process.env.NODE_ENV === "production") throw new Error("Could not load problems");
      return seed;
    }
    data.push(...page.data);
    if (page.data.length < 1000) break;
  }
  if (!data.length) return seed;

  const bySlug = new Map(seed.map((p) => [p.slug, p]));
  const phases = getPhases();
  const one = <T,>(v: T | T[] | null): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

  return data.map((row) => {
    const base = bySlug.get(row.slug);
    const phase = one(row.phases);
    const order = phase?.display_order ?? base?.phase_order ?? 0;
    return {
      id: row.id,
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
      source_status: null,
      source_notes: null,
      source_revisit: null,
    };
  });
}
