import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPhases, getPlatforms } from "@/lib/dsa-data";
import { getProblems } from "@/lib/dsa-db";
import { DSAWorkspace } from "@/components/dsa/dsa-workspace";

export const metadata = { title: "DSA Master Sheet" };

export default async function DSAPage({
  searchParams,
}: {
  searchParams: Promise<{ phase?: string | string[]; topic?: string }>;
}) {
  const [problems, params] = await Promise.all([getProblems(), searchParams]);
  const phases = getPhases(problems);
  const platforms = getPlatforms(problems);
  const requestedPhase = Array.isArray(params.phase) ? params.phase[0] : params.phase;
  const initialPhase = phases.some((phase) => String(phase.order) === requestedPhase)
    ? requestedPhase!
    : "all";

  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-6 sm:py-10">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-5">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.12em] text-neutral-500">
            DSA Problem Bank
          </span>
          <h1 className="mt-2 text-[36px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.06] text-black dark:text-white">
            DSA Master Sheet
          </h1>
          <p className="mt-2 max-w-2xl text-[14.5px] text-neutral-500 dark:text-neutral-400">
            {problems.length} curated problems organized across {phases.length}{" "}
            dependency-ordered phases with a 5-level star difficulty scale.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <Link href="/lists" className="text-[13px] font-medium underline text-black dark:text-white">
            My lists
          </Link>
          <Link
            href="/dsa/phases"
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0e0e0e] px-4 py-2 text-[13px] font-medium text-black dark:text-white hover:border-black dark:hover:border-white transition-colors"
          >
            Phase Breakdown
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <DSAWorkspace
        problems={problems}
        phases={phases}
        platforms={platforms}
        initialPhase={initialPhase}
        initialTopic={problems.some((p) => p.topic === params.topic) ? params.topic : "all"}
      />
    </div>
  );
}
