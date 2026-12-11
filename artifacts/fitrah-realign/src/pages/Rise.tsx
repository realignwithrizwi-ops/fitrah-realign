import { useMemo, useState } from "react";
import { useLocation, useParams } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import {
  getRemainingShifts,
  selectShift,
  switchToNewShift,
} from "@/lib/journeyStore";
import {
  MissingJourney,
  PrimaryButton,
  StepFrame,
  useJourney,
} from "@/components/Journey";
import { cn } from "@/lib/utils";

export const HIGHLIGHT_JOURNEY_SESSION_KEY = "fitrah_highlight_journey_id";
export const JUST_PLANTED_SESSION_KEY = "fitrah_just_planted_info";

export default function Rise() {
  const { journeyId = "" } = useParams();
  const [, navigate] = useLocation();
  const { journey, option } = useJourney(journeyId);
  const [shift, setShift] = useState<string | null>(null);
  const [ideasOpen, setIdeasOpen] = useState(false);

  const isAnotherMode = useMemo(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("mode") === "another";
  }, []);

  if (!journey || !option) return <MissingJourney />;
  if (journey.plant_stage === 3) {
    navigate("/");
    return null;
  }

  const visibleShifts = isAnotherMode
    ? getRemainingShifts(journey)
    : option.shifts;

  return (
    <StepFrame step="Rise" option={option}>
      <h1 className="mt-2 font-display text-4xl sm:text-5xl font-light">
        Choose one small shift
      </h1>
      <p className="mt-3 text-muted-foreground">For a moment you already have.</p>

      <div className="mt-8 grid gap-3">
        {visibleShifts.map((s) => {
          const on = shift === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setShift(s.id)}
              data-testid={`button-shift-${s.id}`}
              className={cn(
                "rounded-2xl border p-5 text-left transition-all duration-300 cursor-pointer",
                on
                  ? "bg-secondary border-secondary-foreground/30 text-secondary-foreground shadow-sm"
                  : "theme-card theme-card-interactive border-card-border/80 text-card-foreground hover:-translate-y-0.5",
              )}
            >
              <span className="text-[11px] uppercase tracking-[0.18em] text-accent-foreground">
                {s.moment}
              </span>
              <p className="mt-1.5 leading-relaxed">{s.text}</p>
            </button>
          );
        })}
      </div>

      {option.care_note && (
        <div
          className="mt-6 rounded-2xl border-l-4 border-primary/60 theme-card p-5 text-sm leading-relaxed text-card-foreground"
          data-testid="text-care-note"
        >
          {option.care_note}
        </div>
      )}

      {/* Quiet text link for Practical Ideas (visually distinct from shift cards) */}
      <div className="mt-5">
        <button
          type="button"
          onClick={() => setIdeasOpen((o) => !o)}
          aria-expanded={ideasOpen}
          data-testid="button-toggle-ideas"
          className="text-sm text-muted-foreground underline underline-offset-4 decoration-current/45 hover:text-foreground transition cursor-pointer"
        >
          Need more ideas?
        </button>

        <AnimatePresence>
          {ideasOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="overflow-hidden"
            >
              <div
                className="mt-3 rounded-2xl bg-muted/45 px-4 py-4 sm:px-5 space-y-3"
                data-testid="panel-practical-ideas"
              >
                {option.practical_ideas.intro && (
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {option.practical_ideas.intro}
                  </p>
                )}
                <ul className="space-y-2.5">
                  {option.practical_ideas.items.map((it) => (
                    <li
                      key={it.title}
                      className="text-xs sm:text-sm leading-relaxed text-foreground/85"
                    >
                      <span className="inline-block rounded-full bg-foreground/[0.07] px-2.5 py-0.5 text-[11px] font-medium text-foreground/90 mr-2">
                        {it.title}
                      </span>
                      <span>{it.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-10">
        <PrimaryButton
          testId="button-choose-shift"
          disabled={!shift}
          onClick={() => {
            if (isAnotherMode) {
              switchToNewShift(journeyId, shift!);
              navigate(`/journey/${journeyId}/planted?mode=new-shift`);
            } else {
              selectShift(journeyId, shift!);
              navigate(`/journey/${journeyId}/planted`);
            }
          }}
        >
          This one is mine
        </PrimaryButton>
      </div>
    </StepFrame>
  );
}
