"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  User as UserIcon,
  Save,
  LogOut,
  Sun,
  Moon,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { createClient } from "@/lib/supabase/client";

export default function ProfilePage() {
  const router = useRouter();
  const { user, role, isLoading, signOut } = useAuth();
  const { theme, setTheme } = useTheme();

  const [fullName, setFullName] = useState("");
  const [college, setCollege] = useState("");
  const [gradYear, setGradYear] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function loadProfile() {
      const sb = createClient();
      if (!sb || !user) return;
      const { data } = await sb
        .from("profiles")
        .select("full_name, college, graduation_year, bio")
        .eq("id", user.id)
        .maybeSingle();

      if (cancelled || !data) return;
      setFullName(data.full_name || "");
      setCollege(data.college || "");
      setGradYear(data.graduation_year ? String(data.graduation_year) : "");
      setBio(data.bio || "");
    }

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const sb = createClient();
    if (!sb) return;
    setSaving(true);
    try {
      const { error } = await sb.from("profiles").update({
        full_name: fullName.trim() || null,
        college: college.trim() || null,
        graduation_year: gradYear ? Number(gradYear) : null,
        bio: bio.trim() || null,
        updated_at: new Date().toISOString(),
      }).eq("id", user.id);
      if (error) throw error;
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    const sb = createClient();
    if (!sb) return;
    const tables = ["profiles", "user_progress", "user_notes", "bookmarks", "custom_lists", "custom_list_problems", "user_goals", "roadmap_progress"];
    const results = await Promise.all(tables.map((t) => sb.from(t).select("*")));
    if (results.some((r) => r.error)) return void toast.error("Export failed. Try again.");
    // RLS lets admins read every profile, so keep only their own.
    const data = Object.fromEntries(tables.map((t, i) => [t, t === "profiles" ? results[i].data!.filter((r) => r.id === user!.id) : results[i].data]));
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "theorem-data.json" });
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Delete your account, notes and progress? This cannot be undone.")) return;
    const sb = createClient();
    if (!sb) return;
    const { error } = await sb.rpc("delete_own_account");
    if (error) return void toast.error("Could not delete the account.");
    await signOut();
    router.push("/");
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out");
    router.push("/");
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[760px] px-5 sm:px-8 py-16">
        <div className="h-40 rounded-2xl bg-neutral-100 dark:bg-white/5 animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[520px] px-5 py-24 text-center">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 dark:bg-white/10 mb-5">
          <UserIcon className="h-5 w-5" />
        </div>
        <h1 className="text-[28px] font-semibold tracking-[-0.03em]">
          Sign in to manage your profile
        </h1>
        <p className="mt-2 text-[14px] text-neutral-500 dark:text-neutral-400">
          Update your academic details, appearance preferences, and account settings.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex items-center justify-center rounded-full bg-black dark:bg-white px-6 py-2.5 text-[13.5px] font-medium text-white dark:text-black"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[820px] px-5 sm:px-8 py-12 sm:py-16 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-black/[0.08] dark:border-white/10 pb-6">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.12em] text-neutral-500">
            Account & Preferences
          </span>
          <h1 className="mt-2 text-[34px] sm:text-[42px] font-semibold tracking-[-0.035em] leading-none">
            My Profile
          </h1>
          <p className="mt-2 text-[13.5px] text-neutral-500 dark:text-neutral-400 flex items-center gap-2">
            <span>{user.email}</span>
            {role === "admin" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-black dark:bg-white px-2.5 py-0.5 text-xs font-medium text-white dark:text-black">
                <ShieldCheck className="h-3 w-3" /> Admin
              </span>
            )}
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 dark:border-white/15 px-4 py-2 text-[13px] font-medium hover:border-black dark:hover:border-white transition-colors"
        >
          <LayoutDashboard className="h-3.5 w-3.5" />
          Dashboard
        </Link>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-black/[0.08] dark:border-white/10 bg-white dark:bg-[#0e0e0e] p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pf0" className="block text-[12px] font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
              Full Name
            </label>
            <input
              id="pf0"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0a0a0a] px-3.5 py-2.5 text-[13.5px] focus:border-black dark:focus:border-white"
            />
          </div>
          <div>
            <label htmlFor="pf1" className="block text-[12px] font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
              Graduation Year
            </label>
            <input
              id="pf1"
              type="number"
              min={2020}
              max={2035}
              value={gradYear}
              onChange={(e) => setGradYear(e.target.value)}
              placeholder="2027"
              className="w-full rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0a0a0a] px-3.5 py-2.5 text-[13.5px] font-mono focus:border-black dark:focus:border-white"
            />
          </div>
        </div>

        <div>
          <label htmlFor="pf2" className="block text-[12px] font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
            College / University
          </label>
          <input
            id="pf2"
              value={college}
            onChange={(e) => setCollege(e.target.value)}
            placeholder="e.g., NIT Trichy / VIT / IIT Delhi"
            className="w-full rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0a0a0a] px-3.5 py-2.5 text-[13.5px] focus:border-black dark:focus:border-white"
          />
        </div>

        <div>
          <label htmlFor="pf3" className="block text-[12px] font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
            Bio / Preparation Focus
          </label>
          <textarea
            id="pf3"
              rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Focusing on DSA, DBMS, and backend internships..."
            className="w-full rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#0a0a0a] px-3.5 py-2.5 text-[13.5px] focus:border-black dark:focus:border-white"
          />
        </div>

        <div className="pt-3 flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-black dark:bg-white px-6 py-2.5 text-[13px] font-medium text-white dark:text-black hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      {/* Appearance & Session */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-black/[0.08] dark:border-white/10 bg-white dark:bg-[#0e0e0e] p-6">
          <h2 className="text-[15px] font-semibold">Appearance</h2>
          <p className="mt-1 text-[12.5px] text-neutral-500 dark:text-neutral-400">
            Choose your preferred workspace theme.
          </p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border py-2 text-[12.5px] font-medium cursor-pointer transition-colors ${
                theme === "light"
                  ? "border-black bg-black text-white"
                  : "border-neutral-200 dark:border-white/15 hover:border-black dark:hover:border-white"
              }`}
            >
              <Sun className="h-3.5 w-3.5" /> Light
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border py-2 text-[12.5px] font-medium cursor-pointer transition-colors ${
                theme === "dark"
                  ? "border-white bg-white text-black"
                  : "border-neutral-200 dark:border-white/15 hover:border-black dark:hover:border-white"
              }`}
            >
              <Moon className="h-3.5 w-3.5" /> Dark
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-black/[0.08] dark:border-white/10 bg-white dark:bg-[#0e0e0e] p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-[15px] font-semibold">Session</h2>
            <p className="mt-1 text-[12.5px] text-neutral-500 dark:text-neutral-400">
              Sign out from this browser securely.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-neutral-300 dark:border-white/20 py-2 text-[12.5px] font-medium hover:bg-neutral-100 dark:hover:bg-white/10 cursor-pointer transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </div>
      <div className="flex gap-4 text-[13px]">
        <button type="button" className="underline cursor-pointer" onClick={handleExport}>Download my data</button>
        <button type="button" className="underline text-red-700 dark:text-red-400 cursor-pointer" onClick={handleDeleteAccount}>Delete my account</button>
      </div>
    </div>
  );
}
