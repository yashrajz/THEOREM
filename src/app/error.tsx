"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto max-w-[900px] space-y-4 px-5 py-12 text-black dark:text-white">
      <h1 className="text-[32px] font-semibold">Something went wrong</h1>
      <button type="button" onClick={reset} className="rounded-full bg-black dark:bg-white px-5 py-2 text-[13px] font-medium text-white dark:text-black disabled:opacity-50 cursor-pointer">Try again</button>
    </div>
  );
}
