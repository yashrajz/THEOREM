"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  Search,
  ExternalLink,
  Bookmark,
  Check,
  FileText,
  AlertTriangle,
  RotateCcw,
  Repeat,
  ListPlus,
  ChevronLeft,
  ChevronRight,
  Layers,
  X,
} from "lucide-react";
import type { DSAProblem, UserProblemNote, UserProblemProgress } from "@/lib/types";
import { DifficultyStars } from "@/components/ui/difficulty-stars";
import { AddToList } from "@/components/dsa/add-to-list";
import { ProblemNotesDrawer } from "@/components/dsa/problem-notes-drawer";
import { useAuth } from "@/components/providers/auth-provider";
import { cn, isSafeExternalUrl } from "@/lib/utils";

interface DSAWorkspaceProps {
  problems: DSAProblem[];
  phases: { order: number; name: string; shortName: string; count: number; topics: string[] }[];
  platforms: { name: string; count: number }[];
  initialTopic?: string;
  initialPhase?: string;
}

const PAGE_SIZE = 25;

export function DSAWorkspace({
  problems,
  phases,
  platforms,
  initialTopic = "all",
  initialPhase = "all",
}: DSAWorkspaceProps) {
  const { user, isConfigured } = useAuth();
  const isAuthenticated = Boolean(user);

  // Filters
  const [query, setQuery] = useState("");
  const [phaseFilter, setPhaseFilter] = useState<string>(initialPhase);
  const [topicFilter, setTopicFilter] = useState<string>(initialTopic);
  const [subtopicFilter, setSubtopicFilter] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("sr_asc");
  const [page, setPage] = useState(1);

  // Authenticated progress & notes state (empty by default — strictly isolated per authenticated user)
  const [progressMap, setProgressMap] = useState<Record<string, UserProblemProgress>>({});
  const [notesMap, setNotesMap] = useState<Record<string, UserProblemNote>>({});
  const [problemIdMap, setProblemIdMap] = useState<Record<string, string>>({});
  const [activeNoteProblem, setActiveNoteProblem] = useState<DSAProblem | null>(null);

  // Hydrate authenticated user's private progress, bookmarks & notes from Supabase
  useEffect(() => {
    if (!user) {
      setProgressMap({});
      setNotesMap({});
      return;
    }
    const supabase = createClient();
    if (!supabase) return;

    let cancelled = false;
    async function loadUserData() {
      const sb = createClient();
      if (!sb || !user) return;
      const [
        { data: dbProblems, error: probErr },
        { data: progressRows },
        { data: bookmarkRows },
        { data: noteRows },
      ] = await Promise.all([
        sb.from("problems").select("id, slug"),
        sb.from("user_progress").select("problem_id, is_solved, solved_at, revisit_status").eq("user_id", user.id),
        sb.from("bookmarks").select("entity_id").eq("user_id", user.id).eq("entity_type", "problem"),
        sb.from("user_notes").select("problem_id, approach, logic, time_complexity, space_complexity, mistakes, observations, content, updated_at").eq("user_id", user.id),
      ]);

      if (probErr) {
        console.error("Failed to load problems from Supabase:", probErr);
        toast.error(`Database error: ${probErr.message}`);
      }

      if (cancelled) return;

      const slugToId: Record<string, string> = {};
      const idToSlug: Record<string, string> = {};
      for (const row of dbProblems || []) {
        slugToId[row.slug] = row.id;
        idToSlug[row.id] = row.slug;
      }
      setProblemIdMap(slugToId);

      const nextProgress: Record<string, UserProblemProgress> = {};
      for (const row of progressRows || []) {
        const slug = idToSlug[row.problem_id];
        if (!slug) continue;
        nextProgress[slug] = {
          problem_slug: slug,
          is_solved: Boolean(row.is_solved),
          solved_at: row.solved_at || null,
          revisit_status: (row.revisit_status || "none") as UserProblemProgress["revisit_status"],
          is_bookmarked: false,
        };
      }
      for (const bm of bookmarkRows || []) {
        const slug = bm.entity_id;
        nextProgress[slug] = {
          problem_slug: slug,
          is_solved: nextProgress[slug]?.is_solved || false,
          solved_at: nextProgress[slug]?.solved_at || null,
          revisit_status: nextProgress[slug]?.revisit_status || "none",
          is_bookmarked: true,
        };
      }
      setProgressMap(nextProgress);

      const nextNotes: Record<string, UserProblemNote> = {};
      for (const n of noteRows || []) {
        const slug = idToSlug[n.problem_id];
        if (!slug) continue;
        nextNotes[slug] = {
          problem_slug: slug,
          approach: n.approach || "",
          logic: n.logic || "",
          time_complexity: n.time_complexity || "",
          space_complexity: n.space_complexity || "",
          mistakes: n.mistakes || "",
          observations: n.observations || "",
          content: n.content || "",
          updated_at: n.updated_at,
        };
      }
      setNotesMap(nextNotes);
    }

    loadUserData();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const availableTopics = useMemo(() => {
    const filtered =
      phaseFilter === "all"
        ? problems
        : problems.filter((p) => String(p.phase_order) === phaseFilter);
    return Array.from(new Set(filtered.map((p) => p.topic)));
  }, [problems, phaseFilter]);

  const availableSubtopics = useMemo(() => {
    const filtered =
      topicFilter === "all"
        ? []
        : problems.filter((p) => p.topic === topicFilter);
    return Array.from(new Set(filtered.map((p) => p.subtopic).filter(Boolean)));
  }, [problems, topicFilter]);

  const filteredProblems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = problems.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.topic.toLowerCase().includes(q) && !p.subtopic.toLowerCase().includes(q)) {
        return false;
      }
      if (phaseFilter !== "all" && String(p.phase_order) !== phaseFilter) return false;
      if (topicFilter !== "all" && p.topic !== topicFilter) return false;
      if (subtopicFilter !== "all" && p.subtopic !== subtopicFilter) return false;
      if (difficultyFilter !== "all" && String(p.difficulty) !== difficultyFilter) return false;
      if (platformFilter !== "all" && (p.platform || "Unlinked") !== platformFilter) return false;

      const prog = progressMap[p.slug];
      if (statusFilter === "solved" && !prog?.is_solved) return false;
      if (statusFilter === "unsolved" && prog?.is_solved) return false;
      if (statusFilter === "bookmarked" && !prog?.is_bookmarked) return false;
      if (statusFilter === "revisit" && prog?.revisit_status !== "revisit") return false;
      if (statusFilter === "missing_link" && p.url) return false;

      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "name_asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "diff_asc":
        sorted.sort((a, b) => (a.difficulty || 0) - (b.difficulty || 0));
        break;
      case "diff_desc":
        sorted.sort((a, b) => (b.difficulty || 0) - (a.difficulty || 0));
        break;
      case "unsolved_first":
        sorted.sort((a, b) => Number(Boolean(progressMap[a.slug]?.is_solved)) - Number(Boolean(progressMap[b.slug]?.is_solved)));
        break;
      case "solved_first":
        sorted.sort((a, b) => Number(Boolean(progressMap[b.slug]?.is_solved)) - Number(Boolean(progressMap[a.slug]?.is_solved)));
        break;
      default:
        sorted.sort((a, b) => a.sr_no - b.sr_no);
    }
    return sorted;
  }, [
    problems,
    query,
    phaseFilter,
    topicFilter,
    subtopicFilter,
    difficultyFilter,
    platformFilter,
    statusFilter,
    sortBy,
    progressMap,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProblems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredProblems.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const solvedCount = useMemo(
    () => Object.values(progressMap).filter((p) => p.is_solved).length,
    [progressMap]
  );

  const requireAuthPrompt = () => {
    toast.info(
      isConfigured
        ? "Sign in to save personal progress, bookmarks, and private notes."
        : "Connect Supabase in .env.local and sign in to persist personal progress."
    );
  };

  const toggleSolved = async (problem: DSAProblem) => {
    if (!isAuthenticated || !user) {
      requireAuthPrompt();
      return;
    }
    const previous = progressMap[problem.slug];
    const nextSolved = !previous?.is_solved;
    const solvedAt = nextSolved ? new Date().toISOString() : null;

    setProgressMap((prev) => ({
      ...prev,
      [problem.slug]: {
        problem_slug: problem.slug,
        is_solved: nextSolved,
        solved_at: solvedAt,
        revisit_status: previous?.revisit_status || "none",
        is_bookmarked: previous?.is_bookmarked || false,
      },
    }));

    const supabase = createClient();
    let problemId = problemIdMap[problem.slug];
    if (supabase && !problemId) {
      const { data: lookup, error: lookupErr } = await supabase
        .from("problems")
        .select("id")
        .eq("slug", problem.slug)
        .maybeSingle();
      if (lookupErr) {
        toast.error(`Database error: ${lookupErr.message} (run 002_grant_permissions.sql in Supabase)`);
        return;
      }
      if (lookup?.id) {
        problemId = lookup.id;
        setProblemIdMap((prev) => ({ ...prev, [problem.slug]: lookup.id }));
      }
    }

    if (supabase && problemId) {
      const { error } = await supabase.from("user_progress").upsert(
        {
          user_id: user.id,
          problem_id: problemId,
          is_solved: nextSolved,
          solved_at: solvedAt,
          revisit_status: previous?.revisit_status || "none",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,problem_id" }
      );
      if (error) {
        setProgressMap((prev) => ({
          ...prev,
          [problem.slug]: previous || {
            problem_slug: problem.slug,
            is_solved: false,
            solved_at: null,
            revisit_status: "none",
            is_bookmarked: false,
          },
        }));
        toast.error(`Failed to save progress: ${error.message}`);
        return;
      }
    } else if (!problemId) {
      toast.info("Run supabase/seed_dsa.sql in Supabase SQL Editor to persist solved status.");
      return;
    }

    toast.success(
      nextSolved ? `Marked "${problem.name}" as solved` : `Marked "${problem.name}" as unsolved`
    );
  };

  const toggleBookmark = async (problem: DSAProblem) => {
    if (!isAuthenticated || !user) {
      requireAuthPrompt();
      return;
    }
    const previous = progressMap[problem.slug];
    const nextBookmarked = !previous?.is_bookmarked;

    setProgressMap((prev) => ({
      ...prev,
      [problem.slug]: {
        problem_slug: problem.slug,
        is_solved: previous?.is_solved || false,
        solved_at: previous?.solved_at || null,
        revisit_status: previous?.revisit_status || "none",
        is_bookmarked: nextBookmarked,
      },
    }));

    const supabase = createClient();
    if (!supabase) return;
    if (nextBookmarked) {
      const { error } = await supabase.from("bookmarks").insert({
        user_id: user.id,
        entity_type: "problem",
        entity_id: problem.slug,
      });
      if (error && error.code !== "23505") {
        toast.error(`Bookmark failed: ${error.message}`);
      }
    } else {
      await supabase
        .from("bookmarks")
        .delete()
        .eq("user_id", user.id)
        .eq("entity_type", "problem")
        .eq("entity_id", problem.slug);
    }
  };

  const [listProblem, setListProblem] = useState<DSAProblem | null>(null);
  const openListPicker = (problem: DSAProblem) => {
    if (!isAuthenticated || !user) return requireAuthPrompt();
    if (!problemIdMap[problem.slug]) return void toast.info("This problem is not in the database yet.");
    setListProblem(problem);
  };

  const toggleRevisit = async (problem: DSAProblem) => {
    if (!isAuthenticated || !user) {
      requireAuthPrompt();
      return;
    }
    const supabase = createClient();
    const problemId = problemIdMap[problem.slug];
    if (!supabase || !problemId) {
      toast.info("This problem is not in the database yet.");
      return;
    }
    const previous = progressMap[problem.slug];
    const next: UserProblemProgress = {
      problem_slug: problem.slug,
      is_solved: previous?.is_solved || false,
      solved_at: previous?.solved_at || null,
      is_bookmarked: previous?.is_bookmarked || false,
      revisit_status: previous?.revisit_status === "revisit" ? "none" : "revisit",
    };
    const { error } = await supabase.from("user_progress").upsert(
      {
        user_id: user.id,
        problem_id: problemId,
        is_solved: next.is_solved,
        solved_at: next.solved_at,
        revisit_status: next.revisit_status,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,problem_id" }
    );
    if (error) {
      toast.error(`Failed to save: ${error.message}`);
      return;
    }
    setProgressMap((prev) => ({ ...prev, [problem.slug]: next }));
  };

  const handleSaveNote = async (
    slug: string,
    payload: Omit<UserProblemNote, "problem_slug" | "updated_at">
  ) => {
    if (!user) return;
    const now = new Date().toISOString();
    const supabase = createClient();
    const problemId = problemIdMap[slug];

    if (supabase && problemId) {
      const { error } = await supabase.from("user_notes").upsert(
        {
          user_id: user.id,
          problem_id: problemId,
          approach: payload.approach || "",
          logic: payload.logic || "",
          time_complexity: payload.time_complexity || "",
          space_complexity: payload.space_complexity || "",
          mistakes: payload.mistakes || "",
          observations: payload.observations || "",
          content: payload.content || "",
          updated_at: now,
        },
        { onConflict: "user_id,problem_id" }
      );
      if (error) {
        toast.error(`Failed to save note: ${error.message}`);
        return;
      }
    } else if (!problemId) {
      toast.info("Run supabase/seed_dsa.sql in Supabase SQL Editor to persist notes.");
      return;
    }

    setNotesMap((prev) => ({
      ...prev,
      [slug]: {
        problem_slug: slug,
        ...payload,
        updated_at: now,
      },
    }));
    toast.success("Private note saved to database");
  };

  const handleDeleteNote = async (slug: string) => {
    if (!user) return;
    const supabase = createClient();
    const problemId = problemIdMap[slug];
    if (supabase && problemId) {
      const { error } = await supabase
        .from("user_notes")
        .delete()
        .eq("user_id", user.id)
        .eq("problem_id", problemId);
      if (error) {
        toast.error(`Failed to delete note: ${error.message}`);
        return;
      }
    }
    setNotesMap((prev) => {
      const next = { ...prev };
      delete next[slug];
      return next;
    });
    toast.success("Note deleted");
  };

  const resetFilters = () => {
    setQuery("");
    setPhaseFilter("all");
    setTopicFilter("all");
    setSubtopicFilter("all");
    setDifficultyFilter("all");
    setPlatformFilter("all");
    setStatusFilter("all");
    setSortBy("sr_asc");
    setPage(1);
  };

  const hasActiveFilters =
    query ||
    phaseFilter !== "all" ||
    topicFilter !== "all" ||
    subtopicFilter !== "all" ||
    difficultyFilter !== "all" ||
    platformFilter !== "all" ||
    statusFilter !== "all";

  return (
    <div className="space-y-6">
      {/* Student-focused Summary Header Strip (no internal link/audit leaks) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-black/[0.08] dark:border-white/10 bg-white dark:bg-[#0e0e0e] p-5">
          <div className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-neutral-500">
            Total Problems
          </div>
          <div className="mt-2 text-[30px] font-semibold tracking-[-0.03em] tabular-nums">
            {problems.length}
          </div>
          <div className="mt-0.5 text-[12px] text-neutral-500">
            {phases.length} ordered phases
          </div>
        </div>
        <div className="rounded-2xl border border-black/[0.08] dark:border-white/10 bg-white dark:bg-[#0e0e0e] p-5">
          <div className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-neutral-500">
            Solved
          </div>
          <div className="mt-2 text-[30px] font-semibold tracking-[-0.03em] tabular-nums">
            {isAuthenticated ? solvedCount : "—"}
          </div>
          <div className="mt-0.5 text-[12px] text-neutral-500">
            {isAuthenticated ? "Personal progress" : "Sign in to track"}
          </div>
        </div>
        <div className="rounded-2xl border border-black/[0.08] dark:border-white/10 bg-white dark:bg-[#0e0e0e] p-5">
          <div className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-neutral-500">
            Remaining
          </div>
          <div className="mt-2 text-[30px] font-semibold tracking-[-0.03em] tabular-nums">
            {isAuthenticated ? Math.max(0, problems.length - solvedCount) : problems.length}
          </div>
          <div className="mt-0.5 text-[12px] text-neutral-500">
            Ready to practice
          </div>
        </div>
        <div className="rounded-2xl border border-black/[0.08] dark:border-white/10 bg-neutral-950 dark:bg-white text-white dark:text-black p-5">
          <div className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-neutral-400 dark:text-neutral-500">
            Completion
          </div>
          <div className="mt-2 text-[30px] font-semibold tracking-[-0.03em] tabular-nums">
            {isAuthenticated
              ? `${Math.round((solvedCount / Math.max(1, problems.length)) * 100)}%`
              : "0%"}
          </div>
          <Link
            href="/dashboard"
            className="mt-0.5 inline-block text-[12px] text-neutral-400 dark:text-neutral-600 hover:text-white dark:hover:text-black underline underline-offset-2"
          >
            View Dashboard
          </Link>
        </div>
      </div>

      {/* Phase Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => {
            setPhaseFilter("all");
            setTopicFilter("all");
            setSubtopicFilter("all");
            setPage(1);
          }}
          className={cn(
            "shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer",
            phaseFilter === "all"
              ? "bg-black dark:bg-white text-white dark:text-black"
              : "border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0c0c0c] text-neutral-600 dark:text-neutral-300 hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white"
          )}
        >
          All Phases ({problems.length})
        </button>
        {phases.map((ph) => (
          <button
            key={ph.order}
            onClick={() => {
              setPhaseFilter(String(ph.order));
              setTopicFilter("all");
              setSubtopicFilter("all");
              setPage(1);
            }}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer",
              phaseFilter === String(ph.order)
                ? "bg-black dark:bg-white text-white dark:text-black"
                : "border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0c0c0c] text-neutral-600 dark:text-neutral-300 hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white"
            )}
          >
            P{ph.order}: {ph.shortName.split("&")[0].trim()} ({ph.count})
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.09] bg-neutral-50/60 dark:bg-[#0c0c0c] p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search problem name, topic, or subtopic..."
              className="w-full rounded-xl border border-neutral-200 dark:border-white/12 bg-white dark:bg-[#141414] pl-10 pr-4 py-2.5 text-[13.5px] text-black dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-black dark:focus:border-white focus:outline-none"
            />
          </div>
          <select
            value={topicFilter}
            onChange={(e) => {
              setTopicFilter(e.target.value);
              setSubtopicFilter("all");
              setPage(1);
            }}
            className="rounded-xl border border-neutral-200 dark:border-white/12 bg-white dark:bg-[#141414] px-3.5 py-2.5 text-[13px] text-black dark:text-white focus:border-black dark:focus:border-white focus:outline-none"
            aria-label="Filter by topic"
          >
            <option value="all">All Topics ({availableTopics.length})</option>
            {availableTopics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {availableSubtopics.length > 0 && (
            <select
              value={subtopicFilter}
              onChange={(e) => {
                setSubtopicFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-neutral-200 dark:border-white/12 bg-white dark:bg-[#141414] px-3.5 py-2.5 text-[13px] text-black dark:text-white focus:border-black dark:focus:border-white focus:outline-none"
              aria-label="Filter by subtopic"
            >
              <option value="all">All Subtopics</option>
              {availableSubtopics.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={difficultyFilter}
            onChange={(e) => {
              setDifficultyFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-neutral-200 dark:border-white/12 bg-white dark:bg-[#141414] px-3 py-1.5 text-[12.5px] text-black dark:text-white focus:border-black dark:focus:border-white focus:outline-none"
            aria-label="Filter by difficulty"
          >
            <option value="all">All Difficulty (1–5)</option>
            <option value="1">★☆☆☆☆ (1) Very Easy</option>
            <option value="2">★★☆☆☆ (2) Easy</option>
            <option value="3">★★★☆☆ (3) Medium</option>
            <option value="4">★★★★☆ (4) Hard</option>
            <option value="5">★★★★★ (5) Very Hard</option>
          </select>

          <select
            value={platformFilter}
            onChange={(e) => {
              setPlatformFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-neutral-200 dark:border-white/12 bg-white dark:bg-[#141414] px-3 py-1.5 text-[12.5px] text-black dark:text-white focus:border-black dark:focus:border-white focus:outline-none"
            aria-label="Filter by platform"
          >
            <option value="all">All Platforms</option>
            {platforms.map((pl) => (
              <option key={pl.name} value={pl.name}>
                {pl.name} ({pl.count})
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-neutral-200 dark:border-white/12 bg-white dark:bg-[#141414] px-3 py-1.5 text-[12.5px] text-black dark:text-white focus:border-black dark:focus:border-white focus:outline-none"
            aria-label="Filter by status"
          >
            <option value="all">All Status</option>
            <option value="solved">Solved</option>
            <option value="unsolved">Unsolved</option>
            <option value="bookmarked">Bookmarked</option>
            <option value="revisit">Needs Revisit</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-lg border border-neutral-200 dark:border-white/12 bg-white dark:bg-[#141414] px-3 py-1.5 text-[12.5px] text-black dark:text-white focus:border-black dark:focus:border-white focus:outline-none"
            aria-label="Sort problems"
          >
            <option value="sr_asc">Roadmap Order</option>
            <option value="name_asc">Name (A → Z)</option>
            <option value="diff_asc">Difficulty (1 → 5)</option>
            <option value="diff_desc">Difficulty (5 → 1)</option>
            <option value="unsolved_first">Unsolved First</option>
            <option value="solved_first">Solved First</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white hover:bg-neutral-200/60 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}

          <span className="ml-auto text-[12px] text-neutral-500 dark:text-neutral-400 tabular-nums">
            Showing {filteredProblems.length} result{filteredProblems.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Problem Table */}
      <div className="overflow-hidden rounded-2xl border border-black/[0.08] dark:border-white/[0.09] bg-white dark:bg-[#0c0c0c]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-black/[0.07] dark:border-white/[0.08] bg-neutral-50/70 dark:bg-[#121212] text-[11px] font-medium uppercase tracking-[0.07em] text-neutral-500 dark:text-neutral-400">
                <th className="py-3.5 pl-5 pr-3 w-14">Status</th>
                <th className="py-3.5 px-3 w-14">#</th>
                <th className="py-3.5 px-3">Problem</th>
                <th className="py-3.5 px-3 hidden md:table-cell">Topic / Subtopic</th>
                <th className="py-3.5 px-3">Difficulty</th>
                <th className="py-3.5 px-3 hidden sm:table-cell">Platform</th>
                <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <Layers className="mx-auto h-6 w-6 text-neutral-300 dark:text-neutral-700 mb-3" />
                    <p className="text-[14px] font-medium text-black dark:text-white">
                      No matching problems found
                    </p>
                    <p className="mt-1 text-[13px] text-neutral-500 dark:text-neutral-400">
                      Try clearing your search or adjusting active filters.
                    </p>
                    <button
                      onClick={resetFilters}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-neutral-200 dark:border-white/15 px-4 py-1.5 text-[12.5px] font-medium text-black dark:text-white hover:border-black dark:hover:border-white cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Filters
                    </button>
                  </td>
                </tr>
              ) : (
                pageItems.map((p) => {
                  const prog = progressMap[p.slug];
                  const isSolved = Boolean(prog?.is_solved);
                  const isBookmarked = Boolean(prog?.is_bookmarked);
                  const hasNote = Boolean(notesMap[p.slug]);
                  const safeLink = isSafeExternalUrl(p.url);

                  return (
                    <tr
                      key={p.slug}
                      className={cn(
                        "group transition-colors hover:bg-neutral-50/90 dark:hover:bg-white/[0.03]",
                        isSolved && "bg-neutral-50/40 dark:bg-white/[0.02]"
                      )}
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.82 }}
                          whileHover={{ scale: 1.08 }}
                          transition={{ type: "spring", stiffness: 500, damping: 24 }}
                          onClick={() => toggleSolved(p)}
                          aria-label={isSolved ? `Mark ${p.name} unsolved` : `Mark ${p.name} solved`}
                          className={cn(
                            "inline-flex h-5 w-5 items-center justify-center rounded-md border transition-colors cursor-pointer",
                            isSolved
                              ? "border-black dark:border-white bg-black dark:bg-white text-white dark:text-black"
                              : "border-neutral-300 dark:border-white/25 bg-white dark:bg-transparent text-transparent hover:border-black dark:hover:border-white"
                          )}
                        >
                          <Check className="h-3 w-3 stroke-[3]" />
                        </motion.button>
                      </td>
                      <td className="py-3.5 px-3 text-[12px] font-mono text-neutral-400 dark:text-neutral-500 tabular-nums">
                        {p.sr_no}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "text-[13.5px] font-medium text-black dark:text-neutral-100",
                              isSolved && "line-through text-neutral-400 dark:text-neutral-500"
                            )}
                          >
                            {p.name}
                          </span>
                          {!p.url && (
                            <span
                              title="Practice link coming soon"
                              className="inline-flex items-center gap-1 rounded-full border border-neutral-200 dark:border-white/10 bg-neutral-100 dark:bg-white/[0.05] px-2 py-0.5 text-[10px] font-medium text-neutral-600 dark:text-neutral-400"
                            >
                              <AlertTriangle className="h-2.5 w-2.5" />
                              Soon
                            </span>
                          )}
                        </div>
                        <div className="md:hidden mt-0.5 text-[11.5px] text-neutral-500 dark:text-neutral-400">
                          {p.topic} · {p.subtopic}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 hidden md:table-cell">
                        <div className="text-[12.5px] font-medium text-neutral-800 dark:text-neutral-200">
                          {p.topic}
                        </div>
                        <div className="text-[11.5px] text-neutral-400 dark:text-neutral-500">
                          {p.subtopic}
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <DifficultyStars level={p.difficulty} />
                      </td>
                      <td className="py-3.5 px-3 hidden sm:table-cell">
                        <span className="inline-flex items-center rounded-full border border-neutral-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-neutral-600 dark:text-neutral-300">
                          {p.platform || "Concept"}
                        </span>
                      </td>
                      <td className="py-3.5 pl-3 pr-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openListPicker(p)}
                            aria-label="Add to list"
                            title="Add to list"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:text-black dark:hover:text-white cursor-pointer"
                          >
                            <ListPlus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleRevisit(p)}
                            aria-label="Mark for revisit"
                            aria-pressed={progressMap[p.slug]?.revisit_status === "revisit"}
                            title="Mark for revisit"
                            className={cn(
                              "inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer",
                              progressMap[p.slug]?.revisit_status === "revisit"
                                ? "border-black dark:border-white bg-black dark:bg-white text-white dark:text-black"
                                : "border-transparent text-neutral-400 hover:border-neutral-200 dark:hover:border-white/20 hover:text-black dark:hover:text-white"
                            )}
                          >
                            <Repeat className="h-3.5 w-3.5" />
                          </button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.84 }}
                            onClick={() => toggleBookmark(p)}
                            aria-label="Bookmark problem"
                            className={cn(
                              "inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer",
                              isBookmarked
                                ? "border-black dark:border-white bg-black dark:bg-white text-white dark:text-black"
                                : "border-transparent text-neutral-400 hover:border-neutral-200 dark:hover:border-white/20 hover:text-black dark:hover:text-white"
                            )}
                          >
                            <Bookmark className="h-3.5 w-3.5" />
                          </motion.button>
                          <button
                            type="button"
                            onClick={() => setActiveNoteProblem(p)}
                            aria-label="Open private notes"
                            className={cn(
                              "inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer",
                              hasNote
                                ? "border-black dark:border-white bg-neutral-100 dark:bg-white/10 text-black dark:text-white"
                                : "border-transparent text-neutral-400 hover:border-neutral-200 dark:hover:border-white/20 hover:text-black dark:hover:text-white"
                            )}
                          >
                            <FileText className="h-3.5 w-3.5" />
                          </button>
                          {safeLink ? (
                            <a
                              href={p.url!}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-full bg-black dark:bg-white px-3 py-1.5 text-[12px] font-medium text-white dark:text-black transition-all hover:bg-neutral-800 dark:hover:bg-neutral-200 active:scale-[0.97]"
                            >
                              Solve
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-white/[0.03] px-3 py-1.5 text-[11.5px] font-medium text-neutral-400 dark:text-neutral-500 cursor-not-allowed">
                              Pending
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-black/[0.06] dark:border-white/[0.07] bg-neutral-50/50 dark:bg-[#101010] px-5 py-3.5 text-[12.5px] text-neutral-500 dark:text-neutral-400">
          <span className="tabular-nums">
            Page {safePage} of {totalPages} · {filteredProblems.length} problems
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="inline-flex items-center gap-1 rounded-full border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#161616] px-3 py-1.5 font-medium text-black dark:text-white disabled:opacity-40 hover:border-black dark:hover:border-white cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="inline-flex items-center gap-1 rounded-full border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#161616] px-3 py-1.5 font-medium text-black dark:text-white disabled:opacity-40 hover:border-black dark:hover:border-white cursor-pointer"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Private Notes Drawer */}
      <ProblemNotesDrawer
        problem={activeNoteProblem}
        note={activeNoteProblem ? notesMap[activeNoteProblem.slug] || null : null}
        isAuthenticated={isAuthenticated}
        onClose={() => setActiveNoteProblem(null)}
        onSave={handleSaveNote}
        onDelete={handleDeleteNote}
      />
      {listProblem && user && (
        <AddToList userId={user.id} problemId={problemIdMap[listProblem.slug]} name={listProblem.name} onClose={() => setListProblem(null)} />
      )}
    </div>
  );
}
