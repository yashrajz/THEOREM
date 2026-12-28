"use client";

import React from "react";
import Link from "next/link";
import { Lock, ArrowRight, Target, Flame, Layers, CheckCircle2 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { useAuth } from "@/components/providers/auth-provider";

interface DashboardProps {
  totalProblems: number;
  totalPhases: number;
  totalTopics: number;
  difficultyData: { name: string; count: number }[];
  phaseData: { name: string; count: number; short: string }[];
  topTopics: { name: string; count: number }[];
}

export function DashboardClient({
  totalProblems,
  totalPhases,
  totalTopics,
  difficultyData,
  phaseData,
  topTopics,
}: DashboardProps) {
  const { user, isConfigured } = useAuth();

  return (
    <div className="space-y-8">
      {/* Auth Status Banner for Guests */}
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
                THEOREM never fabricates fake solved counts or streaks. Charts below
                reflect the real 502-problem master sheet structure until your account tracks completions.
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

      {/* Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total DSA Problems", value: totalProblems, sub: `${totalPhases} phases`, icon: Layers },
          { label: "Solved Problems", value: user ? "0" : "—", sub: user ? "Start solving in DSA tab" : "Requires sign-in", icon: CheckCircle2 },
          { label: "Current Streak", value: user ? "0d" : "—", sub: "Daily goal tracking", icon: Flame },
          { label: "Topics Covered", value: totalTopics, sub: "Main sheet taxonomy", icon: Target },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-black/[0.08] bg-white p-5"
            >
              <div className="flex items-center justify-between text-neutral-500">
                <span className="text-[11.5px] font-medium uppercase tracking-[0.06em]">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 text-neutral-400" />
              </div>
              <div className="mt-3 text-[34px] font-semibold tracking-[-0.04em] text-black tabular-nums leading-none">
                {card.value}
              </div>
              <div className="mt-2 text-[12px] text-neutral-500">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-2xl border border-black/[0.08] bg-white p-6">
          <div className="mb-4">
            <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-black">
              5-Level Difficulty Breakdown
            </h2>
            <p className="text-[12.5px] text-neutral-500">
              Exact distribution from DSA_Master_Sheet.xlsx
            </p>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={difficultyData}>
                <XAxis dataKey="name" tick={{ fill: "#666", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#888", fontSize: 11 }} axisLine={false} tickLine={false} width={32} />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.03)" }}
                  contentStyle={{
                    backgroundColor: "#0a0a0a",
                    border: "none",
                    borderRadius: "10px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" fill="#0a0a0a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-black/[0.08] bg-white p-6">
          <div className="mb-4">
            <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-black">
              Problems per Course Phase
            </h2>
            <p className="text-[12.5px] text-neutral-500">
              Ordered from Fundamentals (P1) to Exhaustive Search & DP (P9)
            </p>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={phaseData}>
                <XAxis dataKey="short" tick={{ fill: "#666", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#888", fontSize: 11 }} axisLine={false} tickLine={false} width={32} />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.03)" }}
                  contentStyle={{
                    backgroundColor: "#0a0a0a",
                    border: "none",
                    borderRadius: "10px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" fill="#171717" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Largest Topics */}
      <div className="rounded-2xl border border-black/[0.08] bg-white p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-black">
              Highest-Volume DSA Topics
            </h2>
            <p className="text-[12.5px] text-neutral-500">
              Prioritize high-frequency interview topics alongside ordered phase study
            </p>
          </div>
          <Link
            href="/dsa"
            className="text-[12.5px] font-medium text-black hover:underline"
          >
            Open Sheet →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {topTopics.map((t) => (
            <div
              key={t.name}
              className="rounded-xl border border-neutral-100 bg-neutral-50/70 p-4 flex items-center justify-between"
            >
              <span className="text-[13px] font-medium text-neutral-900 truncate pr-2">
                {t.name}
              </span>
              <span className="font-mono text-[12px] font-semibold text-black tabular-nums">
                {t.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
