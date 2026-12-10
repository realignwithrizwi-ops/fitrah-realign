import { useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  createJourney,
  deleteAllJourneyData,
  getNextFeltDifferentJourney,
  getResumeRoute,
  isReturningVisitor,
  loadJourneys,
  markFeltDifferentShownThisVisit,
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
      className="mx-auto max-w-xl rounded-3xl border border-card-border bg-card/95 p-6 flex gap-5 items-start shadow-[0_16px_40px_-24px_rgba(32,58,64,0.28)]"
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

export default function Home() {
  const [, navigate] = useLocation();
  const [journeys, setJourneys] = useState(() => loadJourneys());
  const returning = useMemo(() => isReturningVisitor(), []);
  const [feltJourney, setFeltJourney] = useState<JourneyRecord | null>(() => {
    const j = getNextFeltDifferentJourney();
    if (j) markFeltDifferentShownThisVisit();
    return j;
  });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const optionsRef = useRef<HTMLDivElement>(null);
  const options = getPublishedOptions();

  const isStagePreview = useMemo(() => {
    if (!import.meta.env.DEV) return false;
    return (
      new URLSearchParams(window.location.search).get("preview") === "stages"
    );
  }, []);

  const showReturningView = isStagePreview || returning || journeys.length > 0;

  const gardenPlants = useMemo(() => {
    if (isStagePreview) return PREVIEW_STAGE_PLANTS;
    return mapJourneysToGardenPlants(journeys, navigate, getResumeRoute);
  }, [isStagePreview, journeys, navigate]);

  const scrollToOptions = () => {
    setFocused(true);
    optionsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="-mt-[60px]">
      {showReturningView ? (
        <GardenScene
          plants={gardenPlants}
          heading={
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="font-display text-[2.25rem] sm:text-5xl font-light leading-[1.12]"
              data-testid="text-welcome-back"
            >
              How is your heart today?
            </motion.h1>
          }
          subheading={
            isStagePreview ? (
              <p className="text-sm opacity-85">
                Previewing stage 1, stage 2, and stage 3 plants side by side.
              </p>
            ) : undefined
          }
        />
      ) : (
        <GardenScene
          plants={[]}
          heading={
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.08 }}
              className="font-display text-[2.3rem] leading-[1.08] sm:text-6xl font-light"
            >
              Your Ramadan isn't behind.
              <span className="block italic">Find what's yours today.</span>
            </motion.h1>
          }
          subheading={
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.25 }}
              className="text-base sm:text-lg max-w-xl mx-auto leading-relaxed"
              data-testid="text-hero-subtitle"
            >
              A space to put the to-do list down and pick your heart up.
            </motion.p>
          }
          action={
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              onClick={scrollToOptions}
              data-testid="button-lets-begin"
              className="rounded-full bg-primary text-primary-foreground px-9 py-4 text-base font-medium shadow-[0_14px_40px_-14px_rgba(20,50,55,.7)] transition hover:-translate-y-0.5"
            >
              Let's begin
            </motion.button>
          }
        />
      )}

      {feltJourney && (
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
                className="group relative overflow-hidden rounded-[1.75rem] border border-card-border bg-card/85 p-4 sm:p-6 text-left min-h-[146px] sm:min-h-[176px] flex flex-col justify-between transition-all duration-500 hover:bg-card hover:shadow-[0_20px_40px_-24px_rgba(90,60,40,.42)]"
              >
                <div className="absolute -right-5 -bottom-7 opacity-45 transition-all duration-700 group-hover:opacity-85 group-hover:-translate-y-1.5">
                  <Plant id={o.option_id} stage={1} size={86} sway={false} />
                </div>
                <div className="absolute inset-0 girih opacity-55 pointer-events-none" />
                <span className="relative text-[10px] uppercase tracking-[0.2em] text-accent-foreground/80">
                  {o.group}
                </span>
                <span className="relative mt-5 pr-8 font-display text-[1rem] sm:text-xl leading-snug">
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

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="rounded-3xl bg-card">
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
