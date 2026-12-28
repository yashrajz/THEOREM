import Link from "next/link";
import { ArrowUpRight, BookOpen, FileText } from "lucide-react";
import { CORE_SUBJECTS } from "@/lib/catalog-data";

export default function LearnPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-12 sm:py-16">
      <div className="mb-12">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
          Module 02 · Core Computer Science
        </span>
        <h1 className="mt-2 text-[36px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.06] text-black">
          Learning Library
        </h1>
        <p className="mt-3 max-w-2xl text-[14.5px] text-neutral-500">
          Structured topic outlines, interview questions, and admin-managed PDF
          resources across 8 core CSE subjects.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {CORE_SUBJECTS.map((subject, idx) => (
          <Link
            key={subject.slug}
            href={`/learn/${subject.slug}`}
            className="group rounded-2xl border border-black/[0.08] bg-white p-6 flex flex-col justify-between transition-all hover:border-black hover:shadow-[0_12px_30px_-18px_rgba(0,0,0,0.2)]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-neutral-400">
                  0{idx + 1}
                </span>
                <span className="rounded-full border border-neutral-200 px-2.5 py-0.5 text-[10.5px] font-medium text-neutral-600">
                  {subject.category}
                </span>
              </div>
              <div className="mt-5 text-[24px] font-semibold tracking-[-0.03em] text-black">
                {subject.shortTitle}
              </div>
              <h2 className="mt-1 text-[13.5px] font-medium text-neutral-800">
                {subject.title}
              </h2>
              <p className="mt-2.5 text-[12.5px] leading-relaxed text-neutral-500">
                {subject.description}
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between text-[12px] text-neutral-500">
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" />
                {subject.topics.length} topics
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-black group-hover:translate-x-0.5 transition-transform">
                Open <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <FileText className="h-5 w-5 text-black shrink-0 mt-0.5" />
          <div>
            <h3 className="text-[14px] font-semibold text-black">
              PDF Resources & Topic Notes Management
            </h3>
            <p className="mt-1 text-[13px] text-neutral-500">
              Administrators upload verified PDFs and full Markdown notes via the Admin Panel
              to keep published educational content authentic. No placeholder PDFs are shown.
            </p>
          </div>
        </div>
        <Link
          href="/admin"
          className="shrink-0 inline-flex items-center justify-center rounded-full bg-black px-5 py-2 text-[12.5px] font-medium text-white hover:bg-neutral-800"
        >
          Manage in Admin
        </Link>
      </div>
    </div>
  );
}
