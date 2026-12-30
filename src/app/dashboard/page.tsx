import {
  getAllProblems,
  getDifficultyBreakdown,
  getPhases,
  getTopicsWithStats,
} from "@/lib/dsa-data";
import { DashboardClient } from "@/components/dashboard/dashboard-client";

export default function DashboardPage() {
  const problems = getAllProblems();
  const phases = getPhases();
  const topics = getTopicsWithStats();
  const diff = getDifficultyBreakdown();

  const problemMetaMap: Record<
    string,
    { title: string; topic: string; phaseOrder: number; difficulty: number | null }
  > = {};
  for (const p of problems) {
    problemMetaMap[p.slug] = {
      title: p.name,
      topic: p.topic,
      phaseOrder: p.phase_order,
      difficulty: p.difficulty,
    };
  }

  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-12 sm:py-16">
      <div className="mb-10">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
          Analytics & Progress
        </span>
        <h1 className="mt-2 text-[36px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.06] text-black dark:text-white">
          My Dashboard
        </h1>
        <p className="mt-2 max-w-2xl text-[14.5px] text-neutral-500 dark:text-neutral-400">
          Live completion metrics, streaks, 12-week heatmap, phase progress, and daily goals.
        </p>
      </div>

      <DashboardClient
        totalProblems={problems.length}
        totalPhases={phases.length}
        totalTopics={topics.length}
        difficultyMeta={diff.map((d) => ({
          level: d.level,
          name: `★${d.level}`,
          total: d.count,
        }))}
        phaseMeta={phases.map((p) => ({
          order: p.order,
          name: p.shortName,
          short: `P${p.order}`,
          total: p.count,
          slug: p.slug,
        }))}
        topicMeta={topics.map((t) => ({
          name: t.name,
          slug: t.slug,
          total: t.count,
        }))}
        problemMetaMap={problemMetaMap}
      />
    </div>
  );
}
