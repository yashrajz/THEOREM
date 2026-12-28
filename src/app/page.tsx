import {
  getAllProblems,
  getDifficultyBreakdown,
  getPhases,
  getPlatforms,
  getTopicsWithStats,
} from "@/lib/dsa-data";
import { LandingSections } from "@/components/home/landing-sections";

export default function HomePage() {
  const problems = getAllProblems();
  const phases = getPhases();
  const topics = getTopicsWithStats();
  const diff = getDifficultyBreakdown();
  const platforms = getPlatforms();
  const missingLinks = problems.filter((p) => !p.url).length;

  return (
    <LandingSections
      stats={{
        totalProblems: problems.length,
        totalPhases: phases.length,
        totalTopics: topics.length,
        verifiedLinks: problems.length - missingLinks,
        missingLinks,
        difficultyData: diff.map((d) => ({
          name: `★${d.level}`,
          count: d.count,
          level: d.level,
        })),
        phaseData: phases.map((p) => ({
          name: p.shortName,
          short: `P${p.order}`,
          count: p.count,
        })),
        platformData: platforms
          .filter((p) => p.name !== "Unlinked")
          .slice(0, 5),
      }}
    />
  );
}
