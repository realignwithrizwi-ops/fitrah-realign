import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import {
  createJourney,
  deleteAllJourneyData,
  getNextDueCheckinJourney,
  getNextFeltDifferentJourney,
  isReturningVisitor,
  loadJourneys,
  markCheckinShownThisVisit,
  markFeltDifferentShownThisVisit,
  markReminderSet,
  markShiftDidntWork,
  markShiftNotYet,
  markShiftTried,
  saveFeltDifferentAnswer,
  skipFeltDifferentPrompt,
  type JourneyRecord,
} from "@/lib/journeyStore";
import { getOptionById, getPublishedOptions } from "@/data/content";
import { Plant } from "@/components/Plant";
import {
  GardenScene,
  mapJourneysToGardenPlants,
  type GardenPlantItem,
} from "@/components/GardenScene";
import { PlantSheet } from "@/components/PlantSheet";
import { NotYetFlow } from "@/components/NotYetFlow";
import { downloadTomorrowCheckinIcs } from "@/lib/calendarReminder";
import {
  HIGHLIGHT_JOURNEY_SESSION_KEY,
  JUST_PLANTED_SESSION_KEY,
} from "@/pages/Rise";
import { textareaCls } from "@/components/Journey";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

function CheckinCard({
  journey,
  onTried,
  onNotYet,
  onDidntWork,
  onDismiss,
}: {
  journey: JourneyRecord;
  onTried: (updated: JourneyRecord | null) => void;
  onNotYet: () => void;
  onDidntWork: (result: { journey: JourneyRecord | null; hasMoreShifts: boolean }) => void;
  onDismiss: () => void;
}) {
  const option = getOptionById(journey.option_id);
  const shift = option?.shifts.find((s) => s.id === journey.current_shift_id);
  const [notYetFlowOpen, setNotYetFlowOpen] = useState(false);
  const [afterDidntWork, setAfterDidntWork] = useState<{
    hasMore: boolean;
    nextShift?: { moment: string; text: string };
  } | null>(null);

  if (!option) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.45 }}
      className="mx-auto max-w-xl rounded-3xl border border-card-border/80 theme-card text-card-foreground p-6 sm:p-7 shadow-lg"
      data-testid="card-checkin-prompt"
    >
      <div className="flex gap-4 items-start">
        <div className="shrink-0">
          <Plant id={journey.journey_id} stage={journey.plant_stage} size={64} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs italic text-accent-foreground font-display">
            {option.title}
          </p>

          {notYetFlowOpen ? (
            <div className="mt-2">
              <NotYetFlow
                onComplete={(reasons) => {
                  markShiftNotYet(journey.journey_id, reasons);
                  onNotYet();
                }}
              />
            </div>
          ) : !afterDidntWork ? (
            <>
              <p
                className="mt-1 font-display text-xl sm:text-2xl leading-snug text-foreground"
                data-testid="text-checkin-heading"
              >
                Welcome back. Did you get a chance to try it?
              </p>
              {shift && (
                <div className="mt-3 rounded-2xl bg-secondary/75 text-secondary-foreground px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-secondary-foreground/75">
                    {shift.moment}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed">{shift.text}</p>
                </div>
              )}
              <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => {
                    const updated = markShiftTried(journey.journey_id);
                    onTried(updated);
                  }}
                  className="rounded-full border border-input theme-card theme-card-interactive text-card-foreground py-2.5 px-4 text-sm transition cursor-pointer"
                  data-testid="button-checkin-tried"
                >
                  I tried it
                </button>
                <button
                  type="button"
                  onClick={() => setNotYetFlowOpen(true)}
                  className="rounded-full border border-input theme-card theme-card-interactive text-card-foreground py-2.5 px-4 text-sm transition cursor-pointer"
                  data-testid="button-checkin-not-yet"
                >
                  Not yet
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const res = markShiftDidntWork(journey.journey_id);
                    const nextShift = res.journey?.current_shift_id
                      ? option.shifts.find(
                          (s) => s.id === res.journey?.current_shift_id,
                        )
                      : undefined;
                    setAfterDidntWork({
                      hasMore: res.hasMoreShifts,
                      nextShift,
                    });
                    onDidntWork(res);
                  }}
                  className="rounded-full border border-input theme-card theme-card-interactive text-card-foreground py-2.5 px-4 text-sm transition cursor-pointer"
                  data-testid="button-checkin-didnt-work"
                >
                  It didn't work for me
                </button>
              </div>
            </>
          ) : afterDidntWork.hasMore && afterDidntWork.nextShift ? (
            <div data-testid="card-checkin-next-shift">
              <p className="mt-1 font-display text-xl text-foreground">
                Here is another small shift to try
              </p>
              <div className="mt-3 rounded-2xl bg-secondary/75 text-secondary-foreground px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.18em] text-secondary-foreground/75">
                  {afterDidntWork.nextShift.moment}
                </p>
                <p className="mt-1 text-sm leading-relaxed">
                  {afterDidntWork.nextShift.text}
                </p>
              </div>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={onDismiss}
                  className="rounded-full bg-primary text-primary-foreground px-5 py-2 text-sm font-medium theme-primary-btn cursor-pointer"
                  data-testid="button-checkin-dismiss"
                >
                  Okay
                </button>
              </div>
            </div>
          ) : (
            <div data-testid="card-checkin-exhausted">
              <p className="mt-2 font-display text-lg text-foreground leading-snug">
                These may not fit today. Whenever you're ready.
              </p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={onDismiss}
                  className="rounded-full border border-input theme-card px-5 py-2 text-sm text-card-foreground cursor-pointer"
                  data-testid="button-checkin-dismiss"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function FeltDifferentCard({
  journey,
  onDone,
}: {
  journey: JourneyRecord;
  onDone: () => void;
}) {
  const [text, setText] = useState("");
  const option = getOptionById(journey.option_id);
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-xl rounded-3xl border border-card-border/80 theme-card p-6 flex gap-5 items-start"
      data-testid="card-felt-different-prompt"
    >
      <div className="shrink-0">
        <Plant id={journey.journey_id} stage={3} size={64} />
      </div>
      <div className="flex-1">
        <p className="text-xs italic text-accent-foreground font-display">
          {option?.title}
        </p>
        <p className="mt-1 font-display text-xl">What felt different?</p>
        <textarea
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Optional"
          className={cn(textareaCls, "mt-3 text-sm")}
          data-testid="input-home-felt-different"
        />
        <div className="mt-3 flex gap-3">
          <button
            disabled={!text.trim()}
            onClick={() => {
              saveFeltDifferentAnswer(journey.journey_id, text);
              onDone();
            }}
            className="rounded-full bg-primary text-primary-foreground px-5 py-2 text-sm disabled:opacity-40"
            data-testid="button-felt-save"
          >
            Save
          </button>
          <button
            onClick={() => {
              skipFeltDifferentPrompt(journey.journey_id);
              onDone();
            }}
            className="rounded-full px-4 py-2 text-sm text-muted-foreground hover:text-foreground"
            data-testid="button-felt-skip"
          >
            Skip
          </button>
        </div>
      </div>
    </motion.div>
  );
}

