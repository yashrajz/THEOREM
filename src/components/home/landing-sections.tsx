"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useInView,
  useMotionValueEvent,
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

const AnalyticsMiniChart = dynamic(
  () => import("@/components/home/lazy-charts").then((m) => m.AnalyticsMiniChart),
  { ssr: false, loading: () => <ChartSkeleton height={130} dark /> }
);

const EASE = [0.16, 1, 0.3, 1] as const;

interface PreviewProblem {
  sr_no: number;
  name: string;
  topic: string;
  subtopic: string;
  difficulty: number | null;
  platform: string;
}

interface LandingStats {
  totalProblems: number;
  totalPhases: number;
  totalTopics: number;
  verifiedLinks: number;
  missingLinks: number;
  previewProblems: PreviewProblem[];
  difficultyData: { name: string; count: number; level: number }[];
  phaseData: { name: string; count: number; short: string }[];
  platformData: { name: string; count: number }[];
}

const TARGET_COMPANIES = [
  "TCS",
  "INFOSYS",
  "ACCENTURE",
  "COGNIZANT",
  "WIPRO",
  "DELOITTE",
  "LTIMINDTREE",
  "CAPGEMINI",
  "GOOGLE",
  "MICROSOFT",
  "AMAZON",
  "ATLASSIAN",
  "ADOBE",
  "ORACLE",
  "IBM",
  "CISCO",
];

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
    desc: "Frequently asked technical & HR questions with interview-ready answers, plus company-specific tracks for TCS, Infosys, Accenture, Deloitte, and more.",
    href: "/interview-preparation",
    cta: "Prepare Now",
    icon: Terminal,
    stat: "8 company tracks",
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

