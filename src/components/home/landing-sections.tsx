"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  type MotionValue,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Code2,
  FileSpreadsheet,
  Lock,
  Layers,
  Map as MapIcon,
  ShieldCheck,
  Terminal,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { TheoremLogo } from "@/components/brand/theorem-logo";
import {
  ChartSkeleton,
  MagneticWrap,
  ScrollReveal,
  SpotlightCard,
} from "@/components/ui/motion-primitives";

const HeroDifficultyChart = dynamic(
  () => import("@/components/home/lazy-charts").then((m) => m.HeroDifficultyChart),
  { ssr: false, loading: () => <ChartSkeleton height={180} dark /> }
);

const AnalyticsMiniChart = dynamic(
  () => import("@/components/home/lazy-charts").then((m) => m.AnalyticsMiniChart),
  { ssr: false, loading: () => <ChartSkeleton height={130} dark /> }
);

const EASE = [0.16, 1, 0.3, 1] as const;

interface LandingStats {
  totalProblems: number;
  totalPhases: number;
  totalTopics: number;
  verifiedLinks: number;
  missingLinks: number;
  difficultyData: { name: string; count: number; level: number }[];
  phaseData: { name: string; count: number; short: string }[];
  platformData: { name: string; count: number }[];
}

/* -------------------------------------------------------------------------- */
/* Animated Number Counter                                                    */
/* -------------------------------------------------------------------------- */
function AnimatedCounter({
  value,
  duration = 1200,
}: {
  value: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start: number | null = null;
    let frameId = 0;

    const tick = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, value, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {display.toLocaleString()}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Scroll-linked Word Reveal (signature effect from Reference Video)          */
/* -------------------------------------------------------------------------- */
function RevealWord({
  word,
  progress,
  range,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.2, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block mr-[0.26em]">
      {word}
    </motion.span>
  );
}

function EditorialStatement() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.85", "end 0.45"],
  });

  const text =
    "THEOREM unifies engineering preparation with architectural precision. Solve curated DSA problems across nine ordered phases, master core computer science subjects, capture private notes, and measure every step toward placement readiness.";
  const words = text.split(" ");

  return (
    <section className="bg-white py-28 sm:py-36">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <ScrollReveal className="flex items-center justify-between border-b border-black/[0.08] pb-5 mb-14 text-[11px] font-medium uppercase tracking-[0.1em] text-neutral-500">
          <span>Get the highlights</span>
          <div className="flex items-center gap-6">
            <Link
              href="/dsa"
              className="hover:text-black transition-colors inline-flex items-center gap-1 group"
            >
              Browse Sheet
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link
              href="/roadmaps"
              className="hidden sm:inline-flex hover:text-black transition-colors items-center gap-1 group"
            >
              View Roadmaps
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </ScrollReveal>

        <div ref={containerRef} className="mx-auto max-w-4xl text-center">
          <ScrollReveal className="mb-6 flex justify-center">
            <motion.span
              whileHover={{ rotate: 45, scale: 1.08 }}
              transition={{ type: "spring", stiffness: 320, damping: 20 }}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-black"
            >
              <ArrowUpRight className="h-4 w-4" />
            </motion.span>
          </ScrollReveal>
          <p className="text-[26px] sm:text-[38px] lg:text-[44px] font-medium leading-[1.18] tracking-[-0.03em] text-black">
            {words.map((word, idx) => {
              const start = idx / words.length;
              const end = start + 1 / words.length;
              return (
                <RevealWord
                  key={`${word}-${idx}`}
                  word={word}
                  progress={scrollYProgress}
                  range={[start, end]}
                />
              );
            })}
          </p>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Landing Experience                                                    */
/* -------------------------------------------------------------------------- */
export function LandingSections({ stats }: { stats: LandingStats }) {
  const [activeChart, setActiveChart] = useState<0 | 1 | 2>(0);
  const heroFrameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroFrameRef,
    offset: ["start end", "end start"],
  });
  const frameY = useTransform(heroScroll, [0, 1], [18, -22]);
  const frameScale = useTransform(heroScroll, [0, 0.5, 1], [0.97, 1, 0.99]);

  return (
    <div className="bg-white">
      {/* 1. HERO BAND */}
      <section className="relative overflow-hidden bg-white pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-neutral-50 px-3.5 py-1.5 text-[12px] font-medium text-neutral-600"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-black animate-pulse" />
              <span>9-Phase DSA Master Sheet · {stats.totalProblems} Problems</span>
              <Link
                href="/dsa"
                className="ml-1 inline-flex items-center text-black hover:underline group"
              >
                Explore
                <ArrowRight className="ml-0.5 h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.06, ease: EASE }}
              className="text-[44px] sm:text-[64px] lg:text-[76px] font-semibold tracking-[-0.045em] leading-[1.02] text-black"
            >
              Master Your Engineering{" "}
              <span className="text-neutral-400">Potential</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.14, ease: EASE }}
              className="mx-auto mt-6 max-w-xl text-[15.5px] sm:text-[17px] leading-[1.6] text-neutral-500"
            >
              One platform. Everything a CSE student needs to learn core subjects,
              practice 502 curated DSA problems, and track real placement progress.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.22, ease: EASE }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <MagneticWrap>
                <Link
                  href="/dsa"
                  className="group inline-flex items-center gap-2 rounded-full bg-black px-6 py-3 text-[13.5px] font-medium text-white transition-all hover:bg-neutral-800 active:scale-[0.97]"
                >
                  Open DSA Sheet
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </MagneticWrap>
              <MagneticWrap strength={0.14}>
                <Link
                  href="/learn"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-3 text-[13.5px] font-medium text-black transition-all hover:border-black active:scale-[0.97]"
                >
                  Browse Core CS
                </Link>
              </MagneticWrap>
            </motion.div>
          </div>

          {/* Framed Dark Workspace Preview with scroll-linked parallax */}
          <div ref={heroFrameRef} className="mx-auto mt-14 max-w-[1040px]">
            <motion.div
              style={{ y: frameY, scale: frameScale }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.26, ease: EASE }}
              className="rounded-[24px] sm:rounded-[30px] border border-black/15 bg-[#080808] p-3 sm:p-5 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.35)]"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] px-3 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                </div>
                <span className="font-mono text-[11px] text-neutral-500">
                  theorem.dev / dashboard
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10.5px] text-neutral-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Dataset
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-white">
                <SpotlightCard className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#101010] p-5">
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-500">
                        Master Sheet Overview
                      </div>
                      <div className="mt-3 text-[40px] font-semibold tracking-[-0.04em] tabular-nums leading-none">
                        <AnimatedCounter value={stats.totalProblems} duration={1100} />
                        <span className="ml-2 text-[14px] font-normal text-neutral-500">
                          problems
                        </span>
                      </div>
                      <p className="mt-2.5 text-[12.5px] leading-relaxed text-neutral-400">
                        Preserved verbatim across 9 course phases, 5-level star
                        difficulty, and {stats.verifiedLinks} verified external links.
                      </p>
                    </div>
                    <div className="mt-6 grid grid-cols-2 gap-3 pt-4 border-t border-white/[0.07]">
                      <div>
                        <div className="text-[11px] text-neutral-500">Verified Links</div>
                        <div className="mt-1 text-[20px] font-semibold tabular-nums">
                          {stats.verifiedLinks}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-neutral-500">Flagged Review</div>
                        <div className="mt-1 text-[20px] font-semibold tabular-nums text-neutral-300">
                          {stats.missingLinks}
                        </div>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>

                <SpotlightCard className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#101010] p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-500">
                        Distribution by 5-Level Difficulty
                      </div>
                      <div className="text-[14px] font-medium text-white mt-0.5">
                        ★1 Very Easy → ★5 Very Hard
                      </div>
                    </div>
                    <Link
                      href="/dsa"
                      className="group text-[11.5px] text-neutral-400 hover:text-white inline-flex items-center gap-1 transition-colors"
                    >
                      Open
                      <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </div>
                  <HeroDifficultyChart data={stats.difficultyData} />
                </SpotlightCard>
              </div>
            </motion.div>
          </div>

          {/* Metrics Row */}
          <ScrollReveal className="mx-auto mt-16 max-w-4xl grid grid-cols-2 sm:grid-cols-4 gap-8 border-t border-black/[0.08] pt-10 text-center">
            {[
              { value: stats.totalProblems, label: "DSA Problems" },
              { value: stats.totalPhases, label: "Ordered Phases" },
              { value: stats.totalTopics, label: "Core Topics" },
              { value: 8, label: "CS Subjects" },
            ].map((item) => (
              <div key={item.label}>
                <div className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.04em] text-black">
                  <AnimatedCounter value={item.value} />
                </div>
                <div className="mt-1 text-[12.5px] font-medium text-neutral-500">
                  {item.label}
                </div>
              </div>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* 2. EDITORIAL WORD-BY-WORD REVEAL */}
      <EditorialStatement />

      {/* 3. FULL-BLEED OBSIDIAN MODULES SHOWCASE */}
      <section className="bg-[#050505] text-white py-24 sm:py-32">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-white/[0.1] pb-8 mb-12">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
                Our Ecosystem
              </span>
              <h2 className="mt-2 text-[34px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.08]">
                Four core engines.
                <br />
                <span className="text-neutral-500">One calm workspace.</span>
              </h2>
            </div>
            <Link
              href="/dsa"
              className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-neutral-300 hover:text-white transition-colors"
            >
              Start practicing
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                index: "01",
                title: "DSA Master Sheet",
                desc: "502 curated problems across 9 phases with 5-level star difficulty, platform detection, private markdown notes, and reversible completion.",
                href: "/dsa",
                cta: "Explore Problems",
                icon: Code2,
              },
              {
                index: "02",
                title: "Core CS Library",
                desc: "Structured study hubs for DBMS, Operating Systems, Computer Networks, OOPS, SQL, Architecture, SE, and Compiler Design.",
                href: "/learn",
                cta: "Open Library",
                icon: BookOpen,
              },
              {
                index: "03",
                title: "Interview Preparation",
                desc: "Frequently asked technical & HR questions with interview-ready answers, plus company tracks for TCS, Infosys, Accenture, Deloitte & more.",
                href: "/interview-preparation",
                cta: "Prepare Now",
                icon: Terminal,
              },
              {
                index: "04",
                title: "Structured Roadmaps",
                desc: "Ordered learning paths across DSA, Full Stack, Backend, AI/ML, Data Science, Cybersecurity, and Cloud Computing.",
                href: "/roadmaps",
                cta: "View Roadmaps",
                icon: MapIcon,
              },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <ScrollReveal key={card.index} delay={i * 0.07}>
                  <SpotlightCard className="h-full rounded-[24px] border border-white/[0.1] bg-[#0d0d0d] transition-colors duration-300 hover:border-white/25">
                    <Link
                      href={card.href}
                      className="group flex h-full flex-col justify-between p-8 sm:p-10"
                    >
                      <div className="flex items-start justify-between">
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.1] bg-white/[0.04] text-white transition-transform duration-300 group-hover:scale-105">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="font-mono text-[12px] text-neutral-500">
                          {card.index}
                        </span>
                      </div>
                      <div className="mt-12">
                        <h3 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.03em] text-white">
                          {card.title}
                        </h3>
                        <p className="mt-3 max-w-md text-[14px] leading-relaxed text-neutral-400">
                          {card.desc}
                        </p>
                        <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[12.5px] font-medium text-black transition-all group-hover:bg-neutral-200 active:scale-[0.97]">
                          {card.cta}
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </div>
                    </Link>
                  </SpotlightCard>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. ARCHITECTURE BENTO WITH CENTER THEOREM EMBLEM */}
      <section className="bg-[#050505] text-white pb-24 sm:pb-32">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <ScrollReveal className="relative rounded-[28px] border border-white/[0.1] bg-[#0a0a0a] dark-grid-surface p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
              <div className="space-y-5 flex flex-col justify-between">
                <SpotlightCard className="rounded-2xl border border-white/[0.08] bg-[#101010]/90 p-6">
                  <Layers className="h-5 w-5 text-neutral-300 mb-4" />
                  <h3 className="text-[17px] font-semibold tracking-[-0.02em]">
                    Dependency-Ordered Phases
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">
                    Multi-concept problems live under the later topic in the
                    course so you never hit premature prerequisites.
                  </p>
                  <div className="mt-5 text-right font-mono text-[11px] text-neutral-600">
                    01
                  </div>
                </SpotlightCard>
                <SpotlightCard className="rounded-2xl border border-white/[0.08] bg-[#101010]/90 p-6">
                  <Lock className="h-5 w-5 text-neutral-300 mb-4" />
                  <h3 className="text-[17px] font-semibold tracking-[-0.02em]">
                    Private Per-User Isolation
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">
                    Completed problems, revision tags, and markdown notes are
                    strictly isolated with PostgreSQL Row Level Security.
                  </p>
                  <div className="mt-5 text-right font-mono text-[11px] text-neutral-600">
                    03
                  </div>
                </SpotlightCard>
              </div>

              <SpotlightCard
                spotlightColor="rgba(255,255,255,0.12)"
                className="flex flex-col items-center justify-center rounded-[24px] border border-white/[0.15] bg-gradient-to-b from-[#161616] to-[#0b0b0b] p-10 text-center min-h-[260px]"
              >
                <motion.div
                  whileHover={{ scale: 1.06 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  className="flex flex-col items-center justify-center h-full"
                >
                  <TheoremLogo inverted showWordmark={false} className="scale-150 mb-6" />
                  <div className="text-[22px] font-semibold tracking-[-0.03em]">
                    THEOREM
                  </div>
                  <div className="mt-2 max-w-[200px] text-[12px] text-neutral-500">
                    Precision engineering platform for students who take fundamentals seriously.
                  </div>
                </motion.div>
              </SpotlightCard>

              <div className="space-y-5 flex flex-col justify-between">
                <SpotlightCard className="rounded-2xl border border-white/[0.08] bg-[#101010]/90 p-6">
                  <FileSpreadsheet className="h-5 w-5 text-neutral-300 mb-4" />
                  <h3 className="text-[17px] font-semibold tracking-[-0.02em]">
                    Reusable Excel Importer
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">
                    Forward-fills merged cells, extracts real hyperlink targets,
                    and flags missing URLs & duplicates before publishing.
                  </p>
                  <div className="mt-5 text-right font-mono text-[11px] text-neutral-600">
                    02
                  </div>
                </SpotlightCard>
                <SpotlightCard className="rounded-2xl border border-white/[0.08] bg-[#101010]/90 p-6">
                  <ShieldCheck className="h-5 w-5 text-neutral-300 mb-4" />
                  <h3 className="text-[17px] font-semibold tracking-[-0.02em]">
                    Zero Fabricated Data
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">
                    Missing links stay flagged for administrator review. Legacy
                    Excel status values never leak into new user accounts.
                  </p>
                  <div className="mt-5 text-right font-mono text-[11px] text-neutral-600">
                    04
                  </div>
                </SpotlightCard>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 5. BIG TYPOGRAPHIC COUNTER BAND */}
      <section className="bg-[#050505] text-white py-24 sm:py-32 border-t border-white/[0.06]">
        <ScrollReveal className="mx-auto max-w-[1280px] px-5 sm:px-8 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1 text-[11.5px] font-medium text-neutral-300 mb-6">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Verified Source Workbook
          </div>
          <h2 className="text-[28px] sm:text-[36px] font-medium tracking-[-0.03em] text-neutral-300">
            Every Problem. Mapped & Ordered.
          </h2>
          <div className="my-6 text-[96px] sm:text-[152px] lg:text-[184px] font-semibold tracking-[-0.055em] leading-[0.9] bg-gradient-to-b from-white via-neutral-200 to-neutral-600 bg-clip-text text-transparent">
            <AnimatedCounter value={stats.totalProblems} duration={1500} />
          </div>
          <p className="mx-auto max-w-md text-[14px] text-neutral-400 leading-relaxed">
            Extracted directly from <span className="font-mono text-neutral-200">DSA_Master_Sheet.xlsx</span> with{" "}
            {stats.verifiedLinks} live hyperlink targets and {stats.missingLinks} flagged entries for review.
          </p>
          <div className="mt-8">
            <MagneticWrap>
              <Link
                href="/dsa"
                className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[13.5px] font-medium text-black transition-all hover:bg-neutral-200 active:scale-[0.97]"
              >
                Launch DSA Workspace
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </MagneticWrap>
          </div>
        </ScrollReveal>
      </section>

      {/* 6. INTERACTIVE ANALYTICS STRIP (Lazy-Loaded Real Charts) */}
      <section className="bg-[#050505] text-white pb-28 sm:pb-36">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <ScrollReveal className="lg:col-span-4 lg:sticky lg:top-24">
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
                Why THEOREM
              </span>
              <h2 className="mt-3 text-[32px] sm:text-[38px] font-semibold tracking-[-0.035em] leading-[1.1]">
                Built for measurable placement growth.
              </h2>
              <p className="mt-4 text-[14px] leading-relaxed text-neutral-400">
                Inspect your exact difficulty curve, phase coverage, and platform
                distribution backed directly by the workbook dataset.
              </p>
              <Link
                href="/dashboard"
                className="group mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13px] font-medium text-black hover:bg-neutral-200 transition-colors"
              >
                Open Dashboard
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </ScrollReveal>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  id: 0 as const,
                  title: "5-Level Difficulty",
                  metric: "37.3%",
                  sub: "Level 3 (Medium) interview core — 187 problems",
                  chart: (
                    <AnalyticsMiniChart
                      type="bar"
                      data={stats.difficultyData}
                      color="#ffffff"
                    />
                  ),
                },
                {
                  id: 1 as const,
                  title: "Phase Distribution",
                  metric: "9 Phases",
                  sub: "From Arrays & Strings to Graphs & DP",
                  chart: (
                    <AnalyticsMiniChart
                      type="area"
                      data={stats.phaseData}
                      xKey="short"
                      color="#ffffff"
                    />
                  ),
                },
                {
                  id: 2 as const,
                  title: "External Platforms",
                  metric: `${stats.verifiedLinks} Links`,
                  sub: "LeetCode, GeeksforGeeks, CSES, HackerRank",
                  chart: (
                    <AnalyticsMiniChart
                      type="bar"
                      data={stats.platformData.slice(0, 4)}
                      color="#a3a3a3"
                    />
                  ),
                },
              ].map((panel) => {
                const isSelected = activeChart === panel.id;
                return (
                  <motion.button
                    key={panel.id}
                    type="button"
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                    onMouseEnter={() => setActiveChart(panel.id)}
                    onClick={() => setActiveChart(panel.id)}
                    className={`text-left rounded-2xl border p-5 transition-colors duration-300 cursor-pointer flex flex-col justify-between min-h-[300px] ${
                      isSelected
                        ? "border-white/30 bg-[#141414]"
                        : "border-white/[0.08] bg-[#0b0b0b] opacity-80 hover:opacity-100"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-medium text-neutral-400">
                          {panel.title}
                        </span>
                        <span className="font-mono text-[11px] text-neutral-600">
                          0{panel.id + 1}
                        </span>
                      </div>
                      <div className="mt-4 text-[26px] font-semibold tracking-[-0.03em] tabular-nums">
                        {panel.metric}
                      </div>
                      <p className="mt-1.5 text-[12px] text-neutral-500 leading-relaxed">
                        {panel.sub}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-white/[0.06]">
                      {panel.chart}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. LIGHT EDITORIAL CLOSING CTA */}
      <section className="bg-white light-diagonal-surface py-28 sm:py-36">
        <ScrollReveal className="mx-auto max-w-[1280px] px-5 sm:px-8 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1 text-[11.5px] font-medium text-neutral-600 mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            Ready for Placements
          </div>
          <h2 className="mx-auto max-w-2xl text-[38px] sm:text-[54px] font-semibold tracking-[-0.04em] leading-[1.06] text-black">
            Stay Ahead in Engineering{" "}
            <span className="text-neutral-400">with THEOREM</span>
          </h2>
          <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-neutral-500">
            Start solving immediately as a guest, or connect your account to save
            private progress, notes, bookmarks, and revision streaks.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <MagneticWrap>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-black px-7 py-3 text-[13.5px] font-medium text-white transition-all hover:bg-neutral-800 active:scale-[0.97]"
              >
                Create Account
              </Link>
            </MagneticWrap>
            <MagneticWrap strength={0.14}>
              <Link
                href="/dsa"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-7 py-3 text-[13.5px] font-medium text-black transition-all hover:border-black active:scale-[0.97]"
              >
                Browse 502 Problems
              </Link>
            </MagneticWrap>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
