import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { CORE_SUBJECTS } from "@/lib/catalog-data";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ subject: string; topic: string }>;
}) {
  const { subject: subjectSlug, topic: topicSlug } = await params;
  const subject = CORE_SUBJECTS.find((s) => s.slug === subjectSlug);
  if (!subject) notFound();
  const supabase = await createServerSupabaseClient();
  let topic: { slug: string; title: string } | null | undefined = subject.topics.find((t) => t.slug === topicSlug);
  if (!topic && supabase) {
    ({ data: topic } = await supabase.from("topics").select("slug, title, subjects!inner(slug)").eq("slug", topicSlug).eq("subjects.slug", subject.slug).maybeSingle());
  }
  if (!topic) notFound();

  const { data } = supabase
    ? await supabase
        .from("tutorials")
        .select("content_markdown")
        .eq("slug", `${subject.slug}-${topic.slug}`)
        .eq("is_published", true)
        .maybeSingle()
    : { data: null };

  return (
    <article className="mx-auto max-w-[760px] px-5 sm:px-8 py-12 sm:py-16">
      <Link href={`/learn/${subject.slug}`} className="text-[13px] font-medium text-neutral-500 hover:underline">
        ← {subject.shortTitle}
      </Link>
      <h1 className="mt-4 mb-8 text-[32px] font-semibold tracking-[-0.03em] text-black dark:text-white">{topic.title}</h1>
      {data ? (
        <div className="space-y-4 text-[15px] leading-relaxed text-neutral-700 dark:text-neutral-300 [&_h2]:text-[20px] [&_h2]:font-semibold [&_h2]:text-black dark:[&_h2]:text-white [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_code]:font-mono [&_pre]:overflow-x-auto">
          <ReactMarkdown>{data.content_markdown}</ReactMarkdown>
        </div>
      ) : (
        <p className="text-neutral-500">This lesson has not been published yet.</p>
      )}
    </article>
  );
}
