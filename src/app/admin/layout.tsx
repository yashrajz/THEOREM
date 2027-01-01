"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, FileSpreadsheet, FolderTree, HelpCircle, LayoutDashboard, Link2, ListChecks, Map, MessageSquare, Milestone } from "lucide-react";

const NAV = [
  ["", "Overview", LayoutDashboard],
  ["/problems", "DSA problems", ListChecks],
  ["/topics", "Topics", FolderTree],
  ["/content", "Lessons", BookOpen],
  ["/questions", "Questions", HelpCircle],
  ["/resources", "Materials", Link2],
  ["/roadmaps", "Roadmaps", Map],
  ["/steps", "Roadmap stages", Milestone],
  ["/experiences", "Experiences", MessageSquare],
  ["/import", "Excel import", FileSpreadsheet],
] as const;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-8 lg:flex-row">
      <nav aria-label="Admin" className="flex shrink-0 gap-1 overflow-x-auto lg:w-52 lg:flex-col">
        {NAV.map(([href, label, Icon]) => {
          const active = path === `/admin${href}`;
          return (
            <Link
              key={href}
              href={`/admin${href}`}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-medium ${active ? "bg-black text-white dark:bg-white dark:text-black" : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-white/10"}`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
