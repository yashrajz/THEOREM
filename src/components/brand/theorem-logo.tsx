import { cn } from "@/lib/utils";

interface TheoremLogoProps {
  className?: string;
  inverted?: boolean;
  showWordmark?: boolean;
}

export function TheoremLogo({
  className,
  inverted = false,
  showWordmark = true,
}: TheoremLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(inverted ? "text-white" : "text-black")}
        aria-hidden="true"
      >
        <path d="M3 5H17V9H11.5L7.5 19H3.2L7.2 9H3V5Z" fill="currentColor" />
        <path d="M19 5H22V19H18V10.5L14.5 19H10.5L16.2 5H19Z" fill="currentColor" fillOpacity="0.9" />
      </svg>
      {showWordmark && (
        <span
          className={cn(
            "text-[15px] font-semibold tracking-[-0.03em] leading-none",
            inverted ? "text-white" : "text-black"
          )}
        >
          THEOREM
        </span>
      )}
    </span>
  );
}
