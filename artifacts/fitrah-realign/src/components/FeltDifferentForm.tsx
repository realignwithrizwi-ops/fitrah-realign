import { useRef, useState } from "react";
import { textareaCls } from "@/components/Journey";
import { cn } from "@/lib/utils";

export const FELT_DIFFERENT_CHIPS = [
  "I felt calmer",
  "I felt more present",
  "Less guilty",
  "A little lighter",
  "More grateful",
  "Not much yet, and that's okay",
] as const;

export interface BloomOriginPoint {
  x: number;
  y: number;
}

interface FeltDifferentFormProps {
  initialChips?: string[];
  initialAnswer?: string;
  onSubmit: (
    chips: string[],
    answer: string,
    origin: BloomOriginPoint,
  ) => void;
}

/**
 * Required "What felt different?" reflection shown after tapping "I tried it".
 * Must pick at least one chip or type at least 3 characters; no skip option.
 */
export function FeltDifferentForm({
  initialChips = [],
  initialAnswer = "",
  onSubmit,
}: FeltDifferentFormProps) {
  const [chips, setChips] = useState<string[]>(initialChips);
  const [answer, setAnswer] = useState(initialAnswer);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const toggleChip = (label: string) => {
    setChips((prev) =>
      prev.includes(label)
        ? prev.filter((item) => item !== label)
        : [...prev, label],
    );
  };

  const canSubmit = chips.length > 0 || answer.trim().length >= 3;

  const handleSubmit = () => {
    if (!canSubmit) return;
    const rect = buttonRef.current?.getBoundingClientRect();
    const origin: BloomOriginPoint = rect
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      : {
          x: typeof window !== "undefined" ? window.innerWidth / 2 : 200,
          y: typeof window !== "undefined" ? window.innerHeight / 2 : 300,
        };
    onSubmit(chips, answer, origin);
  };

  return (
    <div className="space-y-4" data-testid="form-felt-different">
      <p className="font-display text-xl sm:text-2xl leading-snug text-foreground">
        What felt different?
      </p>

      <div className="flex flex-wrap gap-2">
        {FELT_DIFFERENT_CHIPS.map((label) => {
          const active = chips.includes(label);
          return (
            <button
              key={label}
              type="button"
              onClick={() => toggleChip(label)}
              aria-pressed={active}
              data-testid={`chip-felt-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              className={cn(
                "rounded-full border px-3.5 py-2 text-xs sm:text-sm transition cursor-pointer text-left",
                active
                  ? "bg-secondary border-secondary-foreground/35 text-secondary-foreground"
                  : "border-input theme-card theme-card-interactive text-card-foreground",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      <textarea
        rows={2}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="A word or a line is enough."
        className={cn(textareaCls, "text-sm sm:text-base")}
        data-testid="input-felt-different-required"
      />

      <div>
        <button
          ref={buttonRef}
          type="button"
          disabled={!canSubmit}
          onClick={handleSubmit}
          data-testid="button-see-flower-bloom"
          className="rounded-full bg-primary text-primary-foreground px-7 py-3 text-sm sm:text-base font-medium theme-primary-btn transition enabled:hover:-translate-y-0.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          See my flower bloom
        </button>
      </div>
    </div>
  );
}
