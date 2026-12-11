import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pause, Play, X } from "lucide-react";
import {
  useGetRealignVerse,
  getGetRealignVerseQueryKey,
} from "@workspace/api-client-react";
import {
  getResumeRoute,
  markShiftDidntWork,
  markShiftNotYet,
  saveFeltDifferentAnswer,
  type JourneyRecord,
} from "@/lib/journeyStore";
import { getOptionById } from "@/data/content";
import { PrimaryButton, textareaCls } from "@/components/Journey";
import { NotYetFlow } from "@/components/NotYetFlow";
import {
  FeltDifferentForm,
  type BloomOriginPoint,
} from "@/components/FeltDifferentForm";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface PlantSheetProps {
  journey: JourneyRecord | null;
  onClose: () => void;
  onUpdated: () => void;
  onStartBloom: (
    journeyId: string,
    chips: string[],
    answer: string,
    origin: BloomOriginPoint,
  ) => void;
}

/**
 * Reflection card opened over the Heart Garden when tapping any plant.
 * Bottom sheet on mobile (<640px), centred card on desktop (>=640px).
 * Follows the active time-of-day theme.
 */
export function PlantSheet({
  journey,
  onClose,
  onUpdated,
  onStartBloom,
}: PlantSheetProps) {
  const [, navigate] = useLocation();
  const prefersReduced = Boolean(useReducedMotion());
  const option = journey ? getOptionById(journey.option_id) : undefined;

  const thought = useMemo(() => {
    if (!journey || !option) return undefined;
    return (
      option.thoughts.find((t) => t.id === journey.thought_id) ??
      option.thoughts.find((t) => t.verse === journey.quran_reference)
    );
  }, [journey, option]);

  const verseReference = thought?.verse ?? journey?.quran_reference ?? "";
  const queryParams = useMemo(
    () => ({ reference: verseReference }),
    [verseReference],
  );

  const { data: verseData, isLoading: verseLoading } = useGetRealignVerse(
    queryParams,
    {
      request: { cache: "no-store" },
      query: {
        enabled: Boolean(journey && verseReference),
        retry: 2,
        queryKey: getGetRealignVerseQueryKey(queryParams),
      },
    },
  );

  const [felt, setFelt] = useState(journey?.felt_different_answer ?? "");
  const [feltSaved, setFeltSaved] = useState(false);
  const [notYetFlowOpen, setNotYetFlowOpen] = useState(false);
  const [triedFlowOpen, setTriedFlowOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Sync editable textarea and sub-flows when switching between plants
  useEffect(() => {
    setFelt(journey?.felt_different_answer ?? "");
    setFeltSaved(false);
    setNotYetFlowOpen(false);
    setTriedFlowOpen(false);
  }, [journey?.journey_id, journey?.felt_different_answer]);

  // Stop audio on close or verse change
  useEffect(() => {
    if (!journey && audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setIsPlaying(false);
    }
  }, [journey]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsPlaying(false);
  }, [verseData?.audio_url]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Close on Escape and lock body scroll while open
  useEffect(() => {
    if (!journey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [journey, onClose]);

  const togglePlay = async () => {
    if (!verseData?.audio_url) return;
    if (!audioRef.current) {
      const audio = new Audio(verseData.audio_url);
      audio.onended = () => setIsPlaying(false);
      audio.onerror = () => setIsPlaying(false);
      audioRef.current = audio;
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const feeling =
    journey && option
      ? option.feelings.find((f) => f.id === journey.feeling_id)
      : undefined;
  const shift =
    journey && option
      ? option.shifts.find((s) => s.id === journey.current_shift_id)
      : undefined;

  const unfinished = Boolean(
    journey &&
      (journey.plant_stage === 1 ||
        (journey.plant_stage === 2 &&
          !journey.current_shift_id &&
          journey.status !== "didnt_work")),
  );
  const grown = Boolean(
    journey && journey.plant_stage === 3 && journey.status === "tried",
  );
  const exhausted = Boolean(
    journey && journey.status === "didnt_work" && journey.plant_stage !== 3,
  );

  const hasFeelingNote = Boolean(journey?.feeling_note?.trim());
  const hasQuestionAnswer = Boolean(journey?.question_answer?.trim());
  const hasWaterAnswer = Boolean(journey?.water_answer?.trim());
  const hasOwnWords = hasFeelingNote || hasQuestionAnswer || hasWaterAnswer;

  return (
    <AnimatePresence>
      {journey && option && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={option.title}
          data-testid="plant-sheet-overlay"
        >
          {/* Backdrop — tap outside to close */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-[3px]"
            data-testid="plant-sheet-backdrop"
          />

          {/* Bottom sheet on mobile, centred card on desktop */}
          <motion.div
            initial={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 0, y: 28, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: 24, scale: 0.98 }
            }
            transition={{ duration: prefersReduced ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full sm:max-w-xl sm:mx-4 max-h-[88dvh] sm:max-h-[85dvh] overflow-y-auto rounded-t-[2rem] sm:rounded-[2rem] border border-card-border theme-card text-card-foreground shadow-2xl"
            data-testid="plant-sheet-card"
          >
            {/* Subtle drag pill on mobile */}
            <div className="sm:hidden flex justify-center pt-3 pb-1">
              <span className="h-1 w-10 rounded-full bg-foreground/20" />
            </div>

            <div className="px-5 sm:px-8 pt-4 sm:pt-7 pb-7 sm:pb-8 space-y-6">
              {/* 1. Reflection title + close button */}
              <div className="flex items-start justify-between gap-4">
                <h2
                  className="font-display text-2xl sm:text-[1.65rem] font-light leading-snug text-foreground"
                  data-testid="plant-sheet-title"
                >
                  {option.title}
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  data-testid="button-close-plant-sheet"
                  className="shrink-0 rounded-full p-2 text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* 2. "The thought closest to mine" as a quote */}
              {thought && (
                <div data-testid="plant-sheet-thought">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                    The thought closest to mine
                  </p>
                  <blockquote className="mt-2 border-l-2 border-primary/45 pl-4 font-display italic text-lg leading-relaxed text-foreground">
                    "{thought.text}"
                  </blockquote>
                </div>
              )}

              {/* 3. The Quran verse in the exact same card style as Realign */}
              {verseReference && verseLoading && (
                <div
                  className="rounded-3xl border border-card-border/80 theme-card p-5 sm:p-6 girih"
                  data-testid="plant-sheet-quran-loading"
                >
                  <div className="relative z-10 space-y-3">
                    <Skeleton className="h-7 w-3/4 ml-auto" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </div>
              )}

              {verseReference && !verseLoading && verseData && (
                <div
                  className="rounded-3xl border border-card-border/80 theme-card p-5 sm:p-6 girih"
                  data-testid="plant-sheet-quran"
                >
                  <div className="relative z-10">
                    {verseData.arabic && (
                      <p
                        translate="no"
                        dir="rtl"
                        lang="ar"
                        className="arabic text-2xl sm:text-[1.75rem] text-right text-card-foreground"
                        data-testid="sheet-text-arabic"
                      >
                        {verseData.arabic}
                      </p>
                    )}
                    {verseData.translation_text && (
                      <p
                        className="mt-4 font-display text-base sm:text-lg leading-relaxed text-card-foreground"
                        data-testid="sheet-text-translation"
                      >
                        {verseData.translation_text}
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs sm:text-sm text-muted-foreground space-y-0.5">
                        {verseData.reference && (
                          <p data-testid="sheet-text-reference">
                            Quran {verseData.reference}
                          </p>
                        )}
                        {verseData.translation_name && (
                          <p data-testid="sheet-text-translation-name">
                            {verseData.translation_name}
                          </p>
                        )}
                      </div>
                      {verseData.audio_url && (
                        <button
                          type="button"
                          onClick={togglePlay}
                          data-testid="sheet-button-play-recitation"
                          className="inline-flex items-center gap-2 rounded-full border border-border theme-input px-3.5 py-1.5 text-xs sm:text-sm text-foreground transition hover:opacity-90 cursor-pointer"
                        >
                          {isPlaying ? (
                            <>
                              <Pause className="h-3.5 w-3.5" />
                              Pause recitation
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" />
                              Play recitation
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 4. Her own words — ONLY if she wrote any (never show "Left unspoken") */}
              {hasOwnWords && (
                <div
                  className="space-y-4 border-t border-border/60 pt-5"
                  data-testid="plant-sheet-own-words"
                >
                  {hasFeelingNote && (
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        {feeling ? `How it felt · ${feeling.label}` : "How it felt"}
                      </p>
                      <p className="mt-1.5 text-foreground/90 leading-relaxed italic">
                        "{journey.feeling_note}"
                      </p>
                    </div>
                  )}

                  {hasQuestionAnswer && (
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        {option.question}
                      </p>
                      <p className="mt-1.5 text-foreground/90 leading-relaxed">
                        {journey.question_answer}
                      </p>
                    </div>
                  )}

                  {hasWaterAnswer && (
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        {thought?.realign_prompt ?? option.realign_prompt}
                      </p>
                      <p className="mt-1.5 text-foreground/90 leading-relaxed">
                        {journey.water_answer}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* 5. "The shift I tried" or her chosen shift as a small card */}
              {shift && (
                <div className="space-y-4">
                  <div
                    className="rounded-2xl border border-card-border/75 bg-secondary/80 text-secondary-foreground p-4 sm:p-5"
                    data-testid="plant-sheet-shift"
                  >
                    <p className="text-[11px] uppercase tracking-[0.18em] text-secondary-foreground/75">
                      {grown ? "The shift I tried" : shift.moment}
                    </p>
                    {grown && (
                      <p className="mt-1 text-xs text-secondary-foreground/75">
                        {shift.moment}
                      </p>
                    )}
                    <p className="mt-1.5 font-display text-base sm:text-lg leading-snug">
                      {shift.text}
                    </p>
                  </div>

                  {/* Stage 2 waiting/not_yet: quiet heading + three calm options + permanent check-in note */}
                  {!unfinished && !grown && !exhausted && (
                    <div className="space-y-3 pt-1">
                      {triedFlowOpen ? (
                        <div className="rounded-2xl border border-card-border/75 bg-muted/45 p-4 sm:p-5">
                          <FeltDifferentForm
                            onSubmit={(chips, answer, origin) => {
                              setTriedFlowOpen(false);
                              onStartBloom(
                                journey.journey_id,
                                chips,
                                answer,
                                origin,
                              );
                            }}
                          />
                        </div>
                      ) : notYetFlowOpen ? (
                        <div className="rounded-2xl border border-card-border/75 bg-muted/45 p-4 sm:p-5">
                          <NotYetFlow
                            onComplete={(reasons) => {
                              markShiftNotYet(journey.journey_id, reasons);
                              setNotYetFlowOpen(false);
                              onUpdated();
                              onClose();
                            }}
                          />
                        </div>
                      ) : (
                        <>
                          <div className="flex items-baseline justify-between gap-3">
                            <p
                              className="text-xs sm:text-sm font-display italic text-muted-foreground"
                              data-testid="text-how-is-it-going"
                            >
                              How is it going?
                            </p>
                            <p
                              className="text-xs text-muted-foreground/85"
                              data-testid="text-checkin-status-note"
                            >
                              {journey.next_checkin_at &&
                              Date.now() >=
                                new Date(journey.next_checkin_at).getTime()
                                ? "Ready to check in"
                                : "Check in tomorrow"}
                            </p>
                          </div>
                          <div
                            className="grid gap-2.5 sm:grid-cols-3"
                            data-testid="plant-sheet-checkin-answers"
                          >
                            <button
                              type="button"
                              onClick={() => setTriedFlowOpen(true)}
                              className="rounded-full border border-input theme-card theme-card-interactive text-card-foreground py-2.5 px-4 text-sm transition cursor-pointer"
                              data-testid="button-tried"
                            >
                              I tried it
                            </button>
                            <button
                              type="button"
                              onClick={() => setNotYetFlowOpen(true)}
                              className="rounded-full border border-input theme-card theme-card-interactive text-card-foreground py-2.5 px-4 text-sm transition cursor-pointer"
                              data-testid="button-not-yet"
                            >
                              Not yet
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                markShiftDidntWork(journey.journey_id);
                                onUpdated();
                              }}
                              className="rounded-full border border-input theme-card theme-card-interactive text-card-foreground py-2.5 px-4 text-sm transition cursor-pointer"
                              data-testid="button-didnt-work"
                            >
                              It didn't work for me
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Unfinished reflection resume action */}
              {unfinished && (
                <div className="pt-1 flex items-center justify-between gap-4">
                  <p className="font-display italic text-lg text-muted-foreground">
                    Whenever you're ready.
                  </p>
                  <PrimaryButton
                    testId="button-resume"
                    onClick={() => {
                      const route = getResumeRoute(journey);
                      onClose();
                      navigate(route);
                    }}
                  >
                    Continue
                  </PrimaryButton>
                </div>
              )}

              {exhausted && (
                <p
                  className="text-center font-display text-lg text-muted-foreground"
                  data-testid="text-no-shifts"
                >
                  These may not fit today. Whenever you're ready.
                </p>
              )}

              {/* 6. For a grown plant only: "What felt different?" saved chips + editable note */}
              {grown && (
                <div
                  className="rounded-2xl border border-card-border/75 bg-muted/55 p-4 sm:p-5"
                  data-testid="plant-sheet-felt-different"
                >
                  <p className="font-display text-lg text-foreground">
                    What felt different?
                  </p>
                  {journey.felt_different_chips &&
                    journey.felt_different_chips.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {journey.felt_different_chips.map((chip) => (
                          <span
                            key={chip}
                            className="rounded-full border border-secondary-foreground/25 bg-secondary/75 px-3 py-1 text-xs text-secondary-foreground"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    )}
                  <textarea
                    rows={3}
                    value={felt}
                    onChange={(e) => {
                      setFelt(e.target.value);
                      setFeltSaved(false);
                    }}
                    placeholder="Optional, only if you'd like"
                    className={cn(textareaCls, "mt-2.5 text-sm sm:text-base")}
                    data-testid="input-felt-different"
                  />
                  <div className="mt-3 flex items-center gap-3">
                    <button
                      type="button"
                      disabled={!felt.trim()}
                      onClick={() => {
                        saveFeltDifferentAnswer(journey.journey_id, felt);
                        setFeltSaved(true);
                        onUpdated();
                      }}
                      className="rounded-full bg-primary text-primary-foreground px-5 py-2 text-sm font-medium theme-primary-btn disabled:opacity-40 cursor-pointer"
                      data-testid="button-save-felt-different"
                    >
                      Save
                    </button>
                    {feltSaved && (
                      <span className="text-xs text-muted-foreground">
                        Saved
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
