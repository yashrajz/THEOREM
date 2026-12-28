import Link from "next/link";
import { ArrowRight, Clock, Layers } from "lucide-react";
import { LEARNING_ROADMAPS } from "@/lib/catalog-data";

export default function RoadmapsPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-12 sm:py-16">
      <div className="mb-12">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
          Module 05 · Guided Paths
        </span>
        <h1 className="mt-2 text-[36px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.06] text-black">
          Learning Roadmaps
        </h1>
        <p className="mt-3 max-w-2xl text-[14.5px] text-neutral-500">
          Ordered stages, prerequisites, and practical project suggestions across 7
          high-impact computer science tracks.
        </p>
      </div>

      <div className="space-y-6">
        {LEARNING_ROADMAPS.map((rm, idx) => (
          <div
            key={rm.slug}
            className="rounded-[24px] border border-black/[0.08] bg-white p-6 sm:p-8"
          >
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 border-b border-neutral-100 pb-6">
              <div>
                <div className="flex items-center gap-3 text-[11.5px] font-medium text-neutral-500">
                  <span className="font-mono">0{idx + 1}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {rm.duration}
                  </span>
                  <span>·</span>
                  <span>{rm.level}</span>
                </div>
                <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.03em] text-black">
                  {rm.title}
                </h2>
                <p className="mt-1.5 max-w-2xl text-[14px] text-neutral-500">
                  {rm.subtitle}
                </p>
              </div>
              {rm.slug === "dsa" && (
                <Link
                  href="/dsa"
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-black px-5 py-2.5 text-[12.5px] font-medium text-white hover:bg-neutral-800"
                >
                  Open 502 Problems <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {rm.stages.map((stage) => (
                <div
                  key={stage.id}
                  className="rounded-2xl border border-neutral-100 bg-neutral-50/70 p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-500 mb-2">
                      <Layers className="h-3 w-3" />
                      Stage
                    </div>
                    <h3 className="text-[14px] font-semibold text-black">
                      {stage.title}
                    </h3>
                    <p className="mt-1.5 text-[12.5px] text-neutral-500 leading-relaxed">
                      {stage.description}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {stage.topics.map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-white border border-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-700"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-neutral-200/70 text-[11.5px] text-neutral-600">
                    <span className="font-semibold text-black">Project: </span>
                    {stage.projectSuggestion}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
