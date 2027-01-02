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
    { title: string; topic: string; url: string | null; phaseOrder: number; difficulty: number | null }
  > = {};
  for (const p of problems) {
    problemMetaMap[p.slug] = {
      title: p.name,
      topic: p.topic,
      url: p.url,
      phaseOrder: p.phase_order,
      difficulty: p.difficulty,
    };
  }

  return (
    <div className="mx-auto max-w-[1280px] px-3 sm:px-6 py-8">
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
