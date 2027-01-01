"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { createClient } from "@/lib/supabase/client";

export function RoadmapProgress({ slug }: { slug: string }) {
  const { user } = useAuth();
  const [steps, setSteps] = useState<{ id: string; title: string }[]>([]);
  const [done, setDone] = useState<Set<string>>(new Set());

  useEffect(() => {
    setSteps([]);
    setDone(new Set());
    const sb = createClient();
    if (!sb || !user) return;
    let cancelled = false;
    (async () => {
      const { data: rows, error } = await sb
        .from("roadmap_steps")
        .select("id, title, roadmaps!inner(slug)")
        .eq("roadmaps.slug", slug)
        .order("step_order");
      if (error || !rows?.length) return;
      const { data: progress, error: progressError } = await sb
        .from("roadmap_progress")
        .select("step_id")
        .eq("user_id", user.id)
        .eq("is_completed", true)
        .in("step_id", rows.map((r) => r.id));
      if (cancelled || progressError) return;
      setSteps(rows);
      setDone(new Set(progress.map((p) => p.step_id)));
    })();
    return () => {
      cancelled = true;
    };
  }, [slug, user]);

  if (!steps.length) return null;

  const toggle = async (id: string, checked: boolean) => {
    const sb = createClient();
    if (!sb || !user) return;
    const apply = (value: boolean) =>
      setDone((prev) => {
        const next = new Set(prev);
        if (value) next.add(id);
        else next.delete(id);
        return next;
      });
    apply(checked);
    const { error } = await sb.from("roadmap_progress").upsert(
      { user_id: user.id, step_id: id, is_completed: checked, updated_at: new Date().toISOString() },
      { onConflict: "user_id,step_id" }
    );
    if (error) {
      apply(!checked);
      toast.error(`Failed to save: ${error.message}`);
    }
  };

  const percent = Math.round((done.size / steps.length) * 100);
  return (
    <div className="mt-6 space-y-2 text-[13px] text-black dark:text-white">
      <div className="flex items-center gap-3">
        <progress aria-label="Roadmap progress" className="h-2 flex-1 accent-black dark:accent-white" value={done.size} max={steps.length} />
        <span className="tabular-nums">{percent}%</span>
      </div>
      {steps.map((s) => (
        <label key={s.id} className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={done.has(s.id)} onChange={(e) => toggle(s.id, e.target.checked)} />
          {s.title}
        </label>
      ))}
    </div>
  );
}
