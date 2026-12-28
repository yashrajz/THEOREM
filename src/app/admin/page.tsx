import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Copy,
  FileSpreadsheet,
  Info,
  ShieldCheck,
} from "lucide-react";
import { getDataAuditStats } from "@/lib/dsa-data";

export default function AdminDashboardPage() {
  const audit = getDataAuditStats();

  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-12 sm:py-16 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
            Protected Administration Interface
          </span>
          <h1 className="mt-2 text-[36px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.06] text-black">
            Admin Panel
          </h1>
          <p className="mt-2 max-w-2xl text-[14.5px] text-neutral-500">
            Source workbook audit, Excel import manager, taxonomy review, and content
            publishing controls. Server-side RLS enforces admin permissions when Supabase is connected.
          </p>
        </div>
        <Link
          href="/admin/import"
          className="shrink-0 inline-flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-[13px] font-medium text-white hover:bg-neutral-800"
        >
          <FileSpreadsheet className="h-4 w-4" />
          Open Excel Importer
        </Link>
      </div>

      {/* Audit KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: "Total Records", val: audit.totalProblems },
          { label: "Course Phases", val: audit.totalPhases },
          { label: "Verified Links", val: audit.withLinks },
          { label: "Missing Links", val: audit.missingLinksCount },
          { label: "Duplicate Names", val: audit.duplicateNames.length },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-black/[0.08] bg-white p-5"
          >
            <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-500">
              {item.label}
            </div>
            <div className="mt-2 text-[32px] font-semibold tracking-[-0.04em] tabular-nums">
              {item.val}
            </div>
          </div>
        ))}
      </div>

      {/* Missing Links Review */}
      <section className="rounded-2xl border border-black/[0.08] bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-black inline-flex items-center gap-2">
            <AlertTriangle className="h-4.5 w-4.5" />
            Missing Hyperlink Targets ({audit.missingLinksCount})
          </h2>
          <Link
            href="/admin/import"
            className="text-[12.5px] font-medium text-black hover:underline inline-flex items-center gap-1"
          >
            Fix in Importer <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <p className="text-[13px] text-neutral-500 mb-4">
          These entries had no hyperlink target in <span className="font-mono text-black">DSA_Master_Sheet.xlsx</span>.
          Per specification, no external URLs have been fabricated.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-neutral-200 text-[11px] uppercase tracking-[0.06em] text-neutral-500">
                <th className="py-2.5 pr-4">Row</th>
                <th className="py-2.5 px-4">#</th>
                <th className="py-2.5 px-4">Topic</th>
                <th className="py-2.5 px-4">Problem Name</th>
                <th className="py-2.5 pl-4">Difficulty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {audit.missingLinks.map((m) => (
                <tr key={m.slug}>
                  <td className="py-2.5 pr-4 font-mono text-neutral-400">{m.excel_row}</td>
                  <td className="py-2.5 px-4 font-mono text-neutral-600">{m.sr_no}</td>
                  <td className="py-2.5 px-4 font-medium text-neutral-800">{m.topic}</td>
                  <td className="py-2.5 px-4 text-black font-medium">{m.name}</td>
                  <td className="py-2.5 pl-4 text-neutral-600">
                    {m.difficulty ? `★${m.difficulty}` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Duplicates + Taxonomy Inconsistencies */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-2xl border border-black/[0.08] bg-white p-6">
          <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-black inline-flex items-center gap-2 mb-4">
            <Copy className="h-4 w-4" />
            Duplicate Problem Names ({audit.duplicateNames.length})
          </h2>
          <div className="space-y-2.5">
            {audit.duplicateNames.map((d) => (
              <div
                key={d.name}
                className="flex items-center justify-between rounded-xl border border-neutral-100 bg-neutral-50 px-4 py-3 text-[13px]"
              >
                <span className="font-medium text-black capitalize">{d.name}</span>
                <span className="font-mono text-[11.5px] text-neutral-500">
                  Sr #{d.srNos.join(", #")}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[12px] text-neutral-500">
            Also detected <strong className="text-black">{audit.duplicateUrls.length}</strong>{" "}
            duplicate URLs across the workbook.
          </p>
        </section>

        <section className="rounded-2xl border border-black/[0.08] bg-white p-6">
          <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-black inline-flex items-center gap-2 mb-4">
            <Info className="h-4 w-4" />
            Worksheet Taxonomy Differences
          </h2>
          <div className="space-y-2.5">
            {audit.taxonomyNotes.map((t) => (
              <div
                key={t.summaryName}
                className="rounded-xl border border-neutral-100 bg-neutral-50 p-3.5 text-[12.5px]"
              >
                <div className="font-semibold text-black">
                  {t.summaryName} ↔ {t.mainSheetName}
                </div>
                <p className="mt-1 text-neutral-500">{t.note}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Security note */}
      <div className="rounded-2xl bg-neutral-950 text-white p-6 flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 text-neutral-300 shrink-0 mt-0.5" />
        <div className="text-[13px]">
          <p className="font-semibold">Legacy Excel Status Isolation Active</p>
          <p className="mt-1 text-neutral-400">
            The source workbook&apos;s <span className="font-mono text-white">Status</span> and{" "}
            <span className="font-mono text-white">Revisit</span> columns are stored as source
            metadata only. Every registered user starts with independent, private progress rows in PostgreSQL.
          </p>
        </div>
      </div>
    </div>
  );
}
