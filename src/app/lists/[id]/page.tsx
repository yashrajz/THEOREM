import Link from "next/link";
import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSafeExternalUrl } from "@/lib/utils";

export default async function ListPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await createServerSupabaseClient();
  // RLS returns only the signed-in user's own lists.
  const { data } = sb
    ? await sb.from("custom_lists").select("name, custom_list_problems(problems(id, title, external_url))").eq("id", id).maybeSingle()
    : { data: null };
  if (!data) notFound();

  async function remove(formData: FormData) {
    "use server";
    const server = await createServerSupabaseClient();
    await server?.from("custom_list_problems").delete().eq("list_id", id).eq("problem_id", String(formData.get("problem")));
    revalidatePath(`/lists/${id}`);
  }

  return (
    <div className="mx-auto max-w-[900px] space-y-4 px-5 py-12 text-black dark:text-white">
      <Link href="/lists" className="text-[13px] underline">← My lists</Link>
      <h1 className="text-[32px] font-semibold">{data.name}</h1>
      {data.custom_list_problems.map((row) => {
        const p = Array.isArray(row.problems) ? row.problems[0] : row.problems;
        if (!p) return null;
        return (
          <form key={p.id} action={remove} className="rounded-2xl border border-black/[0.08] dark:border-white/10 p-5 flex justify-between gap-4">
            <input type="hidden" name="problem" value={p.id} />
            {p.external_url && isSafeExternalUrl(p.external_url) ? (
              <a href={p.external_url} target="_blank" rel="noopener noreferrer" className="underline">{p.title}</a>
            ) : (
              <span>{p.title}</span>
            )}
            <button className="text-[13px] underline">Remove</button>
          </form>
        );
      })}
    </div>
  );
}