/* -------------------------------------------------------------------------- */
/* Animated Number Counter                                                    */
/* -------------------------------------------------------------------------- */
function AnimatedCounter({
  value,
  duration = 1100,
}: {
  value: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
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
/* Scroll-linked 3D MacBook Pro with Visible Keyboard & Dark DSA List         */
/* -------------------------------------------------------------------------- */
const KEY_ROWS = [
  ["esc", "", "", "", "", "", "", "", "", "", "", "", ""],
  ["~", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "del"],
  ["tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\"],
  ["caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "return"],
  ["shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "shift"],
  ["fn", "ctrl", "opt", "cmd", "space", "cmd", "opt", "←↕→"],
];

function HeroLaptopShowcase({ stats }: { stats: LandingStats }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.9", "end 0.15"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.35 });

  // Screen opens smoothly upright & stays cleanly inside viewport margins (never touches edges)
  const lidRotateX = useTransform(smooth, [0, 0.52, 1], [16, 0, -2]);
  const lidScale = useTransform(smooth, [0, 0.5, 1], [0.94, 1, 0.97]);
  const screenY = useTransform(smooth, [0, 1], [16, -16]);
  const deckRotateX = useTransform(smooth, [0, 0.55, 1], [52, 72, 86]);
  const deckOpacity = useTransform(smooth, [0, 0.7, 1], [1, 0.65, 0.2]);

  return (
    <div
      ref={containerRef}
      className="mx-auto mt-12 sm:mt-16 w-full max-w-[940px] px-4 sm:px-8"
      style={{ perspective: "1800px" }}
    >
      <motion.div
        style={{ y: screenY, scale: lidScale, transformStyle: "preserve-3d" }}
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.16, ease: EASE }}
        className="will-change-transform"
      >
        {/* MacBook Pro Space-Gray Screen Lid */}
        <motion.div
          style={{ rotateX: lidRotateX, transformOrigin: "50% 100%" }}
          className="relative mx-auto w-full rounded-t-[20px] sm:rounded-t-[26px] border-[2px] border-[#4b4f56] bg-[#08080a] p-2 sm:p-3.5 pb-2.5 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.48)]"
        >
          {/* MacBook Notch / Camera */}
          <div className="mb-2 flex justify-center">
            <div className="flex h-3.5 w-24 items-center justify-center rounded-b-lg bg-black border border-t-0 border-white/[0.06]">
              <span className="h-1.5 w-1.5 rounded-full bg-neutral-700" />
            </div>
          </div>

          {/* Dark-mode THEOREM DSA Master Sheet Screen */}
          <div className="overflow-hidden rounded-[14px] sm:rounded-[18px] border border-white/[0.1] bg-[#0b0b0b] text-white">
            {/* Top App Bar */}
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#101010] px-4 py-2.5">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                </div>
                <span className="h-3.5 w-[1px] bg-white/10 hidden sm:inline-block" />
                <span className="text-[11.5px] font-semibold tracking-[-0.01em] text-white">
                  THEOREM
                </span>
                <span className="hidden sm:inline-block font-mono text-[11px] text-neutral-500">
                  /dsa · Master Sheet
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="hidden sm:inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-neutral-300 tabular-nums">
                  {stats.totalProblems} Problems · 9 Phases
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] text-neutral-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              </div>
            </div>

            {/* Body: Sidebar + Dark DSA Table */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Compact Dark Sidebar */}
              <div className="hidden lg:flex lg:col-span-3 flex-col justify-between border-r border-white/[0.07] bg-[#0e0e0e] p-4">
                <div className="space-y-4">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.1em] text-neutral-500 mb-2">
                      Course Phases
                    </div>
                    <div className="space-y-1 text-[11.5px]">
                      {[
                        { label: "P1 · Fundamentals", count: 64, active: true },
                        { label: "P2 · Binary Search", count: 37 },
                        { label: "P3 · Recursion & Sort", count: 19 },
                        { label: "P5 · Linear DS", count: 81 },
                        { label: "P6 · Trees & Tries", count: 57 },
                        { label: "P8 · Greedy & Graphs", count: 77 },
                        { label: "P9 · Backtracking & DP", count: 77 },
                      ].map((ph) => (
                        <div
                          key={ph.label}
                          className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 ${
                            ph.active
                              ? "bg-white text-black font-medium"
                              : "text-neutral-400 hover:bg-white/[0.04]"
                          }`}
                        >
                          <span className="truncate">{ph.label}</span>
                          <span className={`font-mono text-[10px] tabular-nums ${ph.active ? "text-black/70" : "text-neutral-600"}`}>
                            {ph.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-white/[0.07]">
                  <div className="text-[10px] uppercase tracking-[0.08em] text-neutral-500">
                    Difficulty Scale
                  </div>
                  <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-neutral-400">
                    <span>★1 Very Easy</span>
                    <span>★5 Hard</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-[62%] rounded-full bg-gradient-to-r from-neutral-500 to-white" />
                  </div>
                </div>
              </div>

              {/* Dark DSA Question List Table */}
              <div className="lg:col-span-9 p-3 sm:p-4 overflow-hidden">
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="text-[12px] font-medium text-neutral-200">
                    Phase 1 — Fundamentals & Linear Data Structures
                  </div>
                  <Link
                    href="/dsa"
                    className="group inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-[10.5px] font-medium text-white hover:bg-white hover:text-black transition-colors"
                  >
                    Open Full Sheet
                    <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>

                <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0a0a0a]">
                  <table className="w-full text-left border-collapse text-[12px]">
                    <thead>
                      <tr className="border-b border-white/[0.07] bg-white/[0.02] text-[10px] font-medium uppercase tracking-[0.08em] text-neutral-500">
                        <th className="py-2.5 pl-3 pr-2 w-8">Done</th>
                        <th className="py-2.5 px-2 w-9">#</th>
                        <th className="py-2.5 px-2">Problem Name</th>
                        <th className="py-2.5 px-2 hidden sm:table-cell">Topic</th>
                        <th className="py-2.5 px-2">Difficulty</th>
                        <th className="py-2.5 px-2 hidden md:table-cell">Platform</th>
                        <th className="py-2.5 pl-2 pr-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {stats.previewProblems.map((prob, idx) => {
                        const checked = idx < 2;
                        const level = prob.difficulty || 1;
                        return (
                          <tr
                            key={prob.sr_no}
                            className="hover:bg-white/[0.03] transition-colors"
                          >
                            <td className="py-2.5 pl-3 pr-2">
                              <span
                                className={`inline-flex h-4 w-4 items-center justify-center rounded-[4px] border ${
                                  checked
                                    ? "border-white bg-white text-black"
                                    : "border-white/25 bg-transparent"
                                }`}
                              >
                                {checked && <CheckCircle2 className="h-3 w-3" />}
                              </span>
                            </td>
                            <td className="py-2.5 px-2 font-mono text-[11px] text-neutral-500 tabular-nums">
                              {prob.sr_no}
                            </td>
                            <td
                              className={`py-2.5 px-2 font-medium truncate max-w-[180px] sm:max-w-[260px] ${
                                checked ? "text-neutral-500 line-through" : "text-neutral-100"
                              }`}
                            >
                              {prob.name}
                            </td>
                            <td className="py-2.5 px-2 hidden sm:table-cell text-neutral-400">
                              <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[10.5px]">
                                {prob.topic}
                              </span>
                            </td>
                            <td className="py-2.5 px-2 whitespace-nowrap font-mono text-[11px] tracking-[0.04em]">
                              <span className="text-white">{"★".repeat(level)}</span>
                              <span className="text-neutral-700">{"★".repeat(5 - level)}</span>
                            </td>
                            <td className="py-2.5 px-2 hidden md:table-cell text-[10.5px] text-neutral-400">
                              {prob.platform}
                            </td>
                            <td className="py-2.5 pl-2 pr-3 text-right">
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[10.5px] font-medium text-white">
                                Solve
                                <ArrowUpRight className="h-2.5 w-2.5" />
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Space-Gray Hinge Bar */}
        <div className="mx-auto h-2.5 w-[90%] rounded-b-sm bg-gradient-to-b from-[#2f3237] via-[#1c1e22] to-[#3f434a] border-x border-[#2c2f34]" />

        {/* Visible 3D MacBook Pro Space-Gray Aluminum Keyboard Deck */}
        <motion.div
          style={{
            rotateX: deckRotateX,
            opacity: deckOpacity,
            transformOrigin: "50% 0%",
          }}
          className="relative mx-auto w-full rounded-b-[24px] border border-[#5a5e65] bg-gradient-to-b from-[#a2a6ad] via-[#8a8e95] to-[#6f737a] px-5 sm:px-12 pt-4 pb-6 shadow-[0_32px_65px_-16px_rgba(0,0,0,0.38)]"
        >
          {/* Speaker Grilles + Deep Recessed Keyboard Well */}
          <div className="grid grid-cols-12 gap-3 items-stretch">
            <div className="hidden sm:block col-span-1 rounded-lg bg-[radial-gradient(#26282b_0.95px,transparent_0.95px)] [background-size:4px_4px] opacity-45" />

            <div className="col-span-12 sm:col-span-10 rounded-xl border border-black/40 bg-[#0a0a0c] p-2 sm:p-2.5 space-y-1.5 shadow-[inset_0_2px_10px_rgba(0,0,0,0.75)]">
              {KEY_ROWS.map((row, rIdx) => (
                <div key={rIdx} className="flex gap-1 sm:gap-1.5">
                  {row.map((key, kIdx) => {
                    const isSpace = key === "space";
                    const isWide = ["tab", "caps", "shift", "return", "del", "cmd"].includes(key);
                    return (
                      <div
                        key={`${rIdx}-${kIdx}`}
                        className={`flex items-center justify-center rounded-[5px] border border-white/[0.06] bg-gradient-to-b from-[#1a1a1d] to-[#0c0c0e] text-[6.5px] sm:text-[8px] font-medium text-neutral-500 shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_1px_2px_rgba(0,0,0,0.9)] select-none ${
                          rIdx === 0 ? "h-3.5 sm:h-4.5" : "h-5 sm:h-7"
                        } ${
                          isSpace ? "flex-[5.5]" : isWide ? "flex-[1.65]" : "flex-1"
                        }`}
                      >
                        {isSpace ? "" : key}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="hidden sm:block col-span-1 rounded-lg bg-[radial-gradient(#26282b_0.95px,transparent_0.95px)] [background-size:4px_4px] opacity-45" />
          </div>

          {/* Force Touch Trackpad */}
          <div className="mx-auto mt-3.5 h-14 sm:h-18 w-[34%] rounded-xl border border-black/25 bg-gradient-to-b from-[#81858c] to-[#74787f] shadow-[inset_0_1px_4px_rgba(0,0,0,0.22)]" />

          {/* Subtle thumb notch */}
          <div className="mx-auto mt-2.5 h-1 w-20 rounded-full bg-black/25" />
        </motion.div>

        {/* Ground Shadow */}
        <div className="mx-auto -mt-2 h-6 w-[84%] rounded-full bg-black/20 blur-2xl" />
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scroll-linked Word Reveal (signature AlphaLedger narrative)                */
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
    offset: ["start 0.85", "end 0.42"],
  });

  const text =
    "THEOREM unifies engineering preparation with architectural precision. Solve curated DSA problems across nine ordered phases, master core computer science subjects, capture private notes, and measure every step toward placement readiness.";
  const words = text.split(" ");

  return (
    <section className="bg-white py-24 sm:py-32">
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
/* Pinned Horizontal Scroll Deck — "One platform. Four ways in."              */
/* -------------------------------------------------------------------------- */
function HorizontalFourWays() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 130, damping: 26, mass: 0.3 });
  // Ensure card 04 (Structured Roadmaps) lands cleanly in full view before unpinning
  const x = useTransform(smooth, [0, 0.88, 1], ["0%", "-68%", "-68%"]);
  const barScale = useTransform(smooth, [0, 0.88, 1], [0.18, 1, 1]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#050505] text-white h-[340vh] hidden md:block"
    >
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="mx-auto w-full max-w-[1280px] px-8 mb-10 flex items-end justify-between">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500">
              Our Platform
            </span>
            <h2 className="mt-2 text-[44px] lg:text-[54px] font-semibold tracking-[-0.04em] leading-[1.04]">
              One platform.{" "}
              <span className="text-neutral-500">Four ways in.</span>
            </h2>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-neutral-500">
              Scroll horizontally →
            </span>
            <div className="h-[2px] w-40 rounded-full bg-white/15 overflow-hidden">
              <motion.div
                style={{ scaleX: barScale, transformOrigin: "0% 50%" }}
                className="h-full w-full bg-white"
              />
            </div>
          </div>
        </div>

        <motion.div
          style={{ x }}
          className="flex gap-6 pl-8 lg:pl-[max(2rem,calc((100vw-1280px)/2+2rem))] pr-[28vw] will-change-transform"
        >
          {WAYS_IN.map((card) => {
            const Icon = card.icon;
            return (
              <SpotlightCard
                key={card.index}
                className="w-[460px] lg:w-[540px] shrink-0 rounded-[28px] border border-white/[0.12] bg-[#0e0e0e] transition-colors duration-300 hover:border-white/30"
              >
                <Link
                  href={card.href}
                  className="group flex h-[380px] flex-col justify-between p-9"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/[0.12] bg-white/[0.05] text-white transition-transform duration-300 group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-neutral-300">
                        {card.tag}
                      </span>
                    </div>
                    <span className="font-mono text-[12px] text-neutral-500">
                      {card.index} / 04
                    </span>
                  </div>

                  <div>
                    <h3 className="text-[32px] font-semibold tracking-[-0.03em] text-white">
                      {card.title}
                    </h3>
                    <p className="mt-3 text-[14.5px] leading-relaxed text-neutral-400">
                      {card.desc}
                    </p>
                    <div className="mt-7 flex items-center justify-between pt-5 border-t border-white/[0.08]">
                      <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-[12.5px] font-medium text-black transition-all group-hover:bg-neutral-200">
                        {card.cta}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                      <span className="font-mono text-[11.5px] text-neutral-500">
                        {card.stat}
                      </span>
                    </div>
                  </div>
                </Link>
              </SpotlightCard>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

/* Mobile fallback stack for "One platform. Four ways in." */
function MobileFourWays() {
  return (
    <section className="md:hidden bg-[#050505] text-white py-20 px-5 space-y-5">
      <div>
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
          Our Platform
        </span>
        <h2 className="mt-2 text-[32px] font-semibold tracking-[-0.035em]">
          One platform. <span className="text-neutral-500">Four ways in.</span>
        </h2>
      </div>
      {WAYS_IN.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.index}
            href={card.href}
            className="block rounded-[24px] border border-white/[0.12] bg-[#0e0e0e] p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <Icon className="h-5 w-5 text-white" />
              <span className="font-mono text-[11px] text-neutral-500">{card.index} / 04</span>
            </div>
            <h3 className="text-[22px] font-semibold tracking-[-0.03em]">{card.title}</h3>
            <p className="mt-2 text-[13.5px] text-neutral-400 leading-relaxed">{card.desc}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[12px] font-medium text-black">
              {card.cta} <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        );
      })}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Systems Designed for Focus (cohesive 4-card grid, zero ugly scrollbar)     */
/* -------------------------------------------------------------------------- */
function FocusSection() {
  return (
    <section className="bg-white dark:bg-[#050505] py-24 sm:py-28 border-t border-black/[0.06] dark:border-white/[0.08]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
              Built for Engineers
            </span>
            <h2 className="mt-2 text-[32px] sm:text-[42px] font-semibold tracking-[-0.035em] leading-[1.08] text-black dark:text-white">
              Designed for Deep Focus
            </h2>
          </div>
          <p className="max-w-sm text-[14px] text-neutral-500 dark:text-neutral-400">
            Every detail removes friction so your energy stays on solving problems, not managing tabs.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FOCUS_PILLARS.map((item, idx) => (
            <ScrollReveal key={item.index} delay={idx * 0.06}>
              <Link
                href={item.href}
                className="group flex h-full flex-col justify-between rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-neutral-50/70 dark:bg-[#0e0e0e] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-black dark:hover:border-white/30 hover:bg-white dark:hover:bg-[#141414]"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-[11px] text-neutral-400">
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
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Auto-Highlighting "Why THEOREM" Analytics Strip on Scroll                  */
/* -------------------------------------------------------------------------- */
function WhyTheoremSection({ stats }: { stats: LandingStats }) {
  const [activeChart, setActiveChart] = useState<0 | 1 | 2>(0);
  const stripRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stripRef,
    offset: ["start 0.72", "end 0.35"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest < 0.34) setActiveChart(0);
    else if (latest < 0.67) setActiveChart(1);
    else setActiveChart(2);
  });

  const cards = [
    {
      id: 0 as const,
      title: "5-Level Difficulty",
      metric: "★1 → ★5",
      sub: "Smooth progression from syntax fundamentals to FAANG-level interview problems.",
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
      title: "Ordered Phases",
      metric: `${stats.totalPhases} Phases`,
      sub: "No random hopping — advance cleanly from Arrays & Strings to Graphs & DP.",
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
      title: "Top Platforms",
      metric: "All-in-One",
      sub: "Jump straight into LeetCode, GeeksforGeeks, HackerRank, and CSES from one sheet.",
      chart: (
        <AnalyticsMiniChart
          type="bar"
          data={stats.platformData.slice(0, 4)}
          color="#a3a3a3"
        />
      ),
    },
  ];

  return (
    <section ref={stripRef} className="bg-[#050505] text-white pb-28 sm:pb-36">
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
              Every problem is structured, difficulty-rated, and tracked privately so you always know what to solve next.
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
            {cards.map((panel) => {
              const isSelected = activeChart === panel.id;
              return (
                <motion.button
                  key={panel.id}
                  type="button"
                  animate={{
                    y: isSelected ? -6 : 0,
                    opacity: isSelected ? 1 : 0.62,
                  }}
                  transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  onMouseEnter={() => setActiveChart(panel.id)}
                  onClick={() => setActiveChart(panel.id)}
                  className={`text-left rounded-2xl border p-5 transition-colors duration-300 cursor-pointer flex flex-col justify-between min-h-[300px] ${
                    isSelected
                      ? "border-white/35 bg-[#161616] shadow-[0_20px_50px_-20px_rgba(255,255,255,0.08)]"
                      : "border-white/[0.08] bg-[#0b0b0b] hover:opacity-100"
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
  );
}

/* -------------------------------------------------------------------------- */
/* Main Landing Experience                                                    */
/* -------------------------------------------------------------------------- */
export function LandingSections({ stats }: { stats: LandingStats }) {
  return (
    <div className="bg-white dark:bg-[#050505]">
      {/* 1. HERO BAND + 3D SCROLL-OPENING LAPTOP */}
      <section className="relative overflow-hidden bg-white dark:bg-[#050505] pt-14 pb-20 sm:pt-20 sm:pb-24">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/[0.08] dark:border-white/15 bg-neutral-50 dark:bg-white/5 px-3.5 py-1.5 text-[12px] font-medium text-neutral-600 dark:text-neutral-300"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-black dark:bg-white animate-pulse" />
              <span>{stats.totalPhases}-Phase DSA Sheet · {stats.totalProblems} Problems</span>
              <Link
                href="/dsa"
                className="ml-1 inline-flex items-center text-black dark:text-white hover:underline group"
              >
                Explore
                <ArrowRight className="ml-0.5 h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease: EASE }}
              className="text-[44px] sm:text-[66px] lg:text-[78px] font-semibold tracking-[-0.045em] leading-[1.01] text-black dark:text-white"
            >
              Master Your Engineering{" "}
              <span className="text-neutral-400">Potential</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
              className="mx-auto mt-6 max-w-xl text-[15.5px] sm:text-[17px] leading-[1.6] text-neutral-500 dark:text-neutral-400"
            >
              One platform. Everything a CSE student needs to learn core subjects,
              practice {stats.totalProblems} curated DSA problems, and track real placement progress.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18, ease: EASE }}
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

          <HeroLaptopShowcase stats={stats} />

          {/* Clean Borderless Numerical Social Proof (replaces heavy black rectangle) */}
          <ScrollReveal className="mx-auto mt-16 max-w-5xl border-y border-black/[0.08] py-10 grid grid-cols-2 sm:grid-cols-4 divide-x-0 sm:divide-x divide-black/[0.08] gap-y-8 text-center">
            {[
              { value: stats.totalProblems, label: "Curated Problems" },
              { value: stats.totalPhases, label: "Ordered Phases" },
              { value: stats.totalTopics, label: "Core Topics" },
              { value: 8, label: "CS Subjects" },
            ].map((item) => (
              <div key={item.label} className="px-4">
                <div className="text-[48px] sm:text-[60px] lg:text-[68px] font-bold tracking-[-0.055em] leading-[0.95] bg-gradient-to-b from-black via-neutral-700 to-neutral-400 bg-clip-text text-transparent">
                  <AnimatedCounter value={item.value} />
                </div>
                <div className="mt-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500">
                  {item.label}
                </div>
              </div>
            ))}
          </ScrollReveal>

          {/* Infinite Seamless Horizontal Company Marquee */}
          <div className="mx-auto mt-12 max-w-6xl">
            <div className="text-center text-[10.5px] font-medium uppercase tracking-[0.16em] text-neutral-400 mb-6">
              Placement Preparation Tracks For Engineers Targeting
            </div>
            <div className="relative overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
              <div className="animate-theorem-marquee flex items-center gap-12 sm:gap-16">
                {[...TARGET_COMPANIES, ...TARGET_COMPANIES].map((company, idx) => (
                  <span
                    key={`${company}-${idx}`}
                    className="shrink-0 text-[14px] sm:text-[15px] font-semibold tracking-[0.16em] text-neutral-400 hover:text-black transition-colors select-none"
                  >
                    {company}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EDITORIAL WORD-BY-WORD REVEAL */}
      <EditorialStatement />

      {/* 3. PINNED HORIZONTAL SCROLL — "One platform. Four ways in." */}
      <HorizontalFourWays />
      <MobileFourWays />

      {/* 4. ARCHITECTURE BENTO WITH CENTER THEOREM EMBLEM */}
      <section className="bg-[#050505] text-white py-24 sm:py-28">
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
            Curated & Ordered Roadmap
          </div>
          <h2 className="text-[28px] sm:text-[36px] font-medium tracking-[-0.03em] text-neutral-300">
            Every Problem. Mapped & Ordered.
          </h2>
          <div className="my-6 text-[96px] sm:text-[152px] lg:text-[184px] font-semibold tracking-[-0.055em] leading-[0.9] bg-gradient-to-b from-white via-neutral-200 to-neutral-600 bg-clip-text text-transparent">
            <AnimatedCounter value={stats.totalProblems} duration={1300} />
          </div>
          <p className="mx-auto max-w-md text-[14px] text-neutral-400 leading-relaxed">
            Progress through {stats.totalPhases} structured phases designed to take you from fundamentals to placement-ready mastery.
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

      {/* 6. AUTO-HIGHLIGHTING "Why THEOREM" ANALYTICS STRIP */}
      <WhyTheoremSection stats={stats} />

      {/* 7. COHESIVE FOCUS GRID */}
      <FocusSection />

      {/* 8. LIGHT EDITORIAL CLOSING CTA */}
      <section className="bg-white dark:bg-[#050505] light-diagonal-surface py-28 sm:py-36">
        <ScrollReveal className="mx-auto max-w-[1280px] px-5 sm:px-8 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 dark:border-white/15 bg-white dark:bg-white/5 px-3.5 py-1 text-[11.5px] font-medium text-neutral-600 dark:text-neutral-300 mb-6">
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
            <MagneticWrap>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-black dark:bg-white px-7 py-3 text-[13.5px] font-medium text-white dark:text-black transition-all hover:bg-neutral-800 dark:hover:bg-neutral-200 active:scale-[0.97]"
              >
                Create Account
              </Link>
            </MagneticWrap>
            <MagneticWrap strength={0.14}>
              <Link
                href="/dsa"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 dark:border-white/20 bg-white dark:bg-transparent px-7 py-3 text-[13.5px] font-medium text-black dark:text-white transition-all hover:border-black dark:hover:border-white active:scale-[0.97]"
              >
                Browse {stats.totalProblems} Problems
              </Link>
            </MagneticWrap>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
