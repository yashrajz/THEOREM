"use client";

import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { TheoremLogo } from "@/components/brand/theorem-logo";

const PRODUCT_LINKS = [
  { href: "/dsa", label: "DSA Practice" },
  { href: "/learn", label: "Core CS Library" },
  { href: "/interview-preparation", label: "Interviews" },
  { href: "/roadmaps", label: "Roadmaps" },
];

const ACCOUNT_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/profile", label: "Profile" },
  { href: "/login", label: "Sign in" },
  { href: "/signup", label: "Create account" },
];

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-[#050505] text-white border-t border-white/[0.1] pt-16 sm:pt-20 overflow-hidden">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Top unified row */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 pb-14">
          <div className="md:col-span-5 space-y-4">
            <TheoremLogo inverted />
            <p className="max-w-sm text-[14px] leading-relaxed text-neutral-400">
              One platform. Everything a Computer Science engineer needs to learn,
              practice, and track real placement progress.
            </p>
            <div className="pt-2">
              <Link
                href="/dsa"
                className="group inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13px] font-medium text-black transition-all hover:bg-neutral-200 active:scale-[0.98]"
              >
                Start Practicing
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <div className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-400">
              Platform
            </div>
            {PRODUCT_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block text-[14px] text-neutral-300 hover:text-white transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="md:col-span-2 space-y-3">
            <div className="text-xs font-medium uppercase tracking-[0.14em] text-neutral-400">
              Account
            </div>
            {ACCOUNT_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block text-[14px] text-neutral-300 hover:text-white transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="md:col-span-2 flex md:justify-end items-start">
            <button
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-neutral-300 hover:bg-white hover:text-black transition-all cursor-pointer"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Subtle divider + single copyright line */}
        <div className="flex flex-col gap-2 border-t border-white/[0.08] py-5 text-[12px] text-neutral-400 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} THEOREM. Built for CSE Engineers.</span>
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-neutral-400">
            DSA · Core CS · Interviews · Roadmaps
          </span>
        </div>
      </div>

      {/* Integrated Luxurious Full-Width Chrome Wordmark */}
      <div
        className="w-full select-none pointer-events-none pt-4 -mb-[0.15em]"
        aria-hidden="true"
      >
        <div className="mx-auto max-w-[1440px] px-2 text-center font-semibold tracking-[-0.055em] leading-[0.82] text-[20vw] sm:text-[18.5vw] lg:text-[220px] bg-gradient-to-b from-white/20 via-white/[0.06] to-transparent bg-clip-text text-transparent">
          Theorem
        </div>
      </div>
    </footer>
  );
}
