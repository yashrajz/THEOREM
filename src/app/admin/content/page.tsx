"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CORE_SUBJECTS } from "@/lib/catalog-data";
import { createClient } from "@/lib/supabase/client";

const OPTIONS = CORE_SUBJECTS.flatMap((subject) => subject.topics.map((topic) => ({ subject, topic })));
const field = "w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-[14px] text-black dark:border-white/20 dark:bg-[#0e0e0e] dark:text-white";

export default function AdminContentPage() {
  const [options, setOptions] = useState(OPTIONS);
  useEffect(() => {
    createClient()
      ?.from("topics")
      .select("slug, title, subjects(slug)")
      .then(({ data }) => {
        const extra = (data ?? []).flatMap((t) => {
          const s = Array.isArray(t.subjects) ? t.subjects[0] : t.subjects;
          const subject = CORE_SUBJECTS.find((c) => c.slug === (s as { slug?: string } | null)?.slug);
          return subject && !subject.topics.some((x) => x.slug === t.slug)
            ? [{ subject, topic: { slug: t.slug, title: t.title, summary: "", readTime: "" } }]
            : [];
        });
        setOptions([...OPTIONS, ...extra]);
      });
  }, []);
  const [index, setIndex] = useState(0);
  const [content, setContent] = useState("");
  const [published, setPublished] = useState(false);
  const [busy, setBusy] = useState(true);
  const [dirty, setDirty] = useState(false);
  const { subject, topic } = options[index];
  const slug = `${subject.slug}-${topic.slug}`;

  useEffect(() => {
    let cancelled = false;
    setBusy(true);
    setContent("");
    setPublished(false);
    createClient()
      ?.from("tutorials")
      .select("content_markdown, is_published")
      .eq("slug", slug)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        // Stay locked on a failed load so a save cannot wipe the lesson.
        if (error) return void toast.error(error.message);
        setContent(data?.content_markdown ?? "");
        setPublished(data?.is_published ?? false);
        setBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const save = async () => {
    const sb = createClient();
    if (!sb) return;
    setBusy(true);
    try {
      const s = await sb.from("subjects").upsert({ slug: subject.slug, title: subject.title }, { onConflict: "slug" }).select("id").single();
      if (s.error) throw s.error;
      const t = await sb.from("topics").upsert({ subject_id: s.data.id, slug: topic.slug, title: topic.title }, { onConflict: "subject_id,slug" }).select("id").single();
      if (t.error) throw t.error;
      const { error } = await sb.from("tutorials").upsert(
        { subject_id: s.data.id, topic_id: t.data.id, slug, title: topic.title, content_markdown: content, is_published: published, updated_at: new Date().toISOString() },
        { onConflict: "slug" }
      );
      if (error) throw error;
      setDirty(false);
      toast.success("Lesson saved");
    } catch (err) {
      toast.error((err as { message?: string }).message ?? "Save failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-[900px] space-y-4 px-5 py-12">
      <h1 className="text-[32px] font-semibold text-black dark:text-white">Lesson editor</h1>
      <select aria-label="Topic" className={field} value={index} onChange={(e) => {
        if (dirty && !window.confirm("Discard unsaved changes?")) return;
        setDirty(false);
        setIndex(Number(e.target.value));
      }}>
        {options.map((o, i) => (
          <option key={`${o.subject.slug}-${o.topic.slug}`} value={i}>
            {o.subject.shortTitle}: {o.topic.title}
          </option>
        ))}
      </select>
      <textarea aria-label="Lesson in Markdown" className={`${field} min-h-[420px] font-mono`} value={content} disabled={busy} onChange={(e) => { setContent(e.target.value); setDirty(true); }} />
      <label className="flex items-center gap-2 text-[14px] text-black dark:text-white">
        <input type="checkbox" checked={published} onChange={(e) => { setPublished(e.target.checked); setDirty(true); }} /> Published
      </label>
      <button type="button" onClick={save} disabled={busy || !content.trim()} className="rounded-full bg-black px-6 py-2.5 text-[13px] font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black">
        Save lesson
      </button>
    </div>
  );
}
