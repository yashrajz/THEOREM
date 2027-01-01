"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/utils";

type Field = {
  name: string;
  label: string;
  type?: "textarea" | "number" | "checkbox" | "select" | "url" | "lines";
  from?: readonly [string, string];
  required?: boolean;
  min?: number;
  max?: number;
};
export type Section = {
  title: string;
  table: string;
  label: string;
  order: string;
  slug?: boolean;
  fixed?: Record<string, string>;
  fields: readonly Field[];
};
type Row = Record<string, unknown>;

const input = "mt-1 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-[14px] text-black dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white";
const primary = "cursor-pointer rounded-full bg-black px-5 py-2 text-[13px] font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black";
const PAGE = 20;

export function Crud({ title, table, label, order, slug, fixed, fields }: Section) {
  const [rows, setRows] = useState<Row[]>([]);
  const [options, setOptions] = useState<Record<string, [string, string][]>>({});
  const [editing, setEditing] = useState<Row | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const sb = createClient();
    if (!sb) return setLoading(false);
    let query = sb.from(table).select("*", { count: "exact" }).order(order).range(page * PAGE, page * PAGE + PAGE - 1);
    if (search) query = query.ilike(label, `%${search}%`);
    const { data, count, error } = await query;
    setLoading(false);
    if (error) return void toast.error(error.message);
    setRows(data);
    setTotal(count ?? 0);
  }, [table, order, label, search, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const sb = createClient();
    if (!sb) return;
    fields.forEach(async (f) => {
      if (!f.from) return;
      const [from, column] = f.from;
      const { data, error } = await sb.from(from).select(`id, ${column}`).order(column);
      if (error) return void toast.error(error.message);
      const list = (data as unknown as Row[]).map((r) => [String(r.id), String(r[column])] as [string, string]);
      setOptions((prev) => ({ ...prev, [f.name]: list }));
    });
  }, [fields]);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const sb = createClient();
    if (!sb || !editing) return;
    const form = new FormData(e.currentTarget);
    const values: Row = { ...fixed };
    for (const f of fields) {
      const raw = String(form.get(f.name) ?? "").trim();
      if (f.required && !raw) return void toast.error(`${f.label} is required`);
      if (f.type === "url" && raw && !/^https?:\/\//i.test(raw)) return void toast.error("Links must start with http:// or https://");
      values[f.name] =
        f.type === "checkbox" ? form.has(f.name)
        : f.type === "number" ? (raw ? Number(raw) : null)
        : f.type === "lines" ? raw.split("\n").map((s) => s.trim()).filter(Boolean)
        : raw || null;
    }
    if (table === "problems") values.has_missing_link = !values.external_url;
    // The slug is set once, so links and saved progress survive later renames.
    if (slug && !editing.id) values.slug = slugify(String(values.title)) + (values.sr_no ? `-${values.sr_no}` : "");
    setBusy(true);
    const { error } = editing.id ? await sb.from(table).update(values).eq("id", editing.id) : await sb.from(table).insert(values);
    setBusy(false);
    if (error) return void toast.error(error.code === "23505" ? "An entry with this name already exists." : error.message);
    toast.success("Saved");
    setEditing(null);
    load();
  };

  const remove = async (row: Row) => {
    if (!window.confirm(`Delete "${row[label]}"? Related user data may be deleted too. This cannot be undone.`)) return;
    const { error } = await createClient()!.from(table).delete().eq("id", row.id);
    if (error) return void toast.error(error.message);
    toast.success("Deleted");
    load();
  };

  return (
    <div className="space-y-4 text-black dark:text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[30px] font-semibold">{title}</h1>
        <button type="button" className={primary} onClick={() => setEditing({ is_published: true })}>+ Add new</button>
      </div>

      {editing && (
        <form key={String(editing.id ?? "new")} onSubmit={save} className="space-y-3 rounded-2xl border border-black/20 p-5 dark:border-white/20">
          <h2 className="font-semibold">{editing.id ? "Edit" : "Add new"}</h2>
          {fields.map((f) => {
            const value = editing[f.name];
            const props = { name: f.name, required: f.required, className: input };
            return (
              <label key={f.name} className="block text-[13px] font-medium">
                {f.label}
                {f.type === "checkbox" ? (
                  <input type="checkbox" name={f.name} defaultChecked={Boolean(value)} className="ml-2" />
                ) : f.type === "textarea" || f.type === "lines" ? (
                  <textarea {...props} rows={4} defaultValue={Array.isArray(value) ? value.join("\n") : String(value ?? "")} />
                ) : f.type === "select" ? (
                  // Remount once options arrive so the saved value is selected.
                  <select {...props} key={options[f.name]?.length ?? 0} defaultValue={String(value ?? "")}>
                    <option value="">Choose…</option>
                    {options[f.name]?.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
                  </select>
                ) : (
                  <input {...props} type={f.type ?? "text"} min={f.min} max={f.max} defaultValue={String(value ?? "")} />
                )}
              </label>
            );
          })}
          <button disabled={busy} className={primary}>{busy ? "Saving…" : "Save"}</button>
          <button type="button" className="ml-3 text-[13px] underline" onClick={() => setEditing(null)}>Cancel</button>
        </form>
      )}

      <input type="search" aria-label="Search" placeholder="Search…" className={input} value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />

      <ul className="divide-y divide-black/10 rounded-2xl border border-black/10 dark:divide-white/10 dark:border-white/10">
        {rows.map((row) => (
          <li key={String(row.id)} className="flex items-center gap-3 px-4 py-3 text-[14px]">
            <span className="min-w-0 flex-1 truncate">{String(row[label])}</span>
            {row.is_published === false && <span className="text-[11px] text-neutral-500">Draft</span>}
            {row.has_missing_link === true && <span className="text-[11px] text-neutral-500">No link</span>}
            <button type="button" className="underline" onClick={() => { setEditing(row); window.scrollTo(0, 0); }}>Edit</button>
            <button type="button" className="text-red-600 underline" onClick={() => remove(row)}>Delete</button>
          </li>
        ))}
        {!rows.length && <li className="px-4 py-6 text-center text-neutral-500">{loading ? "Loading…" : "Nothing here yet."}</li>}
      </ul>

      <div className="flex items-center justify-between text-[13px]">
        <span>{total} total</span>
        <span className="flex gap-3">
          <button type="button" className="underline disabled:opacity-40" disabled={!page} onClick={() => setPage(page - 1)}>Previous</button>
          <button type="button" className="underline disabled:opacity-40" disabled={(page + 1) * PAGE >= total} onClick={() => setPage(page + 1)}>Next</button>
        </span>
      </div>
    </div>
  );
}
