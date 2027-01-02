import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ExcelImportManager } from "@/components/admin/excel-import-manager";

export default function AdminImportPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-12 sm:py-16">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-neutral-500 hover:text-black mb-6 dark:text-neutral-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Admin Panel
      </Link>

      <div className="mb-10">
        <span className="text-xs font-medium uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
          Admin · Reusable Workbook Importer
        </span>
        <h1 className="mt-2 text-[36px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.06] text-black dark:text-white">
          Excel Import Manager
        </h1>
        <p className="mt-2 max-w-2xl text-[14.5px] text-neutral-500 dark:text-neutral-400">
          Upload <span className="font-mono text-black dark:text-white">DSA_Master_Sheet.xlsx</span>{" "}
          or future updates to preview merged cells, extract real hyperlinks, edit
          missing URLs, and resolve duplicate entries before publishing.
        </p>
      </div>

      <ExcelImportManager />
    </div>
  );
}
