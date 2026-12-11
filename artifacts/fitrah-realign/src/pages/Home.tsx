import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  completeShiftTriedWithReflection,
  createJourney,
  deleteAllJourneyData,
  getActiveShiftDisplay,
  getNextDueCheckinJourney,
  getNextFeltDifferentJourney,
  getRemainingShifts,
  isReturningVisitor,
  loadJourneys,
  markCheckinShownThisVisit,
  markFeltDifferentShownThisVisit,
  markShiftNotYet,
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
import { DidntWorkFlow } from "@/components/DidntWorkFlow";
import {
  FeltDifferentForm,
  type BloomOriginPoint,
} from "@/components/FeltDifferentForm";
import { HIGHLIGHT_JOURNEY_SESSION_KEY } from "@/pages/Rise";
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

function CheckinCard({
  journey,
  onStartBloom,
  onNotYet,
  onShowAnotherShift,
  onCustomShiftPlanted,
  onDismiss,
}: {
  journey: JourneyRecord;
  onStartBloom: (
    journeyId: string,
    chips: string[],
    answer: string,
    origin: BloomOriginPoint,
  ) => void;
  onNotYet: () => void;
  onShowAnotherShift: (journeyId: string) => void;
  onCustomShiftPlanted: (journeyId: string) => void;
  onDismiss: () => void;
}) {
  const option = getOptionById(journey.option_id);
  const shift = getActiveShiftDisplay(journey);
  const [notYetFlowOpen, setNotYetFlowOpen] = useState(false);
  const [triedFlowOpen, setTriedFlowOpen] = useState(false);
  const [didntWorkOpen, setDidntWorkOpen] = useState(false);

  if (!option) return null;

  const isMakeOwnOverlay =
    didntWorkOpen && getRemainingShifts(journey).length === 0;

  return (
    <>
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

            {triedFlowOpen ? (
              <div className="mt-2">
                <FeltDifferentForm
                  onSubmit={(chips, answer, origin) => {
                    onStartBloom(journey.journey_id, chips, answer, origin);
                  }}
                />
              </div>
            ) : notYetFlowOpen ? (
              <div className="mt-2">
                <NotYetFlow
                  onComplete={(reasons) => {
                    markShiftNotYet(journey.journey_id, reasons);
                    onNotYet();
                  }}
                />
              </div>
            ) : didntWorkOpen && !isMakeOwnOverlay ? (
              <div className="mt-2">
                <DidntWorkFlow
                  journey={journey}
                  onShowAnotherShift={() => onShowAnotherShift(journey.journey_id)}
                  onCustomShiftPlanted={() =>
                    onCustomShiftPlanted(journey.journey_id)
                  }
                />
              </div>
            ) : (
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
                    onClick={() => setTriedFlowOpen(true)}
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
                    onClick={() => setDidntWorkOpen(true)}
                    className="rounded-full border border-input theme-card theme-card-interactive text-card-foreground py-2.5 px-4 text-sm transition cursor-pointer"
                    data-testid="button-checkin-didnt-work"
                  >
                    It didn't work for me
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {isMakeOwnOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-xs"
            onClick={() => {
              setDidntWorkOpen(false);
              onDismiss();
            }}
            data-testid="modal-checkin-make-my-own"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl border border-card-border theme-card text-card-foreground p-6 sm:p-7 shadow-2xl"
            >
              <DidntWorkFlow
                journey={journey}
                onClose={() => {
                  setDidntWorkOpen(false);
                  onDismiss();
                }}
                onShowAnotherShift={() => onShowAnotherShift(journey.journey_id)}
                onCustomShiftPlanted={() =>
                  onCustomShiftPlanted(journey.journey_id)
                }
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function FeltDifferentCard({
  journey,
  onStartBloom,
}: {
  journey: JourneyRecord;
  onStartBloom: (
    journeyId: string,
    chips: string[],
    answer: string,
    origin: BloomOriginPoint,
  ) => void;
}) {
  const option = getOptionById(journey.option_id);
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="mx-auto max-w-xl rounded-3xl border border-card-border/80 theme-card p-6 flex gap-5 items-start"
      data-testid="card-felt-different-prompt"
    >
      <div className="shrink-0">
        <Plant id={journey.journey_id} stage={journey.plant_stage} size={64} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs italic text-accent-foreground font-display">
          {option?.title}
        </p>
        <div className="mt-2">
          <FeltDifferentForm
            onSubmit={(chips, answer, origin) =>
              onStartBloom(journey.journey_id, chips, answer, origin)
            }
          />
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
  felt_different_chips: ["I felt calmer", "A little lighter"],
  felt_different_answer: "I sat for five quiet minutes before Maghrib and didn't rush.",
  felt_different_skipped: false,
};

export default function Home() {
  const [, navigate] = useLocation();
  const prefersReduced = Boolean(useReducedMotion());
  const [journeys, setJourneys] = useState(() => loadJourneys());
  const returning = useMemo(() => isReturningVisitor(), []);

  const forceCheckinNow = useMemo(() => {
    if (!import.meta.env.DEV || typeof window === "undefined") return false;
    return (
      new URLSearchParams(window.location.search).get("checkin") === "now"
    );
  }, []);

  const [checkinJourney, setCheckinJourney] = useState<JourneyRecord | null>(
    () => {
      const due = getNextDueCheckinJourney(forceCheckinNow);
      if (due && !forceCheckinNow) markCheckinShownThisVisit();
      return due;
    },
  );

  const [feltJourney, setFeltJourney] = useState<JourneyRecord | null>(() => {
    if (checkinJourney) return null;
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

  // Golden-orb bloom reward state
  const [gatheringGlowId, setGatheringGlowId] = useState<string | null>(null);
  const [justBloomedId, setJustBloomedId] = useState<string | null>(null);
  const [bloomedMessageJourneyId, setBloomedMessageJourneyId] = useState<
    string | null
  >(null);
  const [orbFlight, setOrbFlight] = useState<{
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
  } | null>(null);
  const rewardTimersRef = useRef<number[]>([]);

  const clearRewardTimers = useCallback(() => {
    rewardTimersRef.current.forEach((id) => window.clearTimeout(id));
    rewardTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearRewardTimers();
  }, [clearRewardTimers]);

  // Dismiss "Alhamdulillah for the small step." after 60s or sooner on tap anywhere
  useEffect(() => {
    if (!bloomedMessageJourneyId) return;
    const dismiss = () => setBloomedMessageJourneyId(null);
    const timeoutId = window.setTimeout(dismiss, 60000);
    let armed = false;
    const armId = window.setTimeout(() => {
      armed = true;
    }, 450);
    const onPointerDown = () => {
      if (armed) dismiss();
    };
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      window.clearTimeout(timeoutId);
      window.clearTimeout(armId);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [bloomedMessageJourneyId]);

  const startBloomReward = useCallback(
    (
      journeyId: string,
      chips: string[],
      answer: string,
      origin: BloomOriginPoint,
    ) => {
      clearRewardTimers();

      // Close active card / sheet automatically while keeping plant at Stage 2
      setCheckinJourney(null);
      setFeltJourney(null);
      setSelectedJourneyId(null);

      if (prefersReduced) {
        completeShiftTriedWithReflection(journeyId, chips, answer);
        setJourneys(loadJourneys());
        setHighlightedId(journeyId);
        setJustBloomedId(journeyId);
        setBloomedMessageJourneyId(journeyId);
        const tClear = window.setTimeout(() => setJustBloomedId(null), 1600);
        rewardTimersRef.current.push(tClear);
        return;
      }

      // Ensure the garden bed is visible behind the card and compute real bud position
      const gardenEl = document.getElementById("my-garden");
      const plantEl = document.querySelector<HTMLElement>(
        `[data-testid="button-plant-${journeyId}"]`,
      );
      const rectBeforeScroll = (plantEl ?? gardenEl)?.getBoundingClientRect();
      const needsScroll =
        !rectBeforeScroll ||
        rectBeforeScroll.top < 40 ||
        rectBeforeScroll.bottom > window.innerHeight - 40;

      if (needsScroll) {
        gardenEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      // Compute destination from the actual plant element (small delay only if scrolling)
      const launchDelay = needsScroll ? 280 : 0;
      const tLaunch = window.setTimeout(() => {
        const livePlant = document.querySelector<HTMLElement>(
          `[data-testid="button-plant-${journeyId}"]`,
        );
        const targetRect = (livePlant ?? gardenEl)?.getBoundingClientRect();
        const toX = targetRect
          ? targetRect.left + targetRect.width / 2
          : window.innerWidth / 2;
        const toY = targetRect
          ? targetRect.top + targetRect.height * 0.32
          : window.innerHeight * 0.35;

        setOrbFlight({
          fromX: origin.x,
          fromY: origin.y,
          toX,
          toY,
        });
      }, launchDelay);

      // Beat (d): Orb lands on bud -> 1s pause with gathering glow (plant STILL stage 2)
      const landAt = launchDelay + 2300;
      const tLand = window.setTimeout(() => {
        setOrbFlight(null);
        setGatheringGlowId(journeyId);
      }, landAt);

      // Beat (e): After ~1s gathering glow, set stage 3 / status tried and smoothly open petals (~2s + bloom burst)
      const bloomAt = landAt + 1000;
      const tBloom = window.setTimeout(() => {
        setGatheringGlowId(null);
        completeShiftTriedWithReflection(journeyId, chips, answer);
        setJourneys(loadJourneys());
        setHighlightedId(journeyId);
        setJustBloomedId(journeyId);
      }, bloomAt);

      // Show "Alhamdulillah for the small step." below the flower once the bloom burst finishes
      const messageAt = bloomAt + 2100;
      const tMessage = window.setTimeout(() => {
        setBloomedMessageJourneyId(journeyId);
      }, messageAt);

      const tEnd = window.setTimeout(() => {
        setJustBloomedId(null);
      }, bloomAt + 2800);

      rewardTimersRef.current.push(tLaunch, tLand, tBloom, tMessage, tEnd);
    },
    [clearRewardTimers, prefersReduced],
  );

  const optionsRef = useRef<HTMLDivElement>(null);
  const options = getPublishedOptions();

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
        gatheringGlowId={gatheringGlowId}
        justBloomedId={justBloomedId}
        bloomedMessageJourneyId={bloomedMessageJourneyId}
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

      {/* Soft golden light orb with faint glow trail travelling from the card to her bud */}
      <AnimatePresence>
        {orbFlight && !prefersReduced && (
          <div
            key="golden-bloom-orb-group"
            aria-hidden
            className="pointer-events-none fixed inset-0 z-50"
          >
            {[0, 1, 2].map((trailIdx) => {
              const isMain = trailIdx === 0;
              const delay = trailIdx * 0.11;
              const riseY = orbFlight.fromY - 42;
              const midX = (orbFlight.fromX + orbFlight.toX) / 2;
              const midY = Math.min(riseY, orbFlight.toY) - 64;
              return (
                <motion.div
                  key={trailIdx}
                  data-testid={isMain ? "golden-bloom-orb" : undefined}
                  className={
                    isMain
                      ? "fixed h-9 w-9 -ml-4.5 -mt-4.5 rounded-full"
                      : trailIdx === 1
                        ? "fixed h-6 w-6 -ml-3 -mt-3 rounded-full"
                        : "fixed h-4 w-4 -ml-2 -mt-2 rounded-full"
                  }
                  style={{
                    background: isMain
                      ? "radial-gradient(circle, #fffbe2 0%, #f5d37e 48%, rgba(242, 200, 102, 0.28) 74%, transparent 100%)"
                      : "radial-gradient(circle, rgba(255, 248, 214, 0.72) 0%, rgba(245, 211, 126, 0.28) 55%, transparent 100%)",
                    boxShadow: isMain
                      ? "0 0 26px 10px rgba(245, 211, 126, 0.55), 0 0 56px 16px rgba(245, 211, 126, 0.22)"
                      : "0 0 14px 4px rgba(245, 211, 126, 0.3)",
                  }}
                  initial={{
                    x: orbFlight.fromX,
                    y: orbFlight.fromY,
                    scale: isMain ? 0.5 : 0.4,
                    opacity: 0,
                  }}
                  animate={{
                    x: [orbFlight.fromX, orbFlight.fromX, midX, orbFlight.toX],
                    y: [orbFlight.fromY, riseY, midY, orbFlight.toY],
                    scale: isMain
                      ? [0.5, 1.05, 1.15, 0.92]
                      : [0.35, 0.85, 0.75, 0.25],
                    opacity: isMain
                      ? [0, 1, 1, 0.95]
                      : [0, 0.55, 0.42, 0],
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 2.3 - delay,
                    delay,
                    times: [0, 0.2, 0.62, 1],
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              );
            })}
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {checkinJourney && (
          <div className="px-5 -mt-6 relative z-10 mb-8">
            <CheckinCard
              journey={checkinJourney}
              onStartBloom={startBloomReward}
              onNotYet={() => {
                setJourneys(loadJourneys());
                setCheckinJourney(null);
              }}
              onShowAnotherShift={(id) => {
                setCheckinJourney(null);
                navigate(`/journey/${id}/rise?mode=another`);
              }}
              onCustomShiftPlanted={(id) => {
                setJourneys(loadJourneys());
                setCheckinJourney(null);
                navigate(`/journey/${id}/planted?mode=new-shift`);
              }}
              onDismiss={() => {
                setCheckinJourney(null);
              }}
            />
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!checkinJourney && feltJourney && (
          <div className="px-5 -mt-6 relative z-10 mb-8">
            <FeltDifferentCard
              journey={feltJourney}
              onStartBloom={startBloomReward}
            />
          </div>
        )}
      </AnimatePresence>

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
        onStartBloom={startBloomReward}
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
