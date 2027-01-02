import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { CORE_SUBJECTS } from "@/lib/catalog-data";

export const metadata = { title: "Learning Library" };

export default function LearnPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-12 sm:py-16">
      <div className="mb-12">
        <span className="text-xs font-medium uppercase tracking-[0.12em] text-neutral-500">
          Core Computer Science
        </span>
        <h1 className="mt-2 text-[36px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.06] text-black dark:text-white">
          Learning Library
        </h1>
        <p className="mt-3 max-w-2xl text-[14.5px] text-neutral-500 dark:text-neutral-400">
          Topic outlines, with lessons and interview questions being added, across{" "}
          {CORE_SUBJECTS.length} core CSE subjects.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {CORE_SUBJECTS.map((subject, idx) => (
          <Link
            key={subject.slug}
            href={`/learn/${subject.slug}`}
            className="group rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#0c0c0c] p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 hover:border-black dark:hover:border-white/35 dark:hover:bg-[#111111] shadow-[0_8px_30px_-20px_rgba(0,0,0,0.08)] dark:shadow-none"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                  0{idx + 1}
                </span>
                <span className="rounded-full border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-white/[0.04] px-2.5 py-0.5 text-xs font-medium text-neutral-600 dark:text-neutral-300">
                  {subject.category}
                </span>
              </div>
              <div className="mt-5 text-[24px] font-semibold tracking-[-0.03em] text-black dark:text-white">
                {subject.shortTitle}
              </div>
              <h2 className="mt-1 text-[13.5px] font-medium text-neutral-800 dark:text-neutral-200">
                {subject.title}
              </h2>
              <p className="mt-2.5 text-[12.5px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                {subject.description}
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-white/[0.07] flex items-center justify-between text-[12px] text-neutral-500 dark:text-neutral-400">
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" />
                {subject.topics.length} topics
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-black dark:text-white group-hover:translate-x-0.5 transition-transform">
                Open <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
