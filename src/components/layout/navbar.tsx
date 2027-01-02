"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShieldCheck, Sun, Moon, User as UserIcon } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TheoremLogo } from "@/components/brand/theorem-logo";
import { useAuth } from "@/components/providers/auth-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils";

const PUBLIC_NAV_LINKS = [
  { href: "/dsa", label: "DSA Practice" },
  { href: "/learn", label: "Learn" },
  { href: "/interview-preparation", label: "Interviews" },
  { href: "/roadmaps", label: "Roadmaps" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, role } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const navLinks = user
    ? [{ href: "/dashboard", label: "Dashboard" }, ...PUBLIC_NAV_LINKS]
    : PUBLIC_NAV_LINKS;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-colors duration-300",
        scrolled
          ? "bg-white/90 dark:bg-[#050505]/90 backdrop-blur-md border-b border-black/[0.08] dark:border-white/[0.1]"
          : "bg-white/80 dark:bg-[#050505]/80 backdrop-blur-sm border-b border-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-5 sm:px-8">
        {/* Brand */}
        <Link
          href={user && role !== "admin" ? "/dashboard" : "/"}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white rounded-md"
        >
          <TheoremLogo inverted={theme === "dark"} />
        </Link>

        {/* Center Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
          {navLinks.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative px-3.5 py-1.5 text-[13.5px] font-medium transition-colors rounded-full",
                  active
                    ? "text-black dark:text-white"
                    : "text-neutral-500 hover:text-black dark:text-neutral-400 dark:hover:text-white"
                )}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-x-3.5 -bottom-[17px] h-[1.5px] bg-black dark:bg-white"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions (no Sign Out button in navbar — lives cleanly in /profile) */}
        <div className="hidden md:flex items-center gap-2.5">
          {/* Smooth Animated Theme Toggle */}
          <motion.button
            type="button"
            onClick={toggleTheme}
            whileTap={{ scale: 0.88 }}
            aria-label="Toggle dark and light theme"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#111] text-black dark:text-white hover:border-black dark:hover:border-white/40 transition-colors cursor-pointer overflow-hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          {role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 dark:border-white/15 px-3 py-1.5 text-[12.5px] font-medium text-neutral-700 dark:text-neutral-200 hover:border-black dark:hover:border-white transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          {user ? (
            <Link
              href="/profile"
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                isActive("/profile")
                  ? "border-black dark:border-white bg-black dark:bg-white text-white dark:text-black"
                  : "border-neutral-200 dark:border-white/15 text-black dark:text-white hover:border-black dark:hover:border-white"
              )}
            >
              <UserIcon className="h-3.5 w-3.5" />
              <span>{user.user_metadata?.full_name || user.email?.split("@")[0]}</span>
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3 py-1.5 text-[13.5px] font-medium text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center justify-center rounded-full bg-black dark:bg-white px-4 py-2 text-[13px] font-medium text-white dark:text-black transition-all hover:bg-neutral-800 dark:hover:bg-neutral-200 active:scale-[0.98]"
              >
                Start Practicing
              </Link>
            </>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 dark:border-white/15 text-black dark:text-white cursor-pointer"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 dark:border-white/15 text-black dark:text-white cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden border-b border-black/[0.08] dark:border-white/10 bg-white dark:bg-[#050505]"
          >
            <div className="space-y-1 px-5 py-4">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "block rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors",
                    isActive(item.href)
                      ? "bg-neutral-100 dark:bg-white/10 text-black dark:text-white"
                      : "text-neutral-600 dark:text-neutral-300"
                  )}
                >
                  {item.label}
                </Link>
              ))}
              {role === "admin" && (
                <Link
                  href="/admin"
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[15px] font-medium text-neutral-600 dark:text-neutral-300"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin Panel
                </Link>
              )}
              <div className="pt-3 mt-3 border-t border-neutral-100 dark:border-white/10 flex flex-col gap-2">
                {user ? (
                  <Link
                    href="/profile"
                    className="flex items-center justify-center gap-2 rounded-full bg-black dark:bg-white py-2.5 text-[14px] font-medium text-white dark:text-black"
                  >
                    <UserIcon className="h-4 w-4" />
                    My Profile
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="rounded-full border border-neutral-200 dark:border-white/15 py-2.5 text-center text-[14px] font-medium text-black dark:text-white"
                    >
                      Log in
                    </Link>
                    <Link
                      href="/signup"
                      className="rounded-full bg-black dark:bg-white py-2.5 text-center text-[14px] font-medium text-white dark:text-black"
                    >
                      Start Practicing
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