const PREVIEW_STAGE_PLANTS: GardenPlantItem[] = [
  {
    id: "preview-stage-1-bud",
    stage: 1,
    title: "Stage 1 · Bud",
    waiting: true,
  },
  {
    id: "preview-stage-2-watered",
    stage: 2,
    title: "Stage 2 · Watered",
    waiting: true,
  },
  {
    id: "preview-stage-3-grown",
    stage: 3,
    title: "Stage 3 · Grown",
    waiting: false,
  },
];

const DEV_SAMPLE_SHEET_JOURNEY: JourneyRecord = {
  journey_id: "preview-stage-3-grown",
  option_id: "suhoor-iftar-prep",
  feeling_id: "exhausted",
  feeling_note: "My feet ache before Maghrib even arrives.",
  thought_id: "t1",
  question_answer: "That every meal has to be freshly made from scratch.",
  quran_reference: "16:97",
  water_answer: "Feeding my family with care is also a quiet act of worship.",
  current_shift_id: "s1",
  shift_chosen_at: new Date().toISOString(),
  next_checkin_at: null,
  not_yet_reasons: [],
  shift_history: [],
  status: "tried",
  plant_stage: 3,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  tried_at: new Date().toISOString(),
  felt_different_answer: null,
  felt_different_skipped: false,
};

