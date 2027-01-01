import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Clock } from "lucide-react";
import { CORE_SUBJECTS } from "@/lib/catalog-data";
import { withAdminContent } from "@/lib/subject-db";
import { DifficultyStars } from "@/components/ui/difficulty-stars";

export default async function SubjectDetailPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject: slug } = await params;
  const base = CORE_SUBJECTS.find((s) => s.slug === slug);
  if (!base) notFound();
  const { subject, resources } = await withAdminContent(base);

  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-12 sm:py-16">
      <Link
        href="/learn"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Learning Library
      </Link>

      <div className="border-b border-black/[0.08] dark:border-white/[0.09] pb-8 mb-10">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
          {subject.category} · {subject.shortTitle}
        </span>
        <h1 className="mt-2 text-[36px] sm:text-[46px] font-semibold tracking-[-0.035em] text-black dark:text-white">
          {subject.title}
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] text-neutral-500 dark:text-neutral-400">
          {subject.description}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          <section>
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-black dark:text-white mb-4">
              Topic-wise Syllabus
            </h2>
            <div className="space-y-3">
              {subject.topics.map((topic, idx) => (
                <Link
                  href={`/learn/${subject.slug}/${topic.slug}`}
                  key={topic.slug}
                  className="block rounded-2xl border border-black/[0.08] dark:border-white/[0.09] bg-white dark:bg-[#0c0c0c] p-5 hover:border-black/25 dark:hover:border-white/25 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
                        0{idx + 1}
                      </span>
                      <h3 className="mt-1 text-[16px] font-semibold text-black dark:text-white">
                        {topic.title}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] text-neutral-500 dark:text-neutral-400">
                        {topic.summary}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 dark:bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-neutral-600 dark:text-neutral-300 shrink-0">
                      <Clock className="h-3 w-3" />
                      {topic.readTime}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-black dark:text-white mb-4">
              Most Asked Interview Questions
            </h2>
            {subject.interviewQuestions.length === 0 ? (
              <div className="rounded-2xl border border-neutral-200 dark:border-white/[0.09] bg-neutral-50 dark:bg-[#0c0c0c] p-6 text-[13.5px] text-neutral-500 dark:text-neutral-400">
                Curated interview Q&A for {subject.shortTitle} is coming soon.
              </div>
            ) : (
              <div className="space-y-3">
                {subject.interviewQuestions.map((q) => (
                  <details
                    key={q.id}
                    className="group rounded-2xl border border-black/[0.08] dark:border-white/[0.09] bg-white dark:bg-[#0c0c0c] p-5 open:border-black/30 dark:open:border-white/30"
                  >
                    <summary className="flex cursor-pointer items-start justify-between gap-4 list-none">
                      <span className="text-[15px] font-semibold text-black dark:text-white">
                        {q.question}
                      </span>
                      <DifficultyStars level={q.difficulty} className="shrink-0 mt-0.5" />
                    </summary>
                    <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-white/[0.07] space-y-3 text-[13.5px]">
                      <div>
                        <span className="font-semibold text-black dark:text-white">Short Answer: </span>
                        <span className="text-neutral-700 dark:text-neutral-300">{q.shortAnswer}</span>
                      </div>
                      <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        {q.detailedExplanation}
                      </p>
                      {q.example && (
                        <div className="rounded-xl bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/[0.08] p-3 text-[12.5px] text-neutral-700 dark:text-neutral-300">
                          <span className="font-semibold text-black dark:text-white">Example: </span>
                          {q.example}
                        </div>
                      )}
                      {q.importantPoints.length > 0 && (
                        <ul className="list-disc pl-5 space-y-1 text-neutral-600 dark:text-neutral-400">
                          {q.importantPoints.map((pt) => (
                            <li key={pt}>{pt}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="lg:col-span-4 space-y-4">
          {resources.length > 0 && (
            <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.09] p-6">
              <h3 className="text-[15px] font-semibold text-black dark:text-white">Study materials</h3>
              <ul className="mt-3 space-y-2 text-[13px] text-black dark:text-white">
                {resources.map((r) => (
                  <li key={r.id}>
                    <a href={r.storage_path} target="_blank" rel="noopener noreferrer" className="underline">{r.title}</a>
                    {r.description && <p className="text-neutral-500">{r.description}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.09] bg-white dark:bg-[#0c0c0c] p-6">
            <BookOpen className="h-5 w-5 text-black dark:text-white mb-3" />
            <h3 className="text-[15px] font-semibold text-black dark:text-white">
              Other Core Subjects
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {CORE_SUBJECTS.filter((s) => s.slug !== subject.slug).map((s) => (
                <Link
                  key={s.slug}
                  href={`/learn/${s.slug}`}
                  className="rounded-full border border-neutral-200 dark:border-white/15 bg-neutral-50 dark:bg-white/[0.04] px-3 py-1 text-[12px] font-medium text-neutral-700 dark:text-neutral-300 hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white transition-colors"
                >
                  {s.shortTitle}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
