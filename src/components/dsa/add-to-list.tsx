"use client";

import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

export function AddToList({ userId, problemId, name, onClose }: { userId: string; problemId: string; name: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [lists, setLists] = useState<{ id: string; name: string }[]>([]);
  const [title, setTitle] = useState("");

  useEffect(() => {
    ref.current?.showModal();
    createClient()?.from("custom_lists").select("id, name").eq("user_id", userId).order("created_at")
      .then(({ data, error }) => (error ? toast.error(error.message) : setLists(data)));
  }, [userId]);

  const add = async (listId: string) => {
    const { error } = await createClient()!.from("custom_list_problems").insert({ list_id: listId, problem_id: problemId });
    if (error && error.code !== "23505") return void toast.error(error.message);
    toast.success(error ? "Already in that list" : "Added to list");
    onClose();
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const { data, error } = await createClient()!.from("custom_lists").insert({ user_id: userId, name: title.trim() }).select("id").single();
    if (error) return void toast.error(error.message);
    await add(data.id);
  };

  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[min(92vw,380px)] space-y-3 rounded-2xl bg-white p-5 text-black backdrop:bg-black/50 dark:bg-[#111] dark:text-white">
      <h2 className="font-semibold">Add “{name}” to a list</h2>
      {lists.map((l) => (
        <button key={l.id} type="button" onClick={() => add(l.id)} className="block w-full rounded-lg border border-neutral-300 px-3 py-2 text-left text-[13px] dark:border-white/15">{l.name}</button>
      ))}
      <form onSubmit={create} className="flex gap-2">
        <input aria-label="New list name" placeholder="New list" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#0e0e0e] px-4 py-2.5 text-[14px] text-black dark:text-white" />
        <button className="rounded-full bg-black dark:bg-white px-5 py-2 text-[13px] font-medium text-white dark:text-black disabled:opacity-50 cursor-pointer">Add</button>
      </form>
      <button type="button" onClick={onClose} className="text-[13px] underline">Close</button>
    </dialog>
  );
}
