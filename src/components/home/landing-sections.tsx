import Link from "next/link";
import { ArrowUpRight, BookOpen, Code2, Sparkles, Terminal, Map as MapIcon } from "lucide-react";
import { NexoraHero } from "@/components/home/nexora-hero";

const WAYS_IN = [
  {
    index: "01",
    tag: "Practice Engine",
    title: "DSA Master Sheet",
    desc: "Curated problems organized across 9 ordered phases with 5-level star difficulty, private markdown notes, and reversible completion tracking.",
    href: "/dsa",
    cta: "Open Problem Bank",
    icon: Code2,
    stat: "9 phases",
  },
  {
    index: "02",
    tag: "Knowledge Library",
    title: "Core CS Library",
    desc: "Structured study hubs for DBMS, Operating Systems, Computer Networks, OOPS, SQL, Computer Architecture, Software Engineering, and Compiler Design.",
    href: "/learn",
    cta: "Browse Subjects",
    icon: BookOpen,
    stat: "8 core subjects",
  },
  {
    index: "03",
    tag: "Placement Readiness",
    title: "Interview Preparation",
    desc: "Frequently asked technical & HR questions with interview-ready answers, plus hiring notes for TCS, Infosys, Accenture, Deloitte, and more.",
    href: "/interview-preparation",
    cta: "Prepare Now",
    icon: Terminal,
    stat: "Company notes",
  },
  {
    index: "04",
    tag: "Guided Paths",
    title: "Structured Roadmaps",
    desc: "Ordered learning stages with prerequisites and project suggestions across DSA, Full Stack, Backend, AI/ML, Data Science, Cybersecurity, and Cloud.",
    href: "/roadmaps",
    cta: "Explore Roadmaps",
    icon: MapIcon,
    stat: "7 career tracks",
  },
];

const FOCUS_PILLARS = [
  {
    index: "01",
    title: "Learn in the Right Order",
    desc: "Every multi-concept question appears only after its prerequisites are covered.",
    href: "/dsa/phases",
  },
  {
    index: "02",
    title: "Clarity Over Clutter",
    desc: "Clean monochrome workspace built for long coding sessions without distractions.",
    href: "/dsa",
  },
  {
    index: "03",
    title: "Private Notes That Stick",
    desc: "Record your approach, complexity, and edge cases directly beside every problem.",
    href: "/dashboard",
  },
  {
    index: "04",
    title: "Track Real Consistency",
    desc: "Daily goals, streaks, and a 12-week heatmap show measurable progress over time.",
    href: "/dashboard",
  },
];

function FocusSection() {
  return (
    <section className="bg-white dark:bg-obsidian py-24 sm:py-28 border-t border-black/6 dark:border-white/8">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-neutral-500">
              Built for Engineers
            </span>
            <h2 className="mt-2 text-[32px] sm:text-[42px] font-semibold tracking-[-0.035em] leading-[1.08] text-black dark:text-white">
              Designed for Deep Focus
            </h2>
          </div>
          <p className="max-w-sm text-[14px] text-neutral-500 dark:text-neutral-400">
            Every detail removes friction so your energy stays on solving problems, not managing tabs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FOCUS_PILLARS.map((item, idx) => (
            <div key={item.index}>
              <Link
                href={item.href}
                className="group flex h-full flex-col justify-between rounded-2xl border border-black/8 dark:border-white/10 bg-neutral-50/70 dark:bg-surface-dark p-6 transition-all duration-300 hover:-translate-y-1 hover:border-black dark:hover:border-white/30 hover:bg-white dark:hover:bg-[#141414]"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-xs text-neutral-400">
                      {item.index}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-black dark:group-hover:text-white" />
                  </div>
                  <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-black dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                    {item.desc}
                  </p>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LandingSections({ stats }: { stats: { totalProblems: number } }) {
  return (
    <div className="bg-white dark:bg-obsidian">
      <NexoraHero />

      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-16">
        <h2 className="text-2xl font-semibold mb-6">One platform. Four ways in.</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {WAYS_IN.map((card) => (
            <Link key={card.href} href={card.href} className="rounded-xl border border-black/10 dark:border-white/10 p-6 hover:border-black dark:hover:border-white">
              <card.icon className="h-5 w-5 mb-3" aria-hidden />
              <h3 className="text-xl font-semibold">{card.title}</h3>
              <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{card.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <FocusSection />

      {/* 8. LIGHT EDITORIAL CLOSING CTA */}
      <section className="bg-white dark:bg-obsidian light-diagonal-surface py-28 sm:py-36">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 dark:border-white/15 bg-white dark:bg-white/5 px-3.5 py-1 text-xs font-medium text-neutral-600 dark:text-neutral-300 mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            Ready for Placements
          </div>
          <h2 className="mx-auto max-w-2xl text-[38px] sm:text-[54px] font-semibold tracking-[-0.04em] leading-[1.06] text-black dark:text-white">
            Stay Ahead in Engineering{" "}
            <span className="text-neutral-400">with THEOREM</span>
          </h2>
          <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-neutral-500 dark:text-neutral-400">
            Start solving immediately as a guest, or connect your account to save
            private progress, notes, bookmarks, and revision streaks.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <div>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-black dark:bg-white px-7 py-3 text-[13.5px] font-medium text-white dark:text-black transition-all hover:bg-neutral-800 dark:hover:bg-neutral-200 active:scale-[0.97]"
              >
                Create Account
              </Link>
            </div>
            <div>
              <Link
                href="/dsa"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 dark:border-white/20 bg-white dark:bg-transparent px-7 py-3 text-[13.5px] font-medium text-black dark:text-white transition-all hover:border-black dark:hover:border-white active:scale-[0.97]"
              >
                Browse {stats.totalProblems} Problems
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
