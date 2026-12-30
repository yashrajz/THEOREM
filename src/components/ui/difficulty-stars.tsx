import { DIFFICULTY_META } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface DifficultyStarsProps {
  level: number | null | undefined;
  showLabel?: boolean;
  className?: string;
}

export function DifficultyStars({
  level,
  showLabel = false,
  className,
}: DifficultyStarsProps) {
  if (!level || level < 1 || level > 5) {
    return (
      <span className="inline-flex items-center rounded-full border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
        Unrated
      </span>
    );
  }
  const meta = DIFFICULTY_META[level];
  return (
    <span
      title={`${meta.label} — ${meta.meaning}`}
      className={cn("inline-flex items-center gap-1.5 whitespace-nowrap", className)}
    >
      <span
        className="text-[12px] tracking-[0.06em] text-black dark:text-white font-medium tabular-nums"
        aria-label={`Difficulty ${level} out of 5: ${meta.label}`}
      >
        {"★".repeat(level)}
        <span className="text-neutral-300 dark:text-neutral-700">{"★".repeat(5 - level)}</span>
      </span>
      {showLabel && (
        <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
          {meta.label}
        </span>
      )}
    </span>
  );
}
