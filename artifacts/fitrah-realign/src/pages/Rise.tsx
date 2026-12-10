import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { selectShift } from "@/lib/journeyStore";
import { MissingJourney, PrimaryButton, StepFrame, useJourney } from "@/components/Journey";
import { cn } from "@/lib/utils";

export default function Rise() {
  const { journeyId = "" } = useParams();
  const [, navigate] = useLocation();
  const { journey, option } = useJourney(journeyId);
  const [shift, setShift] = useState<string | null>(null);
  const [ideasOpen, setIdeasOpen] = useState(false);

  if (!journey || !option) return <MissingJourney />;
  if (journey.plant_stage === 3) { navigate(`/plant/${journeyId}`); return null; }

  return (
    <StepFrame step="Rise" option={option}>
      <h1 className="mt-2 font-display text-4xl sm:text-5xl font-light">Choose one small shift</h1>
      <p className="mt-3 text-muted-foreground">For a moment you already have.</p>
      <div className="mt-8 grid gap-3">
        {option.shifts.map((s) => {
          const on = shift === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setShift(s.id)}
              data-testid={`button-shift-${s.id}`}
              className={cn(
                "rounded-2xl border p-5 text-left transition-all duration-300",
                on
                  ? "bg-secondary border-secondary-foreground/30 text-secondary-foreground shadow-sm"
                  : "theme-card theme-card-interactive border-card-border/80 text-card-foreground hover:-translate-y-0.5",
              )}
            >
              <span className="text-[11px] uppercase tracking-[0.18em] text-accent-foreground">{s.moment}</span>
              <p className="mt-1.5 leading-relaxed">{s.text}</p>
            </button>
          );
        })}
      </div>

      {option.care_note && (
        <div className="mt-6 rounded-2xl border-l-4 border-primary/60 theme-card p-5 text-sm leading-relaxed text-card-foreground" data-testid="text-care-note">
          {option.care_note}
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-card-border/80 theme-card text-card-foreground">
        <button onClick={() => setIdeasOpen((o) => !o)} className="w-full flex items-center justify-between p-5 font-medium" data-testid="button-toggle-ideas">
          Practical ideas
          <ChevronDown className={cn("h-4 w-4 transition-transform duration-300", ideasOpen && "rotate-180")} />
        </button>
        <AnimatePresence>
          {ideasOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="px-5 pb-5 space-y-4">
                {option.practical_ideas.intro && <p className="text-muted-foreground">{option.practical_ideas.intro}</p>}
                {option.practical_ideas.items.map((it) => (
                  <div key={it.title}>
                    <p className="font-display text-lg">{it.title}</p>
                    <p className="text-sm leading-relaxed text-foreground/80">{it.text}</p>
                  </div>
                ))}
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
            selectShift(journeyId, shift!);
            navigate(`/plant/${journeyId}`);
          }}
        >
          This one is mine
        </PrimaryButton>
      </div>
    </StepFrame>
  );
}
