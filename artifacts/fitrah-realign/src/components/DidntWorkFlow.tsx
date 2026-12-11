import { useState } from "react";
import { X } from "lucide-react";
import {
  getRemainingShifts,
  setCustomShift,
  type JourneyRecord,
} from "@/lib/journeyStore";
import { textareaCls } from "@/components/Journey";
import { cn } from "@/lib/utils";

const CUSTOM_MOMENTS = [
  "At suhoor",
  "Before iftar",
  "After iftar",
  "Before salah",
  "Before sleep",
  "Anytime",
] as const;

interface DidntWorkFlowProps {
  journey: JourneyRecord;
  onShowAnotherShift: () => void;
  onCustomShiftPlanted: () => void;
  onClose?: () => void;
}

/**
 * Gentle flow when she taps "It didn't work for me":
 * - If shifts remain: "That's okay. Not every step fits every day. Want to try a different one?"
 *   with one main button "Show me another shift".
 * - ONLY if no shifts are left: "You've been through all the shifts, and that's okay.
 *   Maybe the best shift is one you make yourself" with one main button "Make my own"
 *   (closable with small close icon or tap outside), opening the custom shift form.
 */
export function DidntWorkFlow({
  journey,
  onShowAnotherShift,
  onCustomShiftPlanted,
  onClose,
}: DidntWorkFlowProps) {
  const remaining = getRemainingShifts(journey);
  const hasRemaining = remaining.length > 0;
  const [makingOwn, setMakingOwn] = useState(false);
  const [customText, setCustomText] = useState("");
  const [selectedMoment, setSelectedMoment] = useState<string | null>(null);

  if (hasRemaining) {
    return (
      <div className="space-y-4" data-testid="didnt-work-has-more">
        <p className="font-display text-xl leading-snug text-foreground">
          That's okay. Not every step fits every day. Want to try a different
          one?
        </p>
        <div>
          <button
            type="button"
            onClick={onShowAnotherShift}
            data-testid="button-show-another-shift"
            className="rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-sm sm:text-base font-medium theme-primary-btn transition hover:-translate-y-0.5 cursor-pointer"
          >
            Show me another shift
          </button>
        </div>
      </div>
    );
  }

  if (!makingOwn) {
    return (
      <div className="space-y-4" data-testid="didnt-work-make-own-prompt">
        <div className="flex items-start justify-between gap-3">
          <p className="font-display text-xl leading-snug text-foreground">
            You've been through all the shifts, and that's okay. Maybe the best
            shift is one you make yourself
          </p>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              data-testid="button-close-make-own"
              className="shrink-0 rounded-full p-1.5 text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div>
          <button
            type="button"
            onClick={() => setMakingOwn(true)}
            data-testid="button-make-my-own"
            className="rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-sm sm:text-base font-medium theme-primary-btn transition hover:-translate-y-0.5 cursor-pointer"
          >
            Make my own
          </button>
        </div>
      </div>
    );
  }

  const canPlant = customText.trim().length >= 3;

  return (
    <div className="space-y-4" data-testid="didnt-work-custom-form">
      <div className="flex items-start justify-between gap-3">
        <p className="font-display text-xl leading-snug text-foreground">
          What small step could you take?
        </p>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            data-testid="button-close-custom-form"
            className="shrink-0 rounded-full p-1.5 text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <textarea
        rows={2}
        value={customText}
        onChange={(e) => setCustomText(e.target.value)}
        placeholder="A tiny step for a moment you already have"
        className={cn(textareaCls, "text-sm sm:text-base")}
        data-testid="input-custom-shift"
      />

      <div className="flex flex-wrap gap-2">
        {CUSTOM_MOMENTS.map((moment) => {
          const active = selectedMoment === moment;
          return (
            <button
              key={moment}
              type="button"
              onClick={() =>
                setSelectedMoment((prev) => (prev === moment ? null : moment))
              }
              aria-pressed={active}
              data-testid={`chip-moment-${moment.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs sm:text-sm transition cursor-pointer",
                active
                  ? "bg-secondary border-secondary-foreground/35 text-secondary-foreground"
                  : "border-input theme-card theme-card-interactive text-card-foreground",
              )}
            >
              {moment}
            </button>
          );
        })}
      </div>

      <div>
        <button
          type="button"
          disabled={!canPlant}
          onClick={() => {
            if (!canPlant) return;
            setCustomShift(journey.journey_id, customText, selectedMoment);
            onCustomShiftPlanted();
          }}
          data-testid="button-plant-my-shift"
          className="rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-sm sm:text-base font-medium theme-primary-btn transition enabled:hover:-translate-y-0.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          Plant my shift
        </button>
      </div>
    </div>
  );
}
