import Link from "next/link";
import { ArrowRight, Clock, Layers } from "lucide-react";
import { LEARNING_ROADMAPS } from "@/lib/catalog-data";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { RoadmapProgress } from "@/components/roadmap-progress";

async function getRoadmaps() {
  const sb = await createServerSupabaseClient();
  const { data } = sb
    ? await sb.from("roadmaps").select("slug, title, subtitle, level, duration, roadmap_steps(id, title, description, topics, project_suggestion, step_order)").eq("is_published", true).order("display_order")
    : { data: null };
  if (!data?.length) return LEARNING_ROADMAPS;
  return data.map((r) => ({
    ...r,
    stages: [...r.roadmap_steps]
      .sort((a, b) => a.step_order - b.step_order)
      .map((s) => ({ ...s, topics: (s.topics ?? []) as string[], projectSuggestion: s.project_suggestion })),
  }));
}

export const metadata = { title: "Roadmaps" };

export default async function RoadmapsPage() {
  const roadmaps = await getRoadmaps();
  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-12 sm:py-16">
      <div className="mb-12">
        <span className="text-xs font-medium uppercase tracking-[0.12em] text-neutral-500">
          Guided Paths
        </span>
        <h1 className="mt-2 text-[36px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.06] text-black dark:text-white">
          Learning Roadmaps
        </h1>
        <p className="mt-3 max-w-2xl text-[14.5px] text-neutral-500 dark:text-neutral-400">
          Ordered stages, prerequisites, and practical project suggestions across{" "}
          {roadmaps.length} high-impact computer science tracks.
        </p>
      </div>

      <div className="space-y-6">
        {roadmaps.map((rm, idx) => (
          <div
            key={rm.slug}
            className="rounded-[24px] border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#0c0c0c] p-6 sm:p-8"
          >
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 border-b border-neutral-100 dark:border-white/[0.07] pb-6">
              <div>
                <div className="flex items-center gap-3 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  <span className="font-mono">0{idx + 1}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {rm.duration}
                  </span>
                  <span>·</span>
                  <span>{rm.level}</span>
                </div>
                <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.03em] text-black dark:text-white">
                  {rm.title}
                </h2>
                <p className="mt-1.5 max-w-2xl text-[14px] text-neutral-500 dark:text-neutral-400">
                  {rm.subtitle}
                </p>
              </div>
              {rm.slug === "dsa" && (
                <Link
                  href="/dsa"
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-black dark:bg-white px-5 py-2.5 text-[12.5px] font-medium text-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200"
                >
                  Open Problem Bank <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>

            <RoadmapProgress slug={rm.slug} />

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {rm.stages.map((stage) => (
                <div
                  key={stage.id}
                  className="rounded-2xl border border-neutral-100 dark:border-white/[0.08] bg-neutral-50/70 dark:bg-[#131313] p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-2">
                      <Layers className="h-3 w-3" />
                      Stage
                    </div>
                    <h3 className="text-[14px] font-semibold text-black dark:text-white">
                      {stage.title}
                    </h3>
                    <p className="mt-1.5 text-[12.5px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
                      {stage.description}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {stage.topics.map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-white dark:bg-white/[0.05] border border-neutral-200 dark:border-white/[0.08] px-2 py-0.5 text-xs font-medium text-neutral-700 dark:text-neutral-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-neutral-200/70 dark:border-white/[0.07] text-xs text-neutral-600 dark:text-neutral-400">
                    <span className="font-semibold text-black dark:text-white">Project: </span>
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
