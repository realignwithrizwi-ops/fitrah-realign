import { useState } from "react";
import { cn } from "@/lib/utils";

const NOT_YET_REASONS = [
  "Too tired",
  "No time",
  "I forgot",
  "I wasn't sure how",
] as const;

interface NotYetFlowProps {
  onComplete: (reasons: string[]) => void;
}

/**
 * Short gentle two-step flow when she taps "Not yet":
 * (a) "That's okay. What got in the way?" with optional multi-select chips + Skip link
 * (b) "A small step still counts. Want to try it once, even for a minute?" with one button "I'll do it today"
 */
export function NotYetFlow({ onComplete }: NotYetFlowProps) {
  const [step, setStep] = useState<"reasons" | "encourage">("reasons");
  const [selected, setSelected] = useState<string[]>([]);

  const toggleReason = (reason: string) => {
    setSelected((prev) =>
      prev.includes(reason)
        ? prev.filter((r) => r !== reason)
        : [...prev, reason],
    );
  };

  if (step === "reasons") {
    return (
      <div className="space-y-4" data-testid="not-yet-step-reasons">
        <p className="font-display text-xl leading-snug text-foreground">
          That's okay. What got in the way?
        </p>

        <div className="flex flex-wrap gap-2">
          {NOT_YET_REASONS.map((reason) => {
            const active = selected.includes(reason);
            return (
              <button
                key={reason}
                type="button"
                onClick={() => toggleReason(reason)}
                aria-pressed={active}
                data-testid={`chip-not-yet-${reason.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm transition cursor-pointer",
                  active
                    ? "bg-secondary border-secondary-foreground/35 text-secondary-foreground"
                    : "border-input theme-card theme-card-interactive text-card-foreground",
                )}
              >
                {reason}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 pt-1">
          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => setStep("encourage")}
              data-testid="button-not-yet-continue"
              className="rounded-full border border-input bg-secondary/80 text-secondary-foreground px-5 py-2 text-sm transition hover:opacity-90 cursor-pointer"
            >
              Continue
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setSelected([]);
              setStep("encourage");
            }}
            data-testid="button-not-yet-skip"
            className="text-sm text-muted-foreground underline underline-offset-4 decoration-current/45 hover:text-foreground transition cursor-pointer"
          >
            Skip
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="not-yet-step-encourage">
      <p className="font-display text-xl leading-snug text-foreground">
        A small step still counts. Want to try it once, even for a minute?
      </p>
      <div>
        <button
          type="button"
          onClick={() => onComplete(selected)}
          data-testid="button-do-it-today"
          className="rounded-full border border-input bg-secondary/85 text-secondary-foreground px-6 py-2.5 text-sm font-medium transition hover:opacity-90 cursor-pointer"
        >
          I'll do it today
        </button>
      </div>
    </div>
  );
}
