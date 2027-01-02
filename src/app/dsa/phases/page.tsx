import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getPhases, getTopicsWithStats } from "@/lib/dsa-data";
import { getProblems } from "@/lib/dsa-db";

export default async function DSAPhasesPage() {
  const problems = await getProblems();
  const phases = getPhases(problems);
  const topics = getTopicsWithStats(problems);

  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-12 sm:py-16">
      <Link
        href="/dsa"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Problem Bank
      </Link>

      <div className="mb-12">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
          Ordered Course Roadmap
        </span>
        <h1 className="mt-2 text-[36px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.06] text-black dark:text-white">
          The {phases.length} Course Phases
        </h1>
        <p className="mt-3 max-w-2xl text-[14.5px] text-neutral-500 dark:text-neutral-400">
          Multi-concept problems appear under the topic that comes later in the course so you build foundations in order.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {phases.map((phase) => {
          const phaseTopics = topics.filter((t) => t.phaseOrder === phase.order);
          return (
            <div
              key={phase.order}
              className="rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#0c0c0c] p-6 flex flex-col justify-between hover:border-black/25 dark:hover:border-white/30 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-500">
                    Phase 0{phase.order}
                  </span>
                  <span className="rounded-full bg-neutral-100 dark:bg-white/[0.08] px-2.5 py-0.5 text-[11.5px] font-medium text-black dark:text-white tabular-nums">
                    {phase.count} problems
                  </span>
                </div>
                <h2 className="mt-3 text-[19px] font-semibold tracking-[-0.02em] text-black dark:text-white">
                  {phase.shortName}
                </h2>
                <div className="mt-4 space-y-2">
                  {phaseTopics.map((t) => (
                    <div
                      key={t.name}
                      className="flex items-center justify-between rounded-xl border border-neutral-100 dark:border-white/[0.06] bg-neutral-50/70 dark:bg-[#141414] px-3 py-2 text-[12.5px]"
                    >
                      <span className="font-medium text-neutral-800 dark:text-neutral-200">{t.name}</span>
                      <span className="font-mono text-[11.5px] text-neutral-500 dark:text-neutral-400 tabular-nums">
                        {t.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <Link
                href={`/dsa?phase=${phase.order}`}
                className="mt-6 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-black dark:text-white hover:underline"
              >
                Open in sheet <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
