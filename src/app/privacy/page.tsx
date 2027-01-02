export const metadata = { title: "Privacy" };

export default function Page() {
  return (
    <article className="mx-auto max-w-[760px] space-y-4 px-5 py-12">
      <h1 className="text-2xl font-semibold">Privacy</h1>
      <p>We store your email, name, optional college and bio, solved problems, notes, lists and goals. Interview experiences you submit are public once approved, without your account ID.</p>
      <p>Data is held in Supabase. Your browser keeps a sign-in cookie and your theme choice. We do not sell your data or run ads.</p>
      <p>You can download your data or delete your account from your profile. Deleting removes your notes and progress; approved experiences stay, unlinked from you.</p>
    </article>
  );
}
