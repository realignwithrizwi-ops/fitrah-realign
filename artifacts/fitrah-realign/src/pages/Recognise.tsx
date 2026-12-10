import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { saveRecogniseStep } from "@/lib/journeyStore";
import { SAFETY_CONFIG, isHeavyMessageTrigger } from "@/data/safetyConfig";
import { MissingJourney, PrimaryButton, StepFrame, textareaCls, useJourney } from "@/components/Journey";
import { cn } from "@/lib/utils";

export default function Recognise() {
  const { journeyId = "" } = useParams();
  const [, navigate] = useLocation();
  const { journey, option } = useJourney(journeyId);
  const [feeling, setFeeling] = useState<string | null>(journey?.feeling_id ?? null);
  const [note, setNote] = useState(journey?.feeling_note ?? "");
  const [heavyShownFor, setHeavyShownFor] = useState<string | null>(null);
  const [heavyUsed, setHeavyUsed] = useState(false);

  if (!journey || !option) return <MissingJourney />;
  if (journey.plant_stage === 3) { navigate(`/plant/${journeyId}`); return null; }

  const pick = (id: string, label: string) => {
    setFeeling(id);
    if (isHeavyMessageTrigger(label) && !heavyUsed) {
      setHeavyShownFor(id);
      setHeavyUsed(true);
    }
  };

  return (
    <StepFrame step="Recognise" option={option}>
      <h1 className="mt-2 font-display text-4xl sm:text-5xl font-light">How does it feel?</h1>
      <div className="mt-8 flex flex-wrap gap-2.5">
        {option.feelings.map((f) => {
          const on = feeling === f.id;
          return (
            <button
              key={f.id}
              onClick={() => pick(f.id, f.label)}
              data-testid={`button-feeling-${f.id}`}
              className={cn(
                "rounded-full border px-4 py-2.5 text-sm text-left transition-all duration-300",
                on
                  ? "bg-accent border-accent-foreground/40 text-accent-foreground scale-[1.03] shadow-sm"
                  : "theme-card theme-card-interactive border-card-border/80 text-card-foreground hover:-translate-y-0.5",
              )}
            >
              {f.label}
            </button>
          );
        })}
      </div>
      <AnimatePresence>
        {heavyShownFor && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-6 rounded-2xl border theme-support-card p-5 leading-relaxed" data-testid="card-heavy-message">
              {SAFETY_CONFIG.heavyMessage}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <label className="mt-8 block text-sm text-muted-foreground" htmlFor="note">If you'd like, add a line in your own words.</label>
      <input
        id="note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={200}
        placeholder="Optional"
        className={cn(textareaCls, "mt-2")}
        data-testid="input-feeling-note"
      />
      <div className="mt-10">
        <PrimaryButton
          testId="button-continue-recognise"
          disabled={!feeling}
          onClick={() => {
            saveRecogniseStep(journeyId, feeling!, note);
            navigate(`/journey/${journeyId}/release`);
          }}
        >
          Continue
        </PrimaryButton>
      </div>
    </StepFrame>
  );
}
