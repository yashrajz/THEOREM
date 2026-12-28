"use client";

import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { TheoremLogo } from "@/components/brand/theorem-logo";

const FOOTER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/dsa", label: "DSA Practice" },
  { href: "/learn", label: "Learn" },
  { href: "/interview-preparation", label: "Interviews" },
  { href: "/roadmaps", label: "Roadmaps" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/admin", label: "Admin" },
];

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-white border-t border-black/[0.08] pt-16 overflow-hidden">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 pb-14">
          {/* Left Navigation */}
          <div className="md:col-span-3 space-y-2.5">
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block text-[14px] font-medium text-neutral-600 hover:text-black transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Center Brand */}
          <div className="md:col-span-6 flex flex-col items-start md:items-center text-left md:text-center gap-4">
            <TheoremLogo />
            <p className="max-w-md text-[14px] leading-relaxed text-neutral-500">
              One platform. Everything a Computer Science engineer needs to learn,
              practice, and track real placement progress.
            </p>
            <Link
              href="/dsa"
              className="mt-1 inline-flex items-center justify-center rounded-full bg-black px-5 py-2.5 text-[13px] font-medium text-white transition-all hover:bg-neutral-800 active:scale-[0.98]"
            >
              Explore 502 Problems
            </Link>
          </div>

          {/* Right CTA */}
          <div className="md:col-span-3 flex flex-col items-start md:items-end justify-between gap-6">
            <Link
              href="/interview-preparation"
              className="inline-flex items-center justify-center rounded-full border border-neutral-200 px-5 py-2 text-[13px] font-medium text-black hover:border-black transition-colors"
            >
              Placement Hub
            </Link>
            <button
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 hover:border-black hover:text-black transition-colors cursor-pointer"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Meta line */}
        <div className="flex flex-col gap-3 border-t border-black/[0.06] py-6 text-[12px] text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} THEOREM. Built for CSE Engineers.</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-neutral-400">
            DSA · Core CS · Interviews · Roadmaps
          </span>
          <div className="flex items-center gap-5">
            <Link href="/admin/import" className="hover:text-black transition-colors">
              Excel Import
            </Link>
            <Link href="/login" className="hover:text-black transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </div>

      {/* Signature Giant Cropped Wordmark (inspired by Reference Video ending frame) */}
      <div
        className="w-full select-none pointer-events-none pt-2 -mb-[0.14em]"
        aria-hidden="true"
      >
        <div className="mx-auto max-w-[1440px] px-2 text-center font-semibold tracking-[-0.055em] leading-[0.82] text-black text-[20vw] sm:text-[18.5vw] lg:text-[210px]">
          Theorem
        </div>
      </div>
    </footer>
  );
}
