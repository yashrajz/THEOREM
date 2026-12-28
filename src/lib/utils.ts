import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const DIFFICULTY_META: Record<
  number,
  {
    level: 1 | 2 | 3 | 4 | 5;
    label: string;
    stars: string;
    meaning: string;
    badgeClass: string;
  }
> = {
  1: {
    level: 1,
    label: "Very Easy",
    stars: "★☆☆☆☆",
    meaning: "Absolute beginner-friendly, core syntax level",
    badgeClass: "bg-neutral-100 text-neutral-700 border-neutral-200",
  },
  2: {
    level: 2,
    label: "Easy",
    stars: "★★☆☆☆",
    meaning: "Foundation problems, minor logical thinking required",
    badgeClass: "bg-neutral-100 text-neutral-800 border-neutral-300",
  },
  3: {
    level: 3,
    label: "Medium",
    stars: "★★★☆☆",
    meaning: "Standard interview-level, requires pattern knowledge",
    badgeClass: "bg-neutral-200/80 text-neutral-900 border-neutral-300",
  },
  4: {
    level: 4,
    label: "Hard",
    stars: "★★★★☆",
    meaning: "Multi-concept, optimised approach needed",
    badgeClass: "bg-neutral-800 text-neutral-100 border-neutral-700",
  },
  5: {
    level: 5,
    label: "Very Hard",
    stars: "★★★★★",
    meaning: "FAANG-level, advanced techniques required",
    badgeClass: "bg-black text-white border-black",
  },
};

export function detectPlatform(url: string | null | undefined): string {
  if (!url) return "Unlinked";
  const u = url.toLowerCase();
  if (u.includes("leetcode.com")) return "LeetCode";
  if (u.includes("geeksforgeeks.org")) return "GeeksforGeeks";
  if (u.includes("codechef.com")) return "CodeChef";
  if (u.includes("hackerrank.com")) return "HackerRank";
  if (u.includes("cses.fi")) return "CSES";
  if (u.includes("codeforces.com")) return "Codeforces";
  if (u.includes("interviewbit.com")) return "InterviewBit";
  if (u.includes("codingninjas.com") || u.includes("naukri.com")) return "Code360";
  if (u.includes("spoj.com")) return "SPOJ";
  if (u.includes("atcoder.jp")) return "AtCoder";
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "") || "Other";
  } catch {
    return "Other";
  }
}

export function isSafeExternalUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function formatShortDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}
