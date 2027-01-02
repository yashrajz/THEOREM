"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { createClient } from "@/lib/supabase/client";

type List = { id: string; name: string; custom_list_problems: { problem_id: string }[] };

export default function ListsPage() {
  const { user } = useAuth();
  const [lists, setLists] = useState<List[]>([]);
  const [loading, setLoading] = useState(true);
  const [solved, setSolved] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    const sb = createClient();
    if (!sb || !user) return;
    const [l, p] = await Promise.all([
      sb.from("custom_lists").select("id, name, custom_list_problems(problem_id)").eq("user_id", user.id).order("created_at"),
      sb.from("user_progress").select("problem_id").eq("user_id", user.id).eq("is_solved", true),
    ]);
    setLoading(false);
    if (l.error) return void toast.error("Could not load your lists. Reload to try again.");
    setLists(l.data);
    setSolved(new Set(p.data?.map((r) => r.problem_id)));
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const rename = async (list: List, name: string) => {
    if (!name.trim() || name.trim() === list.name) return;
    const { error } = await createClient()!.from("custom_lists").update({ name: name.trim() }).eq("id", list.id);
    if (error) toast.error(error.message);
    else toast.success("List renamed");
    load();
  };

  const remove = async (id: string) => {
    const { error } = await createClient()!.from("custom_lists").delete().eq("id", id);
    if (error) toast.error(error.message);
    load();
  };

  return (
    <div className="mx-auto max-w-[900px] space-y-4 px-5 py-12 text-black dark:text-white">
      <h1 className="text-[32px] font-semibold">My lists</h1>
      {loading && <p>Loading…</p>}
      {!loading && !lists.length && <p className="text-neutral-500">No lists yet. Add a problem to one from the <Link href="/dsa" className="underline">DSA sheet</Link>.</p>}
      {lists.map((l) => (
        <div key={l.id} className="rounded-2xl border border-black/[0.08] dark:border-white/10 p-5 space-y-2">
          <input aria-label="List name" defaultValue={l.name} maxLength={80} onBlur={(e) => rename(l, e.target.value)} className="w-full rounded-xl border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0e0e0e] px-4 py-2.5 text-[14px] text-black dark:text-white" />
          <p className="text-[13px]">{l.custom_list_problems.filter((x) => solved.has(x.problem_id)).length} of {l.custom_list_problems.length} solved</p>
          <Link href={`/lists/${l.id}`} className="mr-4 underline">Open</Link>
          <details className="inline-block">
            <summary className="cursor-pointer text-[13px]">Delete</summary>
            <button type="button" className="underline" onClick={() => remove(l.id)}>Confirm delete</button>
          </details>
        </div>
      ))}
    </div>
  );
}
