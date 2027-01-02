"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Flame,
  Code2,
  BookOpen,
  Terminal,
  Map as MapIcon,
  ArrowUpRight,
} from "lucide-react";
import "./dashboard.css";
import { useAuth } from "@/components/providers/auth-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { createClient } from "@/lib/supabase/client";
import { isSafeExternalUrl } from "@/lib/utils";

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
    { title: string; topic: string; url: string | null; phaseOrder: number; difficulty: number | null }
  >;
}

interface SolvedEntry {
  slug: string;
  solved_at: string | null;
  is_solved: boolean;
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
  const [activityYear, setActivityYear] = useState(() => new Date().getFullYear());
  const activityYearOptions = Array.from(
    { length: 4 },
    (_, index) => new Date().getFullYear() - index
  );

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
            .not("solved_at", "is", null),
          sb
            .from("bookmarks")
            .select("id", { count: "exact", head: true })
            .eq("user_id", user.id)
            .eq("entity_type", "problem"),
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
            solved.push({ slug, solved_at: r.solved_at || null, is_solved: r.is_solved });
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
    const current = solvedEntries.filter((e) => e.is_solved);
    const solvedCount = current.length;
    const completionPct =
      totalProblems > 0 ? Math.round((solvedCount / totalProblems) * 1000) / 10 : 0;

    const diffSolved: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    const phaseSolved: Record<number, number> = {};
    const topicSolved: Record<string, number> = {};
    const dateCounts: Record<string, number> = {};

