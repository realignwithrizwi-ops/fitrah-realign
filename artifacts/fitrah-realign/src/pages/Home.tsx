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

type Sky = "predawn" | "day" | "dusk" | "night";
function skyNow(): Sky {
  const h = new Date().getHours();
  if (h >= 3 && h < 6) return "predawn";
  if (h >= 6 && h < 17) return "day";
  if (h >= 17 && h < 20) return "dusk";
  return "night";
}
const SKY: Record<Sky, { bg: string; text: string; sub: string }> = {
  predawn: { bg: "linear-gradient(180deg,#22385a 0%,#4f6a8f 45%,#c9b6c4 85%,hsl(38 52% 95%) 100%)", text: "text-[#f6efe4]", sub: "text-[#e5dce8]" },
  day: { bg: "linear-gradient(180deg,#bcd9da 0%,#e3ecdc 50%,#f6e7cf 85%,hsl(38 52% 95%) 100%)", text: "text-foreground", sub: "text-foreground/75" },
  dusk: { bg: "linear-gradient(180deg,#5d4a73 0%,#c9776a 40%,#f0b47e 75%,hsl(38 52% 95%) 100%)", text: "text-[#fff4e6]", sub: "text-[#fbe5d4]" },
  night: { bg: "linear-gradient(180deg,#14243a 0%,#24395a 50%,#6d6a84 82%,hsl(38 52% 95%) 100%)", text: "text-[#f3ead9]", sub: "text-[#d8d3dd]" },
};

