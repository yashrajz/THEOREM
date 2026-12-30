"use client";

import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Upload,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  Copy,
  ShieldCheck,
} from "lucide-react";
import { parseDsaExcelFile, type ParsedWorkbookResult } from "@/lib/excel-parser";
import type { DifficultyLevel, ImportReviewRecord } from "@/lib/types";
import { cn, detectPlatform, slugify } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/providers/auth-provider";

export function ExcelImportManager() {
  const { user, role } = useAuth();
  const [result, setResult] = useState<ParsedWorkbookResult | null>(null);
  const [records, setRecords] = useState<ImportReviewRecord[]>([]);
  const [filterMode, setFilterMode] = useState<"all" | "missing_links" | "duplicates" | "invalid">("all");
  const [ignoreLegacyStatus, setIgnoreLegacyStatus] = useState(true);
  const [parsing, setParsing] = useState(false);
  const [committing, setCommitting] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "xlsx" && ext !== "xls") {
      toast.error("Please select a valid .xlsx or .xls Excel workbook.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.error("File size exceeds the 15 MB upload limit.");
      return;
    }

    setParsing(true);
    try {
      const parsed = await parseDsaExcelFile(file);
      setResult(parsed);
      setRecords(parsed.records);
      setFilterMode("all");
      toast.success(
        `Parsed ${parsed.summary.totalDetected} problems from "${parsed.mainSheetName}"`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to parse workbook");
    } finally {
      setParsing(false);
    }
  };

  const updateRecord = (id: string, patch: Partial<ImportReviewRecord>) => {
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== id) return rec;
        const updated = { ...rec, ...patch };
        if (patch.url !== undefined) {
          updated.platform = detectPlatform(patch.url);
        }
        const issues: string[] = [];
        if (!updated.url) issues.push("Missing hyperlink target");
        if (!updated.topic) issues.push("Missing topic");
        if (!updated.difficulty) issues.push("Missing difficulty");
        if (updated.isDuplicate) issues.push("Duplicate problem name");
        updated.issues = issues;
        updated.isValid = !issues.some((i) => i !== "Duplicate problem name");
        return updated;
      })
    );
  };

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (filterMode === "missing_links") return !r.url;
      if (filterMode === "duplicates") return r.isDuplicate;
      if (filterMode === "invalid") return !r.isValid;
      return true;
    });
  }, [records, filterMode]);

  const handleCommit = async () => {
    const selected = records.filter((r) => r.selected);
    if (!result || selected.length === 0) {
      toast.error("No records selected for import.");
      return;
    }
    if (!user || role !== "admin") {
      toast.error("Sign in with an administrator account to commit imports to Supabase.");
      return;
    }
    const supabase = createClient();
    if (!supabase) return;

    setCommitting(true);
    try {
      const { data: batch, error: batchError } = await supabase
        .from("import_batches")
        .insert({
          file_name: result.fileName,
          uploaded_by: user.id,
          total_detected: result.summary.totalDetected,
          valid_count: result.summary.validCount,
          missing_links_count: records.filter((r) => !r.url).length,
          duplicate_count: result.summary.duplicateRecords,
          error_count: records.filter((r) => !r.isValid).length,
          imported_count: selected.length,
          status: "committed",
        })
        .select("id")
        .single();

      if (batchError) throw batchError;

      // Find a taxonomy row by its unique keys, creating it if missing.
      const cache = new Map<string, string>();
      const ensure = async (
        table: "phases" | "categories" | "subcategories",
        match: Record<string, string>,
        extra: Record<string, unknown>
      ) => {
        const key = table + JSON.stringify(match);
        const hit = cache.get(key);
        if (hit) return hit;
        let { data, error } = await supabase.from(table).select("id").match(match).maybeSingle();
        if (!data && !error) {
          ({ data, error } = await supabase.from(table).insert({ ...match, ...extra }).select("id").single());
        }
        if (error || !data) throw error ?? new Error(`Could not save ${table}`);
        cache.set(key, data.id);
        return data.id as string;
      };

      const taxonomy: Record<"phase_id" | "category_id" | "subcategory_id", string | null>[] = [];
      for (const r of selected) {
        const order = Number(r.phase?.match(/PHASE\s+(\d+)/i)?.[1] ?? 0);
        const phase_id = r.phase
          ? await ensure("phases", { name: r.phase }, { slug: slugify(r.phase), display_order: order })
          : null;
        const category_id = r.topic
          ? await ensure("categories", { name: r.topic }, { slug: slugify(r.topic), phase_id })
          : null;
        const subcategory_id =
          category_id && r.subtopic
            ? await ensure("subcategories", { category_id, slug: slugify(r.subtopic) }, { name: r.subtopic })
            : null;
        taxonomy.push({ phase_id, category_id, subcategory_id });
      }

      const payload = selected.map((r, i) => ({
        ...taxonomy[i],
        sr_no: r.sr_no,
        slug: `${slugify(r.name)}-${r.sr_no}`,
        title: r.name,
        external_url: r.url,
        platform: r.platform || null,
        difficulty: r.difficulty,
        has_missing_link: !r.url,
        is_published: true,
        source_status: ignoreLegacyStatus ? r.source_status : r.source_status,
        source_notes: r.source_notes,
        source_revisit: r.source_revisit,
        import_batch_id: batch?.id || null,
      }));

      // ponytail: slug is name-sr_no, so renaming or renumbering creates a new row.
      const { error: upsertErr } = await supabase
        .from("problems")
        .upsert(payload, { onConflict: "slug" });

      if (upsertErr) throw upsertErr;

      toast.success(`Imported ${selected.length} records into Supabase successfully.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Import commit failed");
    } finally {
      setCommitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Upload Zone */}
      <label className="group flex flex-col items-center justify-center rounded-[24px] border-2 border-dashed border-neutral-300 bg-neutral-50/70 p-10 text-center transition-colors hover:border-black hover:bg-neutral-50 cursor-pointer">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white mb-4">
          <Upload className="h-5 w-5" />
        </span>
        <span className="text-[16px] font-semibold text-black">
          {parsing ? "Parsing workbook..." : "Upload DSA Excel Workbook (.xlsx)"}
        </span>
        <span className="mt-1.5 max-w-md text-[13px] text-neutral-500">
          Automatically handles merged cells, forward-fills Topic & Subtopic, extracts
          real hyperlink targets, flags missing links, and detects duplicates.
        </span>
        <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-black px-5 py-2 text-[12.5px] font-medium text-white">
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Choose Excel File
        </span>
        <input
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileChange}
          className="sr-only"
        />
      </label>

      {result && (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: "Total Detected", val: result.summary.totalDetected },
              { label: "Valid & Unique", val: result.summary.validCount },
              { label: "Missing Links", val: records.filter((r) => !r.url).length },
              { label: "Duplicates", val: result.summary.duplicateRecords },
              { label: "Missing Topic", val: result.summary.missingTopics },
              { label: "Missing Diff", val: result.summary.missingDifficulty },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-black/[0.08] bg-white p-4">
                <div className="text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-500">
                  {s.label}
                </div>
                <div className="mt-1.5 text-[24px] font-semibold tracking-[-0.03em] tabular-nums">
                  {s.val}
                </div>
              </div>
            ))}
          </div>

          {/* Controls */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-2xl border border-black/[0.08] bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all" as const, label: `All (${records.length})` },
                { key: "missing_links" as const, label: `Missing Links (${records.filter((r) => !r.url).length})` },
                { key: "duplicates" as const, label: `Duplicates (${records.filter((r) => r.isDuplicate).length})` },
                { key: "invalid" as const, label: `Invalid (${records.filter((r) => !r.isValid).length})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setFilterMode(tab.key)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer",
                    filterMode === tab.key
                      ? "bg-black text-white"
                      : "border border-neutral-200 text-neutral-600 hover:border-black hover:text-black"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-[12.5px] text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ignoreLegacyStatus}
                  onChange={(e) => setIgnoreLegacyStatus(e.target.checked)}
                  className="rounded border-neutral-300"
                />
                <span>Isolate legacy Excel status from users</span>
              </label>
              <button
                onClick={handleCommit}
                disabled={committing}
                className="inline-flex items-center gap-1.5 rounded-full bg-black px-5 py-2 text-[12.5px] font-medium text-white hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {committing ? "Committing..." : `Commit ${records.filter((r) => r.selected).length} Records`}
              </button>
            </div>
          </div>

          {/* Review Table (shows first 60 rows per filter for snappy editing) */}
          <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead>
                  <tr className="border-b border-black/[0.07] bg-neutral-50 text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-500">
                    <th className="py-3 pl-4 pr-2 w-10">Use</th>
                    <th className="py-3 px-2 w-12">#</th>
                    <th className="py-3 px-2">Problem Name</th>
                    <th className="py-3 px-2">Topic</th>
                    <th className="py-3 px-2 w-24">Diff</th>
                    <th className="py-3 px-2">External URL</th>
                    <th className="py-3 pl-2 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05]">
                  {filtered.slice(0, 60).map((rec) => (
                    <tr key={rec.id} className="hover:bg-neutral-50/70">
                      <td className="py-2.5 pl-4 pr-2">
                        <input
                          type="checkbox"
                          checked={rec.selected}
                          onChange={(e) =>
                            updateRecord(rec.id, { selected: e.target.checked })
                          }
                        />
                      </td>
                      <td className="py-2.5 px-2 font-mono text-neutral-400">
                        {rec.sr_no}
                      </td>
                      <td className="py-2.5 px-2 min-w-[200px]">
                        <input
                          value={rec.name}
                          onChange={(e) =>
                            updateRecord(rec.id, { name: e.target.value })
                          }
                          className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1 text-black hover:border-neutral-200 focus:border-black focus:bg-white focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 px-2 min-w-[140px]">
                        <input
                          value={rec.topic}
                          onChange={(e) =>
                            updateRecord(rec.id, { topic: e.target.value })
                          }
                          className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1 text-neutral-700 hover:border-neutral-200 focus:border-black focus:bg-white focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 px-2">
                        <select
                          value={rec.difficulty || ""}
                          onChange={(e) =>
                            updateRecord(rec.id, {
                              difficulty: (Number(e.target.value) || null) as DifficultyLevel | null,
                            })
                          }
                          className="rounded-lg border border-neutral-200 bg-white px-2 py-1 text-[12px]"
                        >
                          <option value="">—</option>
                          {[1, 2, 3, 4, 5].map((d) => (
                            <option key={d} value={d}>
                              ★{d}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-2 min-w-[220px]">
                        <input
                          value={rec.url || ""}
                          placeholder="Paste real problem URL..."
                          onChange={(e) =>
                            updateRecord(rec.id, { url: e.target.value.trim() || null })
                          }
                          className={cn(
                            "w-full rounded-lg border px-2 py-1 font-mono text-[11.5px] focus:border-black focus:outline-none",
                            !rec.url
                              ? "border-neutral-300 bg-neutral-50 placeholder:text-neutral-500"
                              : "border-transparent bg-transparent text-neutral-600 hover:border-neutral-200"
                          )}
                        />
                      </td>
                      <td className="py-2.5 pl-2 pr-4 whitespace-nowrap">
                        {rec.issues.length === 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium text-black">
                            <CheckCircle2 className="h-3 w-3" /> Valid
                          </span>
                        ) : rec.isDuplicate ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-neutral-800 px-2.5 py-0.5 text-[11px] font-medium text-white">
                            <Copy className="h-3 w-3" /> Duplicate
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-neutral-300 bg-white px-2.5 py-0.5 text-[11px] font-medium text-neutral-700">
                            <AlertTriangle className="h-3 w-3" /> Missing Link
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtered.length > 60 && (
              <div className="border-t border-neutral-100 bg-neutral-50 px-4 py-2.5 text-[12px] text-neutral-500">
                Showing first 60 of {filtered.length} matching records in preview. Filter by Missing Links or Duplicates to resolve flagged entries quickly.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
