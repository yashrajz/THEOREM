export default function Loading() {
  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-16 space-y-8 animate-pulse">
      <div className="space-y-3">
        <div className="h-3 w-36 rounded-full bg-neutral-200 dark:bg-white/10" />
        <div className="h-11 w-72 sm:w-96 rounded-xl bg-neutral-200 dark:bg-white/10" />
        <div className="h-4 w-full max-w-xl rounded-full bg-neutral-100 dark:bg-white/10" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl border border-neutral-100 bg-neutral-50 dark:border-white/10 dark:bg-white/5" />
        ))}
      </div>
      <div className="h-[360px] rounded-2xl border border-neutral-100 bg-neutral-50 dark:border-white/10 dark:bg-white/5" />
    </div>
  );
}
