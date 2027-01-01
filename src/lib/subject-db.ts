import { CORE_SUBJECTS } from "@/lib/catalog-data";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSafeExternalUrl } from "@/lib/utils";

/** Adds topics, questions and materials created in the admin panel to a bundled subject. */
export async function withAdminContent(base: (typeof CORE_SUBJECTS)[number]) {
  const none = { subject: base, resources: [] as { id: string; title: string; description: string | null; storage_path: string }[] };
  const sb = await createServerSupabaseClient();
  if (!sb) return none;
  const { data: row } = await sb.from("subjects").select("id").eq("slug", base.slug).maybeSingle();
  if (!row) return none;
  const [t, q, r] = await Promise.all([
    sb.from("topics").select("slug, title, summary").eq("subject_id", row.id).order("display_order"),
    sb.from("interview_questions").select("*").eq("subject_id", row.id).eq("is_published", true).order("created_at"),
    sb.from("resources").select("id, title, description, storage_path").eq("subject_id", row.id).eq("is_published", true),
  ]);
  const topics = (t.data ?? [])
    .filter((x) => !base.topics.some((b) => b.slug === x.slug))
    .map((x) => ({ slug: x.slug, title: x.title, summary: x.summary ?? "", readTime: "Lesson" }));
  const questions = (q.data ?? []).map((x) => ({
    id: x.id,
    question: x.question,
    shortAnswer: x.short_answer,
    detailedExplanation: x.detailed_explanation ?? "",
    example: x.example ?? undefined,
    importantPoints: (x.important_points ?? []) as string[],
    difficulty: x.difficulty ?? 3,
  }));
  return {
    subject: { ...base, topics: [...base.topics, ...topics], interviewQuestions: [...base.interviewQuestions, ...questions] },
    resources: (r.data ?? []).filter((x) => x.storage_path && isSafeExternalUrl(x.storage_path)),
  };
}
