"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Lock,
  ArrowRight,
  Target,
  Flame,
  Layers,
  CheckCircle2,
  Bookmark,
  FileText,
  Save,
  TrendingDown,
  Code2,
  BookOpen,
  Terminal,
  Map as MapIcon,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { useAuth } from "@/components/providers/auth-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface PhaseMeta {
  order: number;
  name: string;
  short: string;
  total: number;
  slug: string;
}

interface TopicMeta {
  name: string;
  slug: string;
  total: number;
}

interface DifficultyMeta {
  level: number;
  name: string;
  total: number;
}

interface DashboardProps {
  totalProblems: number;
  totalPhases: number;
  totalTopics: number;
  difficultyMeta: DifficultyMeta[];
  phaseMeta: PhaseMeta[];
  topicMeta: TopicMeta[];
  problemMetaMap: Record<
    string,
    { title: string; topic: string; phaseOrder: number; difficulty: number | null }
  >;
}

interface SolvedEntry {
  slug: string;
  solved_at: string | null;
}

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function DashboardClient({
  totalProblems,
  totalPhases,
  totalTopics,
  difficultyMeta,
  phaseMeta,
  topicMeta,
  problemMetaMap,
}: DashboardProps) {
  const { user, isConfigured } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [loading, setLoading] = useState(false);
  const [solvedEntries, setSolvedEntries] = useState<SolvedEntry[]>([]);
  const [bookmarkCount, setBookmarkCount] = useState(0);
  const [noteCount, setNoteCount] = useState(0);
  const [dailyTarget, setDailyTarget] = useState(3);
  const [weeklyTarget, setWeeklyTarget] = useState(15);
  const [savingGoals, setSavingGoals] = useState(false);

  useEffect(() => {
    if (!user) {
      setSolvedEntries([]);
      setBookmarkCount(0);
      setNoteCount(0);
      return;
    }

    let cancelled = false;
    async function load() {
      const sb = createClient();
      if (!sb || !user) return;
      setLoading(true);
      try {
        const [
          { data: dbProblems },
          { data: progressRows },
          { count: bmCount },
          { count: nCount },
          { data: goalsRow },
        ] = await Promise.all([
          sb.from("problems").select("id, slug"),
          sb
            .from("user_progress")
            .select("problem_id, is_solved, solved_at")
            .eq("user_id", user.id)
            .eq("is_solved", true),
          sb
            .from("bookmarks")
            .select("id", { count: "exact", head: true })
            .eq("user_id", user.id),
          sb
            .from("user_notes")
            .select("id", { count: "exact", head: true })
            .eq("user_id", user.id),
          sb
            .from("user_goals")
            .select("daily_problem_target, weekly_learning_target")
            .eq("user_id", user.id)
            .maybeSingle(),
        ]);

        if (cancelled) return;

        const idToSlug: Record<string, string> = {};
        for (const p of dbProblems || []) {
          idToSlug[p.id] = p.slug;
        }

        const solved: SolvedEntry[] = [];
        for (const r of progressRows || []) {
          const slug = idToSlug[r.problem_id];
          if (slug) {
            solved.push({ slug, solved_at: r.solved_at || null });
          }
        }
        setSolvedEntries(solved);
        setBookmarkCount(bmCount || 0);
        setNoteCount(nCount || 0);

        if (goalsRow) {
          setDailyTarget(goalsRow.daily_problem_target || 3);
          setWeeklyTarget(goalsRow.weekly_learning_target || 15);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleSaveGoals = async () => {
    if (!user) return;
    const sb = createClient();
    if (!sb) return;
    setSavingGoals(true);
    try {
      const { error } = await sb.from("user_goals").upsert(
        {
          user_id: user.id,
          daily_problem_target: Math.max(1, Math.min(50, dailyTarget)),
          weekly_learning_target: Math.max(1, Math.min(200, weeklyTarget)),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );
      if (error) throw error;
      toast.success("Goals saved to your profile");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save goals");
    } finally {
      setSavingGoals(false);
    }
  };

  // Real derived analytics from solvedEntries
  const analytics = useMemo(() => {
    const solvedCount = solvedEntries.length;
    const completionPct =
      totalProblems > 0 ? Math.round((solvedCount / totalProblems) * 1000) / 10 : 0;

    const diffSolved: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    const phaseSolved: Record<number, number> = {};
    const topicSolved: Record<string, number> = {};
    const dateCounts: Record<string, number> = {};

    for (const entry of solvedEntries) {
      const meta = problemMetaMap[entry.slug];
      if (meta) {
        if (meta.difficulty) diffSolved[meta.difficulty] = (diffSolved[meta.difficulty] || 0) + 1;
        phaseSolved[meta.phaseOrder] = (phaseSolved[meta.phaseOrder] || 0) + 1;
        topicSolved[meta.topic] = (topicSolved[meta.topic] || 0) + 1;
      }
      if (entry.solved_at) {
        const key = toDateKey(new Date(entry.solved_at));
        dateCounts[key] = (dateCounts[key] || 0) + 1;
      }
    }

    // Current streak (consecutive days ending today or yesterday)
    let streak = 0;
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);
    if (!dateCounts[toDateKey(cursor)]) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (dateCounts[toDateKey(cursor)]) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }

    // Today + last 7 days counts
    const todayKey = toDateKey(new Date());
    const solvedToday = dateCounts[todayKey] || 0;
    let solvedThisWeek = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      solvedThisWeek += dateCounts[toDateKey(d)] || 0;
    }

    // 12-week heatmap (84 days)
    const heatmap: { key: string; count: number; label: string }[] = [];
    for (let i = 83; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = toDateKey(d);
      heatmap.push({
        key,
        count: dateCounts[key] || 0,
        label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      });
    }

    const difficultyData = difficultyMeta.map((d) => ({
      name: d.name,
      total: d.total,
      solved: diffSolved[d.level] || 0,
    }));

    const phaseData = phaseMeta.map((p) => ({
      short: p.short,
      name: p.name,
      total: p.total,
      solved: phaseSolved[p.order] || 0,
      pct: p.total > 0 ? Math.round(((phaseSolved[p.order] || 0) / p.total) * 100) : 0,
    }));

    const weakTopics = topicMeta
      .map((t) => ({
        name: t.name,
        total: t.total,
        solved: topicSolved[t.name] || 0,
        pct: t.total > 0 ? Math.round(((topicSolved[t.name] || 0) / t.total) * 100) : 0,
      }))
      .sort((a, b) => a.pct - b.pct || b.total - a.total)
      .slice(0, 6);

    const recentlySolved = [...solvedEntries]
      .filter((e) => e.solved_at)
      .sort((a, b) => new Date(b.solved_at!).getTime() - new Date(a.solved_at!).getTime())
      .slice(0, 6)
      .map((e) => ({
        slug: e.slug,
        title: problemMetaMap[e.slug]?.title || e.slug,
        topic: problemMetaMap[e.slug]?.topic || "",
        solvedAt: e.solved_at!,
      }));

    return {
      solvedCount,
      remaining: Math.max(0, totalProblems - solvedCount),
      completionPct,
      streak,
      solvedToday,
      solvedThisWeek,
      heatmap,
      difficultyData,
      phaseData,
      weakTopics,
      recentlySolved,
    };
  }, [solvedEntries, totalProblems, difficultyMeta, phaseMeta, topicMeta, problemMetaMap]);

  return (
    <div className="space-y-8">
      {/* Guest Banner */}
      {!user && (
        <div className="rounded-2xl border border-black/15 bg-neutral-950 text-white p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-neutral-300 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-[15px] font-semibold">
                {isConfigured
                  ? "Sign in to unlock personal analytics"
                  : "Connect Supabase to persist your personal dashboard"}
              </h2>
              <p className="mt-1 text-[13px] text-neutral-400">
                THEOREM never fabricates fake solved counts or streaks. Sign in to view
                your live completion rate, streak, heatmap, and weak-topic detection.
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-[12.5px] font-medium text-black hover:bg-neutral-200"
          >
            Sign in <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Quick Access Hub — Jump to every core module */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { href: "/dsa", title: "DSA Practice", desc: `${totalProblems} problems`, icon: Code2 },
          { href: "/learn", title: "Core CS Library", desc: "8 subjects", icon: BookOpen },
          { href: "/interview-preparation", title: "Interviews", desc: "Q&A + Companies", icon: Terminal },
          { href: "/roadmaps", title: "Roadmaps", desc: "7 guided tracks", icon: MapIcon },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center justify-between rounded-2xl border border-black/[0.08] dark:border-white/10 bg-white dark:bg-[#0e0e0e] p-4 transition-all hover:border-black dark:hover:border-white/40"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 dark:bg-white/10 text-black dark:text-white">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold truncate">{item.title}</div>
                  <div className="text-[11.5px] text-neutral-500 truncate">{item.desc}</div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-black dark:group-hover:text-white" />
            </Link>
          );
        })}
      </div>

      {/* Overview KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Problems",
            value: totalProblems,
            sub: `${totalPhases} phases · ${totalTopics} topics`,
            icon: Layers,
          },
          {
            label: "Solved (Personal)",
            value: user ? (loading ? "…" : analytics.solvedCount) : "—",
            sub: user ? `${analytics.completionPct}% complete · ${analytics.remaining} left` : "Requires sign-in",
            icon: CheckCircle2,
          },
          {
            label: "Current Streak",
            value: user ? (loading ? "…" : `${analytics.streak}d`) : "—",
            sub: user ? `${analytics.solvedToday} solved today` : "Consecutive active days",
            icon: Flame,
          },
          {
            label: "Saved Study Items",
            value: user ? (loading ? "…" : bookmarkCount + noteCount) : "—",
            sub: user ? `${bookmarkCount} bookmarks · ${noteCount} notes` : "Bookmarks & private notes",
            icon: Target,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#0c0c0c] p-5"
            >
              <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                <span className="text-[11.5px] font-medium uppercase tracking-[0.06em]">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 text-neutral-400" />
              </div>
              <div className="mt-3 text-[34px] font-semibold tracking-[-0.04em] text-black dark:text-white tabular-nums leading-none">
                {card.value}
              </div>
              <div className="mt-2 text-[12px] text-neutral-500 dark:text-neutral-400">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Daily / Weekly Goals + Activity Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#0c0c0c] p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-black dark:text-white">
              Daily & Weekly Goals
            </h2>
            <p className="text-[12.5px] text-neutral-500 dark:text-neutral-400 mt-0.5">
              Configure your own targets synced directly to PostgreSQL.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <div className="flex items-center justify-between text-[12.5px] mb-1.5">
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">Today</span>
                  <span className="font-mono text-neutral-500 dark:text-neutral-400 tabular-nums">
                    {user ? `${analytics.solvedToday} / ${dailyTarget}` : `— / ${dailyTarget}`}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-neutral-100 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-black dark:bg-white transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (analytics.solvedToday / Math.max(1, dailyTarget)) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[12.5px] mb-1.5">
                  <span className="font-medium text-neutral-800 dark:text-neutral-200">Last 7 Days</span>
                  <span className="font-mono text-neutral-500 dark:text-neutral-400 tabular-nums">
                    {user ? `${analytics.solvedThisWeek} / ${weeklyTarget}` : `— / ${weeklyTarget}`}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-neutral-100 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-neutral-800 dark:bg-neutral-300 transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (analytics.solvedThisWeek / Math.max(1, weeklyTarget)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-neutral-100 dark:border-white/[0.07] grid grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-500 dark:text-neutral-400 mb-1">
                Daily Target
              </label>
              <input
                type="number"
                min={1}
                max={50}
                disabled={!user}
                value={dailyTarget}
                onChange={(e) => setDailyTarget(Number(e.target.value) || 1)}
                className="w-full rounded-lg border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#141414] px-3 py-1.5 text-[13px] font-mono text-black dark:text-white focus:border-black dark:focus:border-white focus:outline-none disabled:bg-neutral-50 dark:disabled:bg-white/[0.03]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-500 dark:text-neutral-400 mb-1">
                Weekly Target
              </label>
              <input
                type="number"
                min={1}
                max={200}
                disabled={!user}
                value={weeklyTarget}
                onChange={(e) => setWeeklyTarget(Number(e.target.value) || 1)}
                className="w-full rounded-lg border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#141414] px-3 py-1.5 text-[13px] font-mono text-black dark:text-white focus:border-black dark:focus:border-white focus:outline-none disabled:bg-neutral-50 dark:disabled:bg-white/[0.03]"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveGoals}
              disabled={!user || savingGoals}
              className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-black dark:bg-white py-2 text-[12.5px] font-medium text-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-40 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {savingGoals ? "Saving..." : "Save Goals"}
            </button>
          </div>
        </div>

        {/* 12-Week Activity Heatmap */}
        <div className="lg:col-span-7 rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#0c0c0c] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-black dark:text-white">
                  12-Week Activity Heatmap
                </h2>
                <p className="text-[12.5px] text-neutral-500 dark:text-neutral-400">
                  Your daily solved problem activity over the past 12 weeks
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-[10.5px] text-neutral-500 dark:text-neutral-400">
                <span>Less</span>
                <span className="h-3 w-3 rounded-[3px] bg-neutral-100 dark:bg-white/[0.06] border border-neutral-200/70 dark:border-white/[0.08]" />
                <span className="h-3 w-3 rounded-[3px] bg-neutral-300 dark:bg-neutral-600" />
                <span className="h-3 w-3 rounded-[3px] bg-neutral-600 dark:bg-neutral-300" />
                <span className="h-3 w-3 rounded-[3px] bg-black dark:bg-white" />
                <span>More</span>
              </div>
            </div>

            <div className="grid grid-cols-12 sm:grid-cols-14 gap-1.5">
              {analytics.heatmap.map((cell) => {
                const intensity =
                  cell.count === 0
                    ? "bg-neutral-100 dark:bg-white/[0.05] border-neutral-200/60 dark:border-white/[0.07]"
                    : cell.count === 1
                    ? "bg-neutral-300 dark:bg-neutral-600 border-neutral-300 dark:border-neutral-600"
                    : cell.count <= 3
                    ? "bg-neutral-600 dark:bg-neutral-300 border-neutral-600 dark:border-neutral-300"
                    : "bg-black dark:bg-white border-black dark:border-white";
                return (
                  <div
                    key={cell.key}
                    title={`${cell.label}: ${cell.count} solved`}
                    className={cn(
                      "aspect-square rounded-[4px] border transition-transform hover:scale-110",
                      intensity
                    )}
                  />
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-white/[0.07] flex items-center justify-between text-[12px] text-neutral-500 dark:text-neutral-400">
            <span className="inline-flex items-center gap-4">
              <span className="inline-flex items-center gap-1">
                <Bookmark className="h-3.5 w-3.5" /> {user ? bookmarkCount : "—"} bookmarked
              </span>
              <span className="inline-flex items-center gap-1">
                <FileText className="h-3.5 w-3.5" /> {user ? noteCount : "—"} notes
              </span>
            </span>
            <Link href="/dsa" className="font-medium text-black dark:text-white hover:underline">
              Continue Solving →
            </Link>
          </div>
        </div>
      </div>

      {/* Charts: Difficulty + Phase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#0c0c0c] p-6">
          <div className="mb-4">
            <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-black dark:text-white">
              5-Level Difficulty Breakdown
            </h2>
            <p className="text-[12.5px] text-neutral-500 dark:text-neutral-400">
              Total catalog vs your personal solved count
            </p>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.difficultyData}>
                <XAxis dataKey="name" tick={{ fill: isDark ? "#a3a3a3" : "#666", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: isDark ? "#737373" : "#888", fontSize: 11 }} axisLine={false} tickLine={false} width={32} />
                <Tooltip
                  cursor={{ fill: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)" }}
                  contentStyle={{
                    backgroundColor: isDark ? "#171717" : "#0a0a0a",
                    border: isDark ? "1px solid rgba(255,255,255,0.12)" : "none",
                    borderRadius: "10px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="total" name="Total" fill={isDark ? "#262626" : "#e5e5e5"} radius={[4, 4, 0, 0]} />
                <Bar dataKey="solved" name="Solved" fill={isDark ? "#ffffff" : "#0a0a0a"} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#0c0c0c] p-6">
          <div className="mb-4">
            <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-black dark:text-white">
              Phase-Wise Completion (P1 → P9)
            </h2>
            <p className="text-[12.5px] text-neutral-500 dark:text-neutral-400">
              Ordered from Fundamentals to Exhaustive Search & Dynamic Programming
            </p>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.phaseData}>
                <XAxis dataKey="short" tick={{ fill: isDark ? "#a3a3a3" : "#666", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: isDark ? "#737373" : "#888", fontSize: 11 }} axisLine={false} tickLine={false} width={32} />
                <Tooltip
                  cursor={{ fill: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)" }}
                  contentStyle={{
                    backgroundColor: isDark ? "#171717" : "#0a0a0a",
                    border: isDark ? "1px solid rgba(255,255,255,0.12)" : "none",
                    borderRadius: "10px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="total" name="Total" fill={isDark ? "#262626" : "#e5e5e5"} radius={[4, 4, 0, 0]} />
                <Bar dataKey="solved" name="Solved" fill={isDark ? "#ffffff" : "#0a0a0a"} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Weak Topics + Recently Solved */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#0c0c0c] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-black dark:text-white inline-flex items-center gap-2">
                <TrendingDown className="h-4 w-4" />
                Topics Needing Practice
              </h2>
              <p className="text-[12px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                Ranked by completion rate (tracks solved count, not coding proficiency).
              </p>
            </div>
            <Link href="/dsa" className="text-[12.5px] font-medium text-black dark:text-white hover:underline">
              Open Sheet →
            </Link>
          </div>
          <div className="space-y-3">
            {analytics.weakTopics.map((t) => (
              <div key={t.name} className="space-y-1">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-medium text-neutral-900 dark:text-neutral-200">{t.name}</span>
                  <span className="font-mono text-[11.5px] text-neutral-500 dark:text-neutral-400 tabular-nums">
                    {t.solved}/{t.total} ({t.pct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-neutral-100 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-black dark:bg-white transition-all duration-500"
                    style={{ width: `${t.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#0c0c0c] p-6">
          <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-black dark:text-white mb-4">
            Recently Solved
          </h2>
          {analytics.recentlySolved.length === 0 ? (
            <div className="rounded-xl border border-neutral-100 dark:border-white/[0.07] bg-neutral-50 dark:bg-[#131313] p-6 text-center text-[13px] text-neutral-500 dark:text-neutral-400">
              {user
                ? "No solved problems yet. Check off your first problem in DSA Practice!"
                : "Sign in to view your recent completions."}
            </div>
          ) : (
            <div className="space-y-2.5">
              {analytics.recentlySolved.map((item) => (
                <div
                  key={item.slug}
                  className="flex items-center justify-between rounded-xl border border-neutral-100 dark:border-white/[0.07] bg-neutral-50/70 dark:bg-[#131313] px-3.5 py-2.5"
                >
                  <div className="min-w-0 pr-3">
                    <div className="text-[13px] font-medium text-black dark:text-white truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400">{item.topic}</div>
                  </div>
                  <span className="font-mono text-[10.5px] text-neutral-400 dark:text-neutral-500 shrink-0">
                    {new Date(item.solvedAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
