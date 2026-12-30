"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Save, Lock, Trash2 } from "lucide-react";
import type { DSAProblem, UserProblemNote } from "@/lib/types";
import { DifficultyStars } from "@/components/ui/difficulty-stars";

interface ProblemNotesDrawerProps {
  problem: DSAProblem | null;
  note: UserProblemNote | null;
  isAuthenticated: boolean;
  onClose: () => void;
  onSave: (slug: string, note: Omit<UserProblemNote, "problem_slug" | "updated_at">) => Promise<void>;
  onDelete: (slug: string) => Promise<void>;
}

export function ProblemNotesDrawer({
  problem,
  note,
  isAuthenticated,
  onClose,
  onSave,
  onDelete,
}: ProblemNotesDrawerProps) {
  const [approach, setApproach] = useState("");
  const [logic, setLogic] = useState("");
  const [timeComplexity, setTimeComplexity] = useState("");
  const [spaceComplexity, setSpaceComplexity] = useState("");
  const [mistakes, setMistakes] = useState("");
  const [observations, setObservations] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setApproach(note?.approach || "");
    setLogic(note?.logic || "");
    setTimeComplexity(note?.time_complexity || "");
    setSpaceComplexity(note?.space_complexity || "");
    setMistakes(note?.mistakes || "");
    setObservations(note?.observations || "");
    setContent(note?.content || "");
  }, [problem?.slug, note]);

  const handleSave = async () => {
    if (!problem || !isAuthenticated) return;
    setSaving(true);
    try {
      await onSave(problem.slug, {
        approach,
        logic,
        time_complexity: timeComplexity,
        space_complexity: spaceComplexity,
        mistakes,
        observations,
        content,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {problem && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[3px]"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-xl bg-white dark:bg-[#0c0c0c] border-l border-black/10 dark:border-white/10 shadow-2xl flex flex-col"
            aria-label="Private problem notes"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-neutral-200 dark:border-white/10 px-6 py-5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-500">
                  <span>#{problem.sr_no}</span>
                  <span>·</span>
                  <span>{problem.topic}</span>
                </div>
                <h2 className="mt-1 text-[18px] font-semibold tracking-[-0.02em] text-black dark:text-white truncate">
                  {problem.name}
                </h2>
                <div className="mt-2 flex items-center gap-3">
                  <DifficultyStars level={problem.difficulty} showLabel />
                  <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                    <Lock className="h-3 w-3" /> Private to your account
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 dark:border-white/15 text-neutral-600 dark:text-neutral-300 hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white cursor-pointer shrink-0"
                aria-label="Close notes drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {!isAuthenticated && (
                <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#141414] p-4 text-[13px] text-neutral-700 dark:text-neutral-300">
                  <p className="font-medium text-black dark:text-white">Sign in required to save private notes</p>
                  <p className="mt-1 text-neutral-500 dark:text-neutral-400">
                    Your notes are strictly isolated per user in PostgreSQL. Sign in to create, edit, and sync notes across sessions.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-[12px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Approach
                </label>
                <textarea
                  value={approach}
                  onChange={(e) => setApproach(e.target.value)}
                  disabled={!isAuthenticated}
                  rows={2}
                  placeholder="High-level intuition or pattern (e.g., Two pointers, Binary Search on answer)..."
                  className="w-full rounded-xl border border-neutral-200 dark:border-white/12 bg-white dark:bg-[#141414] px-3.5 py-2.5 text-[13px] text-black dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-black dark:focus:border-white focus:outline-none disabled:bg-neutral-50 dark:disabled:bg-white/[0.03] disabled:text-neutral-400"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Logic & Key Steps
                </label>
                <textarea
                  value={logic}
                  onChange={(e) => setLogic(e.target.value)}
                  disabled={!isAuthenticated}
                  rows={3}
                  placeholder="Outline the exact state transitions, invariants, or edge cases..."
                  className="w-full rounded-xl border border-neutral-200 dark:border-white/12 bg-white dark:bg-[#141414] px-3.5 py-2.5 text-[13px] text-black dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-black dark:focus:border-white focus:outline-none disabled:bg-neutral-50 dark:disabled:bg-white/[0.03] disabled:text-neutral-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Time Complexity
                  </label>
                  <input
                    value={timeComplexity}
                    onChange={(e) => setTimeComplexity(e.target.value)}
                    disabled={!isAuthenticated}
                    placeholder="e.g. O(n log n)"
                    className="w-full rounded-xl border border-neutral-200 dark:border-white/12 bg-white dark:bg-[#141414] px-3.5 py-2 text-[13px] font-mono text-black dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-black dark:focus:border-white focus:outline-none disabled:bg-neutral-50 dark:disabled:bg-white/[0.03]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Space Complexity
                  </label>
                  <input
                    value={spaceComplexity}
                    onChange={(e) => setSpaceComplexity(e.target.value)}
                    disabled={!isAuthenticated}
                    placeholder="e.g. O(1)"
                    className="w-full rounded-xl border border-neutral-200 dark:border-white/12 bg-white dark:bg-[#141414] px-3.5 py-2 text-[13px] font-mono text-black dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-black dark:focus:border-white focus:outline-none disabled:bg-neutral-50 dark:disabled:bg-white/[0.03]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Mistakes / Edge Cases
                </label>
                <textarea
                  value={mistakes}
                  onChange={(e) => setMistakes(e.target.value)}
                  disabled={!isAuthenticated}
                  rows={2}
                  placeholder="Off-by-one errors, integer overflow, empty input..."
                  className="w-full rounded-xl border border-neutral-200 dark:border-white/12 bg-white dark:bg-[#141414] px-3.5 py-2.5 text-[13px] text-black dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-black dark:focus:border-white focus:outline-none disabled:bg-neutral-50 dark:disabled:bg-white/[0.03] disabled:text-neutral-400"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                  Important Observations / Markdown Notes
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  disabled={!isAuthenticated}
                  rows={4}
                  placeholder="Free-form markdown notes, follow-up variations, or snippets..."
                  className="w-full rounded-xl border border-neutral-200 dark:border-white/12 bg-white dark:bg-[#141414] px-3.5 py-2.5 text-[13px] font-mono text-black dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-black dark:focus:border-white focus:outline-none disabled:bg-neutral-50 dark:disabled:bg-white/[0.03] disabled:text-neutral-400"
                />
              </div>

              {note?.updated_at && (
                <p className="text-[11px] text-neutral-400 dark:text-neutral-500">
                  Last saved: {new Date(note.updated_at).toLocaleString()}
                </p>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-neutral-200 dark:border-white/10 px-6 py-4 bg-neutral-50/70 dark:bg-[#101010]">
              {note && isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => onDelete(problem.slug)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/60 dark:hover:bg-white/10 hover:text-black dark:hover:text-white cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#161616] px-4 py-2 text-[12.5px] font-medium text-black dark:text-white hover:border-black dark:hover:border-white cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!isAuthenticated || saving}
                  className="inline-flex items-center gap-1.5 rounded-full bg-black dark:bg-white px-5 py-2 text-[12.5px] font-medium text-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-40 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  {saving ? "Saving..." : "Save Note"}
                </button>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
