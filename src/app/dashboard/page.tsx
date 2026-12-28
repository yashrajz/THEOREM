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

  const topTopics = [...topics]
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
    .map((t) => ({ name: t.name, count: t.count }));

  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-12 sm:py-16">
      <div className="mb-10">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
          Module 06 · Analytics & Progress
        </span>
        <h1 className="mt-2 text-[36px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.06] text-black">
          My Dashboard
        </h1>
        <p className="mt-2 max-w-2xl text-[14.5px] text-neutral-500">
          Real preparation metrics across the 9-phase DSA Master Sheet, difficulty
          levels, and topic volume.
        </p>
      </div>

      <DashboardClient
        totalProblems={problems.length}
        totalPhases={phases.length}
        totalTopics={topics.length}
        difficultyData={diff.map((d) => ({ name: `★${d.level} ${d.label}`, count: d.count }))}
        phaseData={phases.map((p) => ({ name: p.shortName, short: `P${p.order}`, count: p.count }))}
        topTopics={topTopics}
      />
    </div>
  );
}
