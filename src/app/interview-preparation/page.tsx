import Link from "next/link";
import { ArrowUpRight, Building2, MessageSquare } from "lucide-react";
import { CORE_SUBJECTS, HR_QUESTIONS, PLACEMENT_COMPANIES } from "@/lib/catalog-data";
import { DifficultyStars } from "@/components/ui/difficulty-stars";

export const metadata = { title: "Interview Preparation" };

export default function InterviewPreparationPage() {
  const allTechnicalQuestions = CORE_SUBJECTS.flatMap((s) =>
    s.interviewQuestions.map((q) => ({ ...q, subject: s.shortTitle, subjectSlug: s.slug }))
  );

  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-12 sm:py-16 space-y-16">
      <div>
        <span className="text-xs font-medium uppercase tracking-[0.12em] text-neutral-500">
          Placement Readiness
        </span>
        <h1 className="mt-2 text-[36px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.06] text-black dark:text-white">
          Interview Preparation
        </h1>
        <a href="/interview-preparation/experiences" className="mt-2 inline-block text-[13px] font-medium underline">Read and share interview experiences</a>
        <p className="mt-3 max-w-2xl text-[14.5px] text-neutral-500 dark:text-neutral-400">
          Technical fundamentals, HR frameworks, and company-specific hiring tracks
          designed for campus and off-campus placements.
        </p>
      </div>

      {/* Company-wise tracks */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-black dark:text-white inline-flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Company-wise Preparation
          </h2>
          <span className="text-[12px] text-neutral-500 dark:text-neutral-400">
            {PLACEMENT_COMPANIES.length} target companies
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLACEMENT_COMPANIES.map((company) => (
            <div
              key={company.slug}
              className="rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#0c0c0c] p-5 hover:border-black/30 dark:hover:border-white/30 transition-colors"
            >
              <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-black dark:text-white">
                {company.name}
              </h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                {company.overview}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {company.focusAreas.map((area) => (
                  <span
                    key={area}
                    className="rounded-full bg-neutral-100 dark:bg-white/[0.06] border border-transparent dark:border-white/[0.06] px-2.5 py-0.5 text-xs font-medium text-neutral-700 dark:text-neutral-300"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Technical Questions */}
      <section>
        <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-black dark:text-white mb-6">
          Frequently Asked Technical Questions
        </h2>
        <div className="space-y-3">
          {allTechnicalQuestions.map((q) => (
            <details
              key={q.id}
              className="rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#0c0c0c] p-5 open:border-black/30 dark:open:border-white/30"
            >
              <summary className="flex cursor-pointer flex-col sm:flex-row sm:items-center justify-between gap-2 list-none">
                <div className="flex items-center gap-3">
                  <span className="rounded-full border border-neutral-200 dark:border-white/15 bg-neutral-50 dark:bg-white/[0.05] px-2.5 py-0.5 text-xs font-medium text-black dark:text-white hover:border-black dark:hover:border-white">{q.subject}</span>
                  <span className="text-[15px] font-semibold text-black dark:text-white">
                    {q.question}
                  </span>
                </div>
                <DifficultyStars level={q.difficulty} className="shrink-0" />
              </summary>
              <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-white/[0.07] text-[13.5px] space-y-2">
                <p className="text-neutral-800 dark:text-neutral-200">
                  <span className="font-semibold text-black dark:text-white">Short Answer: </span>
                  {q.shortAnswer}
                </p>
                <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {q.detailedExplanation}
                </p>
                <Link href={`/learn/${q.subjectSlug}`} className="underline">More on {q.subject}</Link>
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* HR Prep */}
      <section className="rounded-[28px] border border-white/[0.08] bg-[#0a0a0a] text-white p-8 sm:p-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] inline-flex items-center gap-2.5">
            <MessageSquare className="h-5 w-5" />
            HR & Behavioral Frameworks
          </h2>
          <Link
            href="/roadmaps"
            className="hidden sm:inline-flex items-center gap-1 text-[12.5px] text-neutral-400 hover:text-white"
          >
            View Roadmaps <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HR_QUESTIONS.map((item) => (
            <div
              key={item.question}
              className="rounded-2xl border border-white/[0.1] bg-[#121212] p-6"
            >
              <span className="rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 py-0.5 text-xs font-medium text-neutral-300">
                {item.framework}
              </span>
              <h3 className="mt-3 text-[16px] font-semibold text-white">
                {item.question}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">
                {item.tip}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
