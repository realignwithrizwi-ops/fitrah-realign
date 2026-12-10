import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { saveReleaseStep } from "@/lib/journeyStore";
import { MissingJourney, PrimaryButton, StepFrame, textareaCls, useJourney } from "@/components/Journey";
import { cn } from "@/lib/utils";

export default function Release() {
  const { journeyId = "" } = useParams();
  const [, navigate] = useLocation();
  const { journey, option } = useJourney(journeyId);
  const [thought, setThought] = useState<string | null>(journey?.thought_id ?? null);
  const [answer, setAnswer] = useState(journey?.question_answer ?? "");

  if (!journey || !option) return <MissingJourney />;
  if (journey.plant_stage === 3) { navigate(`/plant/${journeyId}`); return null; }

  return (
    <StepFrame step="Release" option={option}>
      <h1 className="mt-2 font-display text-4xl sm:text-5xl font-light">Which thought feels closest to yours?</h1>
      <div className="mt-8 grid gap-3">
        {option.thoughts.map((t) => {
          const on = thought === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setThought(t.id)}
              data-testid={`button-thought-${t.id}`}
              className={cn(
                "rounded-2xl border p-5 text-left font-display text-lg leading-snug transition-all duration-300",
                on
                  ? "bg-accent border-accent-foreground/40 text-accent-foreground"
                  : "theme-card theme-card-interactive border-card-border/80 text-card-foreground hover:translate-x-1",
              )}
            >
              <span className="italic">"{t.text}"</span>
            </button>
          );
        })}
      </div>
      <AnimatePresence>
        {thought && (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15 }} className="mt-10">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">A gentle question</p>
            <p className="mt-2 font-display text-2xl leading-snug" data-testid="text-question">{option.question}</p>
            <textarea
              rows={4}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Take your time..."
              className={cn(textareaCls, "mt-4")}
              data-testid="input-question-answer"
            />
            <div className="mt-8">
              <PrimaryButton
                testId="button-continue-release"
                onClick={() => {
                  saveReleaseStep(journeyId, thought, answer);
                  navigate(`/journey/${journeyId}/realign`);
                }}
              >
                Plant this
              </PrimaryButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </StepFrame>
  );
}