function FeltDifferentCard({ journey, onDone }: { journey: JourneyRecord; onDone: () => void }) {
  const [text, setText] = useState("");
  const option = getOptionById(journey.option_id);
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-xl rounded-3xl border border-card-border bg-card/90 p-6 flex gap-5 items-start" data-testid="card-felt-different-prompt">
      <div className="shrink-0"><Plant id={journey.journey_id} stage={3} size={64} /></div>
      <div className="flex-1">
        <p className="text-xs italic text-accent-foreground font-display">{option?.title}</p>
        <p className="mt-1 font-display text-xl">What felt different?</p>
        <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Optional" className={cn(textareaCls, "mt-3 text-sm")} data-testid="input-home-felt-different" />
        <div className="mt-3 flex gap-3">
          <button disabled={!text.trim()} onClick={() => { saveFeltDifferentAnswer(journey.journey_id, text); onDone(); }} className="rounded-full bg-primary text-primary-foreground px-5 py-2 text-sm disabled:opacity-40" data-testid="button-felt-save">Save</button>
          <button onClick={() => { skipFeltDifferentPrompt(journey.journey_id); onDone(); }} className="rounded-full px-4 py-2 text-sm text-muted-foreground hover:text-foreground" data-testid="button-felt-skip">Skip</button>
        </div>
      </div>
    </motion.div>
  );
}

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
  const sky = SKY[skyNow()];
  const skyKey = skyNow();
  const options = getPublishedOptions();

  const letsTalk = () => {
    setFocused(true);
    optionsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="-mt-[60px]">
      <section className="relative overflow-hidden pt-[100px] pb-28" style={{ background: sky.bg }}>
        {(skyKey === "night" || skyKey === "predawn") && (
          <div className="absolute inset-0 pointer-events-none">
            {Array.from({ length: 28 }).map((_, i) => (
              <span key={i} className="twinkle absolute h-[3px] w-[3px] rounded-full bg-[#fff6dc]" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 23) % 45}%`, animationDelay: `${(i % 7) * 0.6}s` }} />
            ))}
          </div>
        )}
        {(skyKey === "day" || skyKey === "dusk") && (
          <div className="absolute right-[12%] top-[90px] h-24 w-24 rounded-full bg-[#fbe3a8]/70 blur-md pointer-events-none" />
        )}
        <div className="relative mx-auto max-w-3xl px-5 text-center">
          {returning && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }} className={cn("font-display italic text-lg", sky.sub)} data-testid="text-welcome-back">
              Welcome back. How is your heart today?
            </motion.p>
          )}
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.1 }} className={cn("mt-4 font-display text-[2.6rem] leading-[1.05] sm:text-6xl font-light", sky.text)}>
            Your Ramadan isn't behind.
            <span className="block italic">Find what's yours today.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.5 }} className={cn("mt-6 text-lg", sky.sub)}>
            Ramadan plans? Beautiful. Ramadan reality?
          </motion.p>
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            onClick={letsTalk}
            data-testid="button-lets-talk"
            className="mt-9 rounded-full bg-primary text-primary-foreground px-9 py-4 text-base font-medium shadow-[0_14px_40px_-14px_rgba(20,50,55,.7)] transition hover:-translate-y-0.5"
          >
            Let's talk
          </motion.button>
        </div>
      </section>

      {feltJourney && (
        <div className="px-5 -mt-12 relative z-10 mb-8">
          <FeltDifferentCard journey={feltJourney} onDone={() => { setFeltJourney(null); setJourneys(loadJourneys()); }} />
        </div>
      )}

      <section className="mx-auto max-w-5xl px-5">
        {journeys.length > 0 && (
          <div className="mb-14">
            <h2 className="font-display text-2xl">Your heart garden</h2>
            <div className="mt-5 flex gap-4 overflow-x-auto pb-3 -mx-5 px-5 snap-x">
              {journeys.map((j, i) => {
                const opt = getOptionById(j.option_id);
                const waiting = j.plant_stage < 3;
                return (
                  <motion.button
                    key={j.journey_id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    onClick={() => navigate(j.plant_stage === 1 ? getResumeRoute(j) : `/plant/${j.journey_id}`)}
                    data-testid={`button-plant-${j.journey_id}`}
                    className="snap-start shrink-0 w-40 rounded-3xl bg-card/70 border border-card-border p-3 text-center transition hover:-translate-y-1 hover:bg-card"
                  >
                    <div className="flex justify-center"><Plant id={j.journey_id} stage={j.plant_stage} size={96} /></div>
                    <p className="mt-2 text-xs leading-snug line-clamp-2">{opt?.title}</p>
                    {waiting && <p className="mt-1 text-[11px] italic text-muted-foreground font-display">Whenever you're ready.</p>}
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        <div ref={optionsRef} className="scroll-mt-6">
          <motion.div animate={focused ? { scale: [1, 1.02, 1] } : {}} transition={{ duration: 1.2 }} className="text-center">
            <h2 className="font-display text-4xl sm:text-5xl font-light" data-testid="text-heavy-prompt">What feels heavy today?</h2>
            <p className="mt-3 text-muted-foreground">You don't need the right words.</p>
          </motion.div>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5">
            {options.map((o, i) => (
              <motion.button
                key={o.option_id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.04, duration: 0.45 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { const j = createJourney(o.option_id); navigate(`/journey/${j.journey_id}/recognise`); }}
                data-testid={`button-option-${o.option_id}`}
                className="group relative overflow-hidden rounded-[1.75rem] border border-card-border bg-card/80 p-4 sm:p-6 text-left min-h-[150px] sm:min-h-[180px] flex flex-col justify-between transition-all duration-500 hover:bg-card hover:shadow-[0_20px_40px_-24px_rgba(90,60,40,.45)]"
              >
                <div className="absolute -right-6 -bottom-8 opacity-50 transition-all duration-700 group-hover:opacity-90 group-hover:-translate-y-2">
                  <Plant id={o.option_id} stage={1} size={92} sway={false} />
                </div>
                <div className="absolute inset-0 girih opacity-60 pointer-events-none" />
                <span className="relative text-[10px] uppercase tracking-[0.2em] text-accent-foreground/80">{o.group}</span>
                <span className="relative mt-6 pr-10 font-display text-[1.05rem] sm:text-xl leading-snug">{o.title}</span>
              </motion.button>
            ))}
          </div>
        </div>

        <div className="mt-16 text-center">
          <button onClick={() => setConfirmOpen(true)} className="text-xs text-muted-foreground/80 underline underline-offset-4 hover:text-foreground" data-testid="button-delete-data">
            Delete my data
          </button>
        </div>
      </section>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="rounded-3xl bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display font-normal text-2xl">Clear your garden?</AlertDialogTitle>
            <AlertDialogDescription>
              Everything you've written here lives only on this device. Clearing it removes every plant and reflection, and it can't be brought back.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full" data-testid="button-cancel-delete">Keep my garden</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-full bg-primary"
              data-testid="button-confirm-delete"
              onClick={() => { deleteAllJourneyData(); setJourneys(loadJourneys()); setFeltJourney(null); }}
            >
              Clear everything
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
