import { useState, type ReactNode } from "react";
import { Link, useLocation, useParams } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import {
  createJourney,
  getResumeRoute,
  markShiftDidntWork,
  markShiftNotYet,
  markShiftTried,
  saveFeltDifferentAnswer,
} from "@/lib/journeyStore";
import {
  MissingJourney,
  PrimaryButton,
  textareaCls,
  useJourney,
} from "@/components/Journey";
import { PlantMiniScene } from "@/components/GardenScene";
import { cn } from "@/lib/utils";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="py-5 border-b border-border/65 last:border-0">
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </p>
      <div className="mt-2 leading-relaxed">{children}</div>
    </div>
  );
}

export default function PlantDetail() {
  const { journeyId = "" } = useParams();
  const [, navigate] = useLocation();
  const { journey, option, refresh } = useJourney(journeyId);
  const [felt, setFelt] = useState("");
  const [bloomKey, setBloomKey] = useState(0);
  const [justBloomed, setJustBloomed] = useState(false);

  if (!journey || !option) return <MissingJourney />;

  const feeling = option.feelings.find((f) => f.id === journey.feeling_id);
  const thought = option.thoughts.find((t) => t.id === journey.thought_id);
  const shift = option.shifts.find((s) => s.id === journey.current_shift_id);
  const unfinished =
    journey.plant_stage === 1 ||
    (journey.plant_stage === 2 &&
      !journey.current_shift_id &&
      journey.status !== "didnt_work");
  const grown = journey.plant_stage === 3 && journey.status === "tried";
  const exhausted =
    journey.status === "didnt_work" && journey.plant_stage !== 3;

  const reflection = (
    <div
      className="rounded-3xl border border-card-border/80 theme-card text-card-foreground px-6 sm:px-8 py-3"
      data-testid="card-reflection"
    >
      {feeling && (
        <Row label="How it felt">
          {feeling.label}
          {journey.feeling_note && (
            <span className="block text-foreground/75 italic mt-1.5">
              "{journey.feeling_note}"
            </span>
          )}
        </Row>
      )}
      {thought && (
        <Row label="The thought closest to mine">
          <span className="font-display italic">"{thought.text}"</span>
        </Row>
      )}
      {thought && (
        <Row label={option.question}>
          {journey.question_answer || (
            <span className="text-muted-foreground">Left unspoken</span>
          )}
        </Row>
      )}
      {journey.quran_reference && (
        <Row label="Quran">{journey.quran_reference}</Row>
      )}
      {journey.plant_stage >= 2 && (
        <Row label={thought?.realign_prompt ?? option.realign_prompt}>
          {journey.water_answer || (
            <span className="text-muted-foreground">Left unspoken</span>
          )}
        </Row>
      )}
      {grown && shift && (
        <Row label="The shift I tried">
          <span className="text-xs text-accent-foreground">{shift.moment}</span>
          <br />
          {shift.text}
        </Row>
      )}
      {journey.shift_history.length > 0 && (
        <Row label="Earlier shifts that didn't fit">
          {journey.shift_history.map((h) => {
            const s = option.shifts.find((x) => x.id === h.shift_id);
            return s ? (
              <p key={h.shift_id} className="text-foreground/70 text-sm mt-1.5">
                {s.moment}: {s.text}
              </p>
            ) : null;
          })}
        </Row>
      )}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      className="mx-auto max-w-2xl px-5 pt-8 pb-12"
    >
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        data-testid="link-back-garden"
      >
        <ArrowLeft className="h-4 w-4" /> Back to the garden
      </Link>

      <div className="mt-6">
        <PlantMiniScene
          journeyId={journey.journey_id}
          stage={journey.plant_stage}
          title={option.title}
          bloomKey={bloomKey}
          justBloomed={justBloomed}
        />
      </div>

      {unfinished && (
        <div className="mt-9 space-y-7">
          {reflection}
          <div className="text-center pt-1">
            <p className="font-display text-2xl">Whenever you're ready.</p>
            <div className="mt-5">
              <PrimaryButton
                testId="button-resume"
                onClick={() => navigate(getResumeRoute(journey))}
              >
                Continue
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}

      {!unfinished && !grown && !exhausted && shift && (
        <AnimatePresence mode="wait">
          <motion.div
            key={shift.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.6 }}
            className="mt-9"
          >
            <div
              className="rounded-3xl border border-card-border/75 bg-secondary/85 text-secondary-foreground p-7 sm:p-8 text-center shadow-[0_14px_34px_-22px_rgba(10,18,36,0.28)]"
              data-testid="card-current-shift"
            >
              <p className="text-[11px] uppercase tracking-[0.18em] text-secondary-foreground/80">
                {shift.moment}
              </p>
              <p className="mt-2.5 font-display text-xl leading-snug">
                {shift.text}
              </p>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <button
                onClick={() => {
                  markShiftTried(journeyId);
                  setJustBloomed(true);
                  setBloomKey((k) => k + 1);
                  refresh();
                }}
                className="rounded-full bg-primary text-primary-foreground py-3.5 text-sm font-medium theme-primary-btn transition hover:-translate-y-0.5"
                data-testid="button-tried"
              >
                I tried it
              </button>
              <button
                onClick={() => {
                  markShiftNotYet(journeyId);
                  navigate("/");
                }}
                className="rounded-full border border-input theme-card theme-card-interactive text-card-foreground py-3.5 text-sm transition"
                data-testid="button-not-yet"
              >
                Not yet
              </button>
              <button
                onClick={() => {
                  markShiftDidntWork(journeyId);
                  refresh();
                }}
                className="rounded-full border border-input theme-card theme-card-interactive text-card-foreground py-3.5 text-sm transition"
                data-testid="button-didnt-work"
              >
                It didn't work for me
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {exhausted && (
        <p
          className="mt-10 text-center font-display text-2xl leading-snug"
          data-testid="text-no-shifts"
        >
          These may not fit today. Whenever you're ready.
        </p>
      )}

      {grown && (
        <div className="mt-9 space-y-7">
          {reflection}
          <div className="rounded-3xl border border-card-border/80 theme-card text-card-foreground p-7">
            <p className="font-display text-xl">What felt different?</p>
            {journey.felt_different_answer ? (
              <p className="mt-2.5 leading-relaxed" data-testid="text-felt-different">
                {journey.felt_different_answer}
              </p>
            ) : (
              <>
                <textarea
                  rows={3}
                  value={felt}
                  onChange={(e) => setFelt(e.target.value)}
                  placeholder="Optional, only if you'd like"
                  className={cn(textareaCls, "mt-3")}
                  data-testid="input-felt-different"
                />
                <button
                  disabled={!felt.trim()}
                  onClick={() => {
                    saveFeltDifferentAnswer(journeyId, felt);
                    refresh();
                  }}
                  className="mt-3 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm disabled:opacity-40"
                  data-testid="button-save-felt-different"
                >
                  Save
                </button>
              </>
            )}
          </div>
          <div className="text-center pt-1">
            <button
              onClick={() => {
                const j = createJourney(option.option_id);
                navigate(`/journey/${j.journey_id}/recognise`);
              }}
              className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
              data-testid="button-new-reflection"
            >
              Start a new reflection
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
