import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getPhases, getTopicsWithStats } from "@/lib/dsa-data";

export default function DSAPhasesPage() {
  const phases = getPhases();
  const topics = getTopicsWithStats();

  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-12 sm:py-16">
      <Link
        href="/dsa"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-neutral-500 hover:text-black mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Problem Bank
      </Link>

      <div className="mb-12">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
          Ordered Course Roadmap
        </span>
        <h1 className="mt-2 text-[36px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.06] text-black">
          The 9 Course Phases
        </h1>
        <p className="mt-3 max-w-2xl text-[14.5px] text-neutral-500">
          Dependency rule preserved from source workbook: multi-concept problems
          are placed under the topic that appears later in the course.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {phases.map((phase) => {
          const phaseTopics = topics.filter((t) => t.phaseOrder === phase.order);
          return (
            <div
              key={phase.order}
              className="rounded-2xl border border-black/[0.08] bg-white p-6 flex flex-col justify-between hover:border-black/25 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-500">
                    Phase 0{phase.order}
                  </span>
                  <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11.5px] font-medium text-black tabular-nums">
                    {phase.count} problems
                  </span>
                </div>
                <h2 className="mt-3 text-[19px] font-semibold tracking-[-0.02em] text-black">
                  {phase.shortName}
                </h2>
                <div className="mt-4 space-y-2">
                  {phaseTopics.map((t) => (
                    <div
                      key={t.name}
                      className="flex items-center justify-between rounded-xl border border-neutral-100 bg-neutral-50/70 px-3 py-2 text-[12.5px]"
                    >
                      <span className="font-medium text-neutral-800">{t.name}</span>
                      <span className="font-mono text-[11.5px] text-neutral-500 tabular-nums">
                        {t.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <Link
                href="/dsa"
                className="mt-6 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-black hover:underline"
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