export default function Home() {
  const [, navigate] = useLocation();
  const [journeys, setJourneys] = useState(() => loadJourneys());
  const returning = useMemo(() => isReturningVisitor(), []);

  // Read any just-planted info from Rise before evaluating check-ins
  const devReminderPreview = useMemo(() => {
    if (!import.meta.env.DEV || typeof window === "undefined") return null;
    const p = new URLSearchParams(window.location.search).get("preview");
    return p === "reminder" || p === "reminder-open" ? p : null;
  }, []);

  const [justPlanted] = useState<{
    journeyId: string;
    isFirstPlant: boolean;
  } | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.sessionStorage.getItem(JUST_PLANTED_SESSION_KEY);
      if (raw) {
        window.sessionStorage.removeItem(JUST_PLANTED_SESSION_KEY);
        return JSON.parse(raw) as { journeyId: string; isFirstPlant: boolean };
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [gardenNotice, setGardenNotice] = useState<string | null>(() => {
    if (devReminderPreview) {
      return "Your flower is growing. Try your shift, and tomorrow we'll see what blooms.";
    }
    if (!justPlanted) return null;
    return justPlanted.isFirstPlant
      ? "Your first bud is planted."
      : "Your flower is growing. Try your shift, and tomorrow we'll see what blooms.";
  });

  const [reminderOpen, setReminderOpen] = useState(
    () => devReminderPreview === "reminder-open",
  );
  const [reminderTime, setReminderTime] = useState("20:00");
  const [reminderAdded, setReminderAdded] = useState(false);
  const reminderOpenRef = useRef(reminderOpen);
  useEffect(() => {
    reminderOpenRef.current = reminderOpen;
  }, [reminderOpen]);

  const forceCheckinNow = useMemo(() => {
    if (!import.meta.env.DEV || typeof window === "undefined") return false;
    return (
      new URLSearchParams(window.location.search).get("checkin") === "now"
    );
  }, []);

  const [checkinJourney, setCheckinJourney] = useState<JourneyRecord | null>(
    () => {
      if (justPlanted) return null;
      const due = getNextDueCheckinJourney(forceCheckinNow);
      if (due && !forceCheckinNow) markCheckinShownThisVisit();
      return due;
    },
  );

  const [feltJourney, setFeltJourney] = useState<JourneyRecord | null>(() => {
    if (justPlanted || checkinJourney) return null;
    const j = getNextFeltDifferentJourney();
    if (j) markFeltDifferentShownThisVisit();
    return j;
  });

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [selectedJourneyId, setSelectedJourneyId] = useState<string | null>(
    () => {
      if (typeof window === "undefined") return null;
      const params = new URLSearchParams(window.location.search);
      if (import.meta.env.DEV && params.get("preview") === "sheet") {
        return DEV_SAMPLE_SHEET_JOURNEY.journey_id;
      }
      return params.get("open");
    },
  );
  const [highlightedId, setHighlightedId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const id = window.sessionStorage.getItem(HIGHLIGHT_JOURNEY_SESSION_KEY);
      if (id) {
        window.sessionStorage.removeItem(HIGHLIGHT_JOURNEY_SESSION_KEY);
        return id;
      }
    } catch {
      // ignore
    }
    return null;
  });
  const optionsRef = useRef<HTMLDivElement>(null);
  const options = getPublishedOptions();

  // Gentle fading post-Rise message (~12s), paused while touching or scrolling
  useEffect(() => {
    if (!justPlanted) return;
    const GROWING_LINE =
      "Your flower is growing. Try your shift, and tomorrow we'll see what blooms.";
    let phase: "first" | "growing" = justPlanted.isFirstPlant
      ? "first"
      : "growing";
    let remainingMs = phase === "first" ? 2800 : 12000;
    let isTouching = false;
    let lastActivityAt = 0;

    const onTouchStart = () => {
      isTouching = true;
      lastActivityAt = Date.now();
    };
    const onTouchEnd = () => {
      isTouching = false;
      lastActivityAt = Date.now();
    };
    const onScroll = () => {
      lastActivityAt = Date.now();
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("pointerdown", onTouchStart, { passive: true });
    window.addEventListener("pointerup", onTouchEnd, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const interval = window.setInterval(() => {
      const recentlyActive =
        isTouching ||
        reminderOpenRef.current ||
        Date.now() - lastActivityAt < 1500;
      if (recentlyActive) return;

      remainingMs -= 250;
      if (remainingMs <= 0) {
        if (phase === "first") {
          phase = "growing";
          remainingMs = 12000;
          setGardenNotice(GROWING_LINE);
        } else {
          setGardenNotice(null);
          window.clearInterval(interval);
        }
      }
    }, 250);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("pointerdown", onTouchStart);
      window.removeEventListener("pointerup", onTouchEnd);
      window.removeEventListener("scroll", onScroll);
    };
  }, [justPlanted]);

  const isStagePreview = useMemo(() => {
    if (!import.meta.env.DEV) return false;
    const p = new URLSearchParams(window.location.search).get("preview");
    return p === "stages" || p === "sheet";
  }, []);

  // Scroll smoothly to the garden when a newly planted flower is highlighted
  useEffect(() => {
    if (!highlightedId) return;
    const raf = requestAnimationFrame(() => {
      document
        .getElementById("my-garden")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    const timer = setTimeout(() => setHighlightedId(null), 5000);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [highlightedId]);

  const gardenPlants = useMemo(() => {
    if (isStagePreview) {
      return PREVIEW_STAGE_PLANTS.map((p) => ({
        ...p,
        onSelect: () => setSelectedJourneyId(DEV_SAMPLE_SHEET_JOURNEY.journey_id),
      }));
    }
    return mapJourneysToGardenPlants(journeys, (j) =>
      setSelectedJourneyId(j.journey_id),
    );
  }, [isStagePreview, journeys]);

  const selectedJourney = useMemo(() => {
    if (!selectedJourneyId) return null;
    const match = journeys.find((j) => j.journey_id === selectedJourneyId);
    if (match) return match;
    if (
      import.meta.env.DEV &&
      selectedJourneyId === DEV_SAMPLE_SHEET_JOURNEY.journey_id
    ) {
      return DEV_SAMPLE_SHEET_JOURNEY;
    }
    return null;
  }, [selectedJourneyId, journeys]);

  const scrollToOptions = () => {
    setFocused(true);
    optionsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="-mt-[60px]">
      <GardenScene
        plants={gardenPlants}
        highlightedId={highlightedId}
        eyebrow={
          returning || isStagePreview ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2 }}
              className="font-display italic text-lg"
              data-testid="text-welcome-back"
            >
              Welcome back. How is your heart today?
            </motion.p>
          ) : undefined
        }
        heading={
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.1 }}
            className="font-display text-[2.6rem] leading-[1.05] sm:text-6xl font-light"
          >
            Your Ramadan isn't behind.
            <span className="block italic">Find what's yours today.</span>
          </motion.h1>
        }
        subheading={
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="text-lg max-w-xl mx-auto leading-relaxed"
            data-testid="text-hero-subtitle"
          >
            A space to put the to-do list down and pick your heart up.
          </motion.p>
        }
        action={
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            onClick={scrollToOptions}
            data-testid="button-lets-begin"
            className="rounded-full bg-primary text-primary-foreground px-9 py-4 text-base font-medium theme-primary-btn transition hover:-translate-y-0.5"
          >
            Let's begin
          </motion.button>
        }
      />

      <AnimatePresence mode="wait">
        {gardenNotice && (
          <motion.div
            key="garden-notice-block"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.7 }}
            className="mx-auto max-w-xl px-5 pt-4 text-center"
            data-testid="garden-notice-container"
          >
            <p
              className="text-sm font-display italic text-muted-foreground"
              data-testid="text-garden-notice"
            >
              {gardenNotice}
            </p>

            <div className="mt-3 flex flex-col items-center gap-2.5">
              {!reminderOpen && !reminderAdded && (
                <button
                  type="button"
                  onClick={() => setReminderOpen(true)}
                  data-testid="button-remind-tomorrow"
                  className="rounded-full border border-input theme-card theme-card-interactive text-card-foreground px-4 py-1.5 text-xs sm:text-sm transition cursor-pointer"
                >
                  Remind me tomorrow
                </button>
              )}

              {reminderOpen && (
                <div
                  className="w-full max-w-xs sm:max-w-sm rounded-2xl border border-card-border/80 theme-card px-4 py-3 flex flex-wrap items-center justify-center gap-2.5 shadow-sm"
                  data-testid="panel-remind-tomorrow"
                >
                  <label className="sr-only" htmlFor="reminder-time-input">
                    Reminder time
                  </label>
                  <input
                    id="reminder-time-input"
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    data-testid="input-reminder-time"
                    className="rounded-full border border-input theme-input px-3 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      downloadTomorrowCheckinIcs(reminderTime);
                      if (justPlanted?.journeyId) {
                        markReminderSet(justPlanted.journeyId);
                        setJourneys(loadJourneys());
                      }
                      setReminderAdded(true);
                      setReminderOpen(false);
                    }}
                    data-testid="button-add-to-calendar"
                    className="rounded-full border border-input bg-secondary/85 text-secondary-foreground px-4 py-1.5 text-sm transition hover:opacity-90 cursor-pointer"
                  >
                    Add to my calendar
                  </button>
                </div>
              )}

              {reminderAdded && (
                <p
                  className="text-xs text-muted-foreground"
                  data-testid="text-reminder-added"
                >
                  Calendar reminder downloaded.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {checkinJourney && (
          <div className="px-5 -mt-6 relative z-10 mb-8">
            <CheckinCard
              journey={checkinJourney}
              onTried={(updated) => {
                setJourneys(loadJourneys());
                setCheckinJourney(null);
                if (updated) {
                  setHighlightedId(updated.journey_id);
                  setFeltJourney(updated);
                }
              }}
              onNotYet={() => {
                setJourneys(loadJourneys());
                setCheckinJourney(null);
              }}
              onDidntWork={() => {
                setJourneys(loadJourneys());
              }}
              onDismiss={() => {
                setCheckinJourney(null);
              }}
            />
          </div>
        )}
      </AnimatePresence>

      {!checkinJourney && feltJourney && (
        <div className="px-5 -mt-6 relative z-10 mb-8">
          <FeltDifferentCard
            journey={feltJourney}
            onDone={() => {
              setFeltJourney(null);
              setJourneys(loadJourneys());
            }}
          />
        </div>
      )}

      <section className="mx-auto max-w-5xl px-5 pt-12 sm:pt-14">
        <div ref={optionsRef} className="scroll-mt-6">
          <motion.div
            animate={focused ? { scale: [1, 1.02, 1] } : {}}
            transition={{ duration: 1.1 }}
            className="text-center"
          >
            <h2
              className="font-display text-3xl sm:text-5xl font-light"
              data-testid="text-heavy-prompt"
            >
              What feels heavy today?
            </h2>
            <p className="mt-3 text-muted-foreground">
              You don't need the right words.
            </p>
          </motion.div>
          <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-5">
            {options.map((o, i) => (
              <motion.button
                key={o.option_id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + i * 0.04, duration: 0.45 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  const j = createJourney(o.option_id);
                  navigate(`/journey/${j.journey_id}/recognise`);
                }}
                data-testid={`button-option-${o.option_id}`}
                className="group relative overflow-hidden rounded-[1.75rem] border border-card-border/75 theme-card theme-card-interactive p-4 sm:p-6 text-left min-h-[146px] sm:min-h-[176px] flex flex-col justify-between transition-all duration-500"
              >
                <div className="absolute -right-5 -bottom-7 opacity-45 transition-all duration-700 group-hover:opacity-85 group-hover:-translate-y-1.5">
                  <Plant id={o.option_id} stage={1} size={86} sway={false} />
                </div>
                <div className="absolute inset-0 girih opacity-70 pointer-events-none" />
                <span className="relative text-[10px] uppercase tracking-[0.2em] text-accent-foreground">
                  {o.group}
                </span>
                <span className="relative mt-5 pr-8 font-display text-[1rem] sm:text-xl leading-snug text-card-foreground">
                  {o.title}
                </span>
              </motion.button>
            ))}
          </div>
        </div>

        <div className="mt-16 text-center">
          <button
            onClick={() => setConfirmOpen(true)}
            className="text-xs text-muted-foreground/80 underline underline-offset-4 hover:text-foreground"
            data-testid="button-delete-data"
          >
            Delete my data
          </button>
        </div>
      </section>

      <PlantSheet
        journey={selectedJourney}
        onClose={() => setSelectedJourneyId(null)}
        onUpdated={() => setJourneys(loadJourneys())}
        onBloomed={(id) => setHighlightedId(id)}
      />

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="rounded-3xl border border-card-border theme-card text-card-foreground">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display font-normal text-2xl">
              Clear your garden?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Everything you've written here lives only on this device. Clearing
              it removes every plant and reflection, and it can't be brought
              back.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="rounded-full"
              data-testid="button-cancel-delete"
            >
              Keep my garden
            </AlertDialogCancel>
            <AlertDialogAction
              className="rounded-full bg-primary"
              data-testid="button-confirm-delete"
              onClick={() => {
                deleteAllJourneyData();
                setJourneys(loadJourneys());
                setFeltJourney(null);
              }}
            >
              Clear everything
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