    for (const entry of solvedEntries) {
      const meta = problemMetaMap[entry.slug];
      if (meta && entry.is_solved) {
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

    const yearStart = new Date(activityYear, 0, 1);
    const gridStart = new Date(yearStart);
    gridStart.setDate(yearStart.getDate() - yearStart.getDay());
    const yearEnd = new Date(activityYear, 11, 31);
    const calendarDays =
      Math.round(
        (Date.UTC(yearEnd.getFullYear(), yearEnd.getMonth(), yearEnd.getDate()) -
          Date.UTC(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate())) /
          86_400_000
      ) + 1;
    const weekCount = Math.ceil(calendarDays / 7);
    const activityWeeks = Array.from({ length: weekCount }, (_, weekIndex) =>
      Array.from({ length: 7 }, (_, dayIndex) => {
        const date = new Date(gridStart);
        date.setDate(gridStart.getDate() + weekIndex * 7 + dayIndex);
        if (date.getFullYear() !== activityYear) return null;

        const key = toDateKey(date);
        return { key, count: dateCounts[key] || 0 };
      })
    );
    const activityMonths = Array.from({ length: 12 }, (_, monthIndex) => {
      const monthStart = new Date(activityYear, monthIndex, 1);
      const daysSinceGridStart =
        (Date.UTC(activityYear, monthIndex, 1) -
          Date.UTC(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate())) /
        86_400_000;

      return {
        name: monthStart.toLocaleDateString("en-IN", { month: "short" }),
        weekIndex: Math.floor(daysSinceGridStart / 7),
      };
    });
    const activityTotal = activityWeeks.reduce(
      (yearTotal, week) =>
        yearTotal + week.reduce((weekTotal, day) => weekTotal + (day?.count || 0), 0),
      0
    );

    const difficultyData = difficultyMeta.map((d) => ({
      name: d.name,
      total: d.total,
      solved: diffSolved[d.level] || 0,
    }));

    const phaseData = phaseMeta.map((p) => ({
      order: p.order,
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

    const recentTopics = topicMeta
      .map((topic) => {
        const latestSolvedAt = solvedEntries
          .filter((entry) => problemMetaMap[entry.slug]?.topic === topic.name)
          .reduce((latest, entry) => {
            const solvedAt = entry.solved_at ? new Date(entry.solved_at).getTime() : 0;
            return Math.max(latest, solvedAt);
          }, 0);

        return {
          ...topic,
          solved: topicSolved[topic.name] || 0,
          pct: topic.total > 0
            ? Math.round(((topicSolved[topic.name] || 0) / topic.total) * 100)
            : 0,
          latestSolvedAt,
        };
      })
      .filter((topic) => topic.solved > 0)
      .sort((a, b) => b.latestSolvedAt - a.latestSolvedAt)
      .slice(0, 3);

    const recentlySolved = [...current]
      .filter((e) => e.solved_at)
      .sort((a, b) => new Date(b.solved_at!).getTime() - new Date(a.solved_at!).getTime())
      .slice(0, 6)
      .map((e) => ({
        slug: e.slug,
        title: problemMetaMap[e.slug]?.title || e.slug,
        topic: problemMetaMap[e.slug]?.topic || "",
        url: problemMetaMap[e.slug]?.url || null,
        solvedAt: e.solved_at!,
      }));

    return {
      solvedCount,
      remaining: Math.max(0, totalProblems - solvedCount),
      completionPct,
      streak,
      solvedToday,
      solvedThisWeek,
      activityYear,
      activityWeeks,
      activityMonths,
      activityTotal,
      difficultyData,
      phaseData,
      weakTopics,
      recentTopics,
      recentlySolved,
    };
  }, [solvedEntries, totalProblems, difficultyMeta, phaseMeta, topicMeta, problemMetaMap, activityYear]);

  const [tab, setTab] = useState("Overview");
  const a = analytics;
  const name = (
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "there"
  ).split(" ")[0];
  const show = (v: React.ReactNode) => (!user ? "—" : loading ? "…" : v);
  const pct = (v: number, t: number) => Math.min(100, Math.round((v / Math.max(1, t)) * 100));
  const date = (v: string) => new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const bar = (label: string, value: number, total: number, href?: string) => {
    const content = (
      <>
        <div className="dx-row-heading"><span>{label}</span><small>{value}/{total}</small></div>
        <i><b style={{ width: `${pct(value, total)}%` }} /></i>
      </>
    );

    return href ? (
      <Link
        key={label}
        href={href}
        className="dx-row dx-row-link"
        title={`Open ${label}`}
        aria-label={`Open ${label}, ${value} of ${total} problems solved`}
      >
        {content}
        <ArrowUpRight className="dx-row-link-icon" size={14} aria-hidden="true" />
      </Link>
    ) : (
      <div key={label} className="dx-row">{content}</div>
    );
  };

  return (
    <div className="dx">
      <aside>
        <h1>{user ? <>Welcome<br />back, <em>{name}</em></> : <>Your<br />dashboard</>}</h1>
        <nav aria-label="Study sections">
          {[
            { href: "/dsa", label: "DSA practice", Icon: Code2 },
            { href: "/learn", label: "Core CS", Icon: BookOpen },
            { href: "/interview-preparation", label: "Interviews", Icon: Terminal },
            { href: "/roadmaps", label: "Roadmaps", Icon: MapIcon },
          ].map(({ href, label, Icon }) => (
            <Link key={href} href={href}><Icon size={15} />{label}</Link>
          ))}
        </nav>
        <div className="dx-dark dx-promo">
          <Flame size={20} />
          <p>{show(`${a.streak}-day`)} <em>streak</em></p>
          <Link href="/dsa">Solve a problem</Link>
        </div>
      </aside>

      <div className="dx-main">
        <div className="dx-tabs">
          {["Overview", "Progress", "Goals"].map((t) => (
            <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        {!user && (
          <p className="dx-panel">
            {isConfigured ? "Sign in to see your progress." : "Saving progress is not available right now."}{" "}
            <Link href="/login"><u>Sign in</u></Link>
          </p>
        )}

        {tab === "Overview" && (
          <>
            <section className="dx-panel">
              <header>
                <h2>Keep practising</h2>
                <Link href="/dsa" className="dx-pill dx-primary">Open sheet <ArrowUpRight size={14} /></Link>
              </header>
              <div className="dx-three">
                {a.recentTopics.map((t) => (
                  <Link key={t.name} href={`/dsa?topic=${encodeURIComponent(t.name)}`} className="dx-topic">
                    <span className="dx-avatar">{t.name[0]}</span>
                    <ArrowUpRight className="dx-arrow" size={16} />
                    <h3>{t.name}</h3>
                    <p>{t.total - t.solved} problems left</p>
                    <span className="dx-tag">{t.pct}% done</span> <span className="dx-tag">{t.solved} solved</span>
                  </Link>
                ))}
                {!a.recentTopics.length && (
                  <p className="dx-empty">Solve a few problems and your recent topics will appear here.</p>
                )}
              </div>
            </section>

            <section className="dx-panel dx-activity">
              <header>
                <h2>Activity</h2>
                <small>{a.activityYear} · {show(a.activityTotal)} solved this year</small>
              </header>
              <div className="dx-activity-body">
                <div
                  className="dx-activity-scroll"
                  role="region"
                  aria-label={`${a.activityYear} problem activity calendar`}
                  tabIndex={0}
                >
                  <div className="dx-calendar">
                    <span className="dx-calendar-corner" aria-hidden="true" />
                    <div className="dx-calendar-months" aria-hidden="true">
                      {a.activityMonths.map((month) => (
                        <span
                          key={month.name}
                          style={{ gridColumn: `${month.weekIndex + 1} / span 4` }}
                        >
                          {month.name}
                        </span>
                      ))}
                    </div>
                    <div className="dx-weekday-labels" aria-hidden="true">
                      {["", "Mon", "", "Wed", "", "Fri", ""].map((label, index) => (
                        <span key={index}>{label}</span>
                      ))}
                    </div>
                    <div className="dx-contribution-grid">
                      {a.activityWeeks.flatMap((week, weekIndex) =>
                        week.map((cell, dayIndex) => cell ? (
                          <span
                            key={cell.key}
                            title={`${cell.key}: ${cell.count} solved`}
                            aria-label={`${cell.key}: ${cell.count} solved`}
                            role="img"
                            className={`h${cell.count === 0 ? 0 : Math.min(cell.count, 4)}`}
                          />
                        ) : (
                          <span
                            key={`outside-${weekIndex}-${dayIndex}`}
                            className="dx-contribution-empty"
                            aria-hidden="true"
                          />
                        ))
                      )}
                    </div>
                  </div>
                </div>
                <nav className="dx-year-nav" aria-label="Activity year">
                  {activityYearOptions.map((year) => (
                    <button
                      key={year}
                      type="button"
                      aria-pressed={a.activityYear === year}
                      onClick={() => setActivityYear(year)}
                    >
                      {year}
                    </button>
                  ))}
                </nav>
              </div>
              <p className="dx-legend">
                Less <span className="h0" /><span className="h1" /><span className="h2" /><span className="h3" /><span className="h4" /> More
              </p>
            </section>

            <section className="dx-panel dx-recent">
              <header>
                <h2>Recently solved</h2>
                <small>{show(`${bookmarkCount} bookmarks · ${noteCount} notes`)}</small>
              </header>
              <div className="dx-recent-list">
                {a.recentlySolved.map((item, i) => {
                  const content = (
                    <>
                      <span className="dx-recent-number">{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <strong>{item.title}</strong>
                        <span>{item.topic} · {date(item.solvedAt)}</span>
                      </div>
                    </>
                  );

                  return isSafeExternalUrl(item.url) ? (
                    <a
                      key={item.slug}
                      className="dx-recent-item dx-recent-link"
                      href={item.url!}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${item.title} on its question site`}
                    >
                      {content}
                      <ArrowUpRight className="dx-recent-link-icon" size={15} aria-hidden="true" />
                    </a>
                  ) : (
                    <article key={item.slug} className="dx-recent-item">
                      {content}
                    </article>
                  );
                })}
                {!a.recentlySolved.length && <p className="dx-empty">Nothing solved yet. Your completed problems will show up here.</p>}
              </div>
            </section>
          </>
        )}

        {tab === "Progress" && (
          <div className="dx-two">
            <section className="dx-panel">
              <header><h2>Phases</h2></header>
              <div className="dx-card">{a.phaseData.map((p) => bar(p.name, p.solved, p.total, `/dsa?phase=${p.order}`))}</div>
            </section>
            <section className="dx-panel">
              <header><h2>Difficulty</h2></header>
              <div className="dx-card">{a.difficultyData.map((d) => bar(d.name, d.solved, d.total))}</div>
              <header><h2>Needs practice</h2></header>
              <div className="dx-card">{a.weakTopics.map((t) => bar(t.name, t.solved, t.total))}</div>
            </section>
          </div>
        )}

        {tab === "Goals" && (
          <section className="dx-panel">
            <header><h2>Daily and weekly goals</h2></header>
            <div className="dx-card">
              {bar("Today", a.solvedToday, dailyTarget)}
              {bar("Last 7 days", a.solvedThisWeek, weeklyTarget)}
              <div className="dx-form">
                <label>Daily target<input type="number" min={1} max={50} disabled={!user} value={dailyTarget} onChange={(e) => setDailyTarget(Number(e.target.value) || 1)} /></label>
                <label>Weekly target<input type="number" min={1} max={200} disabled={!user} value={weeklyTarget} onChange={(e) => setWeeklyTarget(Number(e.target.value) || 1)} /></label>
                <button type="button" className="dx-pill" onClick={handleSaveGoals} disabled={!user || savingGoals}>{savingGoals ? "Saving…" : "Save goals"}</button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
