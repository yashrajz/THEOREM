import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[900px] space-y-4 px-5 py-12 text-black dark:text-white">
      <h1 className="text-[32px] font-semibold">Page not found</h1>
      <Link href="/" className="underline">Back to home</Link>
    </div>
  );
}
