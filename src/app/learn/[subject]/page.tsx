import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Clock, FileText } from "lucide-react";
import { CORE_SUBJECTS } from "@/lib/catalog-data";
import { DifficultyStars } from "@/components/ui/difficulty-stars";

export function generateStaticParams() {
  return CORE_SUBJECTS.map((s) => ({ subject: s.slug }));
}

export default async function SubjectDetailPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject: slug } = await params;
  const subject = CORE_SUBJECTS.find((s) => s.slug === slug);
  if (!subject) notFound();

  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-12 sm:py-16">
      <Link
        href="/learn"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-neutral-500 hover:text-black mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Learning Library
      </Link>

      <div className="border-b border-black/[0.08] pb-8 mb-10">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
          {subject.category} · {subject.shortTitle}
        </span>
        <h1 className="mt-2 text-[36px] sm:text-[46px] font-semibold tracking-[-0.035em] text-black">
          {subject.title}
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] text-neutral-500">
          {subject.description}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-10">
          <section>
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-black mb-4">
              Topic-wise Syllabus
            </h2>
            <div className="space-y-3">
              {subject.topics.map((topic, idx) => (
                <div
                  key={topic.slug}
                  className="rounded-2xl border border-black/[0.08] bg-white p-5 hover:border-black/25 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-[11px] text-neutral-400">
                        0{idx + 1}
                      </span>
                      <h3 className="mt-1 text-[16px] font-semibold text-black">
                        {topic.title}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] text-neutral-500">
                        {topic.summary}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-600 shrink-0">
                      <Clock className="h-3 w-3" />
                      {topic.readTime}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-black mb-4">
              Most Asked Interview Questions
            </h2>
            {subject.interviewQuestions.length === 0 ? (
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 text-[13.5px] text-neutral-500">
                Interview Q&A for {subject.shortTitle} can be published directly from the Admin Interview Question Manager.
              </div>
            ) : (
              <div className="space-y-3">
                {subject.interviewQuestions.map((q) => (
                  <details
                    key={q.id}
                    className="group rounded-2xl border border-black/[0.08] bg-white p-5 open:border-black/30"
                  >
                    <summary className="flex cursor-pointer items-start justify-between gap-4 list-none">
                      <span className="text-[15px] font-semibold text-black">
                        {q.question}
                      </span>
                      <DifficultyStars level={q.difficulty} className="shrink-0 mt-0.5" />
                    </summary>
                    <div className="mt-4 pt-4 border-t border-neutral-100 space-y-3 text-[13.5px]">
                      <div>
                        <span className="font-semibold text-black">Short Answer: </span>
                        <span className="text-neutral-700">{q.shortAnswer}</span>
                      </div>
                      <p className="text-neutral-600 leading-relaxed">
                        {q.detailedExplanation}
                      </p>
                      {q.example && (
                        <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-3 text-[12.5px] text-neutral-700">
                          <span className="font-semibold text-black">Example: </span>
                          {q.example}
                        </div>
                      )}
                      {q.importantPoints.length > 0 && (
                        <ul className="list-disc pl-5 space-y-1 text-neutral-600">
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

        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-black/[0.08] bg-neutral-950 text-white p-6">
            <FileText className="h-5 w-5 text-neutral-300 mb-3" />
            <h3 className="text-[17px] font-semibold">PDF Resources</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">
              No PDF files have been uploaded for {subject.shortTitle} yet. Connect Supabase Storage and publish verified PDFs via Admin → Resources.
            </p>
            <Link
              href="/admin"
              className="mt-5 inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-[12.5px] font-medium text-black hover:bg-neutral-200"
            >
              Open Admin Manager
            </Link>
          </div>
          <div className="rounded-2xl border border-black/[0.08] bg-white p-6">
            <BookOpen className="h-5 w-5 text-black mb-3" />
            <h3 className="text-[15px] font-semibold text-black">
              Other Core Subjects
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {CORE_SUBJECTS.filter((s) => s.slug !== subject.slug).map((s) => (
                <Link
                  key={s.slug}
                  href={`/learn/${s.slug}`}
                  className="rounded-full border border-neutral-200 px-3 py-1 text-[12px] font-medium text-neutral-700 hover:border-black hover:text-black transition-colors"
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
