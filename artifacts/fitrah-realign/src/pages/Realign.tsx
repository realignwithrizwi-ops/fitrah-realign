import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useGetQuranReflection, getGetQuranReflectionQueryKey } from "@workspace/api-client-react";
import { saveRealignStep } from "@/lib/journeyStore";
import { MissingJourney, PrimaryButton, StepFrame, textareaCls, useJourney } from "@/components/Journey";
import { Plant } from "@/components/Plant";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function Realign() {
  const { journeyId = "" } = useParams();
  const [, navigate] = useLocation();
  const { journey, option } = useJourney(journeyId);
  const optionId = option?.option_id ?? "";
  const { data, isLoading, isError, refetch } = useGetQuranReflection(optionId, {
    query: { enabled: !!optionId, queryKey: getGetQuranReflectionQueryKey(optionId) },
  });
  const [answer, setAnswer] = useState(journey?.water_answer ?? "");
  const [tafsirOpen, setTafsirOpen] = useState(false);
  const [watering, setWatering] = useState(false);

  if (!journey || !option) return <MissingJourney />;
  if (journey.plant_stage === 3) { navigate(`/plant/${journeyId}`); return null; }

  const showVerse = data && (data.status === "live" || data.status === "fallback");

  const submit = () => {
    saveRealignStep(journeyId, answer, showVerse ? data.reference : null);
    setWatering(true);
    setTimeout(() => navigate(`/journey/${journeyId}/rise`), 2600);
  };

  return (
    <StepFrame step="Realign" option={option}>
      <h1 className="mt-2 font-display text-4xl sm:text-5xl font-light">Sit with this for a moment</h1>

      <div className="mt-8 rounded-3xl border border-card-border bg-card/85 p-6 sm:p-8 girih" data-testid="card-quran">
        {isLoading && (
          <div className="space-y-3">
            <Skeleton className="h-8 w-3/4 ml-auto" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        )}
        {isError && (
          <div className="text-center py-4">
            <p className="text-muted-foreground">The reflection couldn't load just now.</p>
            <button onClick={() => refetch()} className="mt-3 text-sm underline underline-offset-4" data-testid="button-retry-quran">Try again</button>
          </div>
        )}
        {data?.status === "pending_confirmation" && (
          <div className="text-center py-6" data-testid="panel-quran-pending">
            <svg viewBox="0 0 40 40" className="mx-auto h-10 w-10 text-accent-foreground/60"><path d="M20 3 24 16 37 20 24 24 20 37 16 24 3 20 16 16Z" fill="none" stroke="currentColor" /></svg>
            <p className="mt-4 font-display text-xl">A space kept for the Quran</p>
            <p className="mt-2 text-muted-foreground leading-relaxed max-w-md mx-auto">
              The confirmed Quran reflection, translation, and tafsir for this theme will appear here once confirmed.
            </p>
          </div>
        )}
        {showVerse && (
          <div>
            {data.arabic_text && (
              <p translate="no" dir="rtl" lang="ar" className="arabic text-2xl sm:text-3xl text-right" data-testid="text-arabic">
                {data.arabic_text}
              </p>
            )}
            {data.translation_text && <p className="mt-5 font-display text-lg leading-relaxed" data-testid="text-translation">{data.translation_text}</p>}
            <div className="mt-4 text-sm text-muted-foreground space-y-0.5">
              {data.reference && <p data-testid="text-reference">{data.reference}</p>}
              {data.translation_name && <p>{data.translation_name}</p>}
              {data.source_label && <p className="text-xs">{data.source_label}</p>}
            </div>
            {data.tafsir_text && (
              <div className="mt-5 border-t border-border pt-4">
                <button onClick={() => setTafsirOpen((o) => !o)} className="flex items-center gap-2 text-sm font-medium" data-testid="button-toggle-tafsir">
                  Tafsir{data.tafsir_name ? ` · ${data.tafsir_name}` : ""}
                  <ChevronDown className={cn("h-4 w-4 transition-transform duration-300", tafsirOpen && "rotate-180")} />
                </button>
                <AnimatePresence>
                  {tafsirOpen && (
                    <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mt-3 text-sm leading-relaxed text-foreground/80 whitespace-pre-line" data-testid="text-tafsir">
                      {data.tafsir_text}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}
      </div>

      <p className="mt-10 font-display text-2xl leading-snug" data-testid="text-realign-prompt">{option.realign_prompt}</p>
      <textarea rows={4} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Whatever comes..." className={cn(textareaCls, "mt-4")} data-testid="input-water-answer" />
      <div className="mt-8">
        <PrimaryButton testId="button-water" onClick={submit} disabled={watering}>Water my bud</PrimaryButton>
      </div>

      <AnimatePresence>
        {watering && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-background/90 backdrop-blur-sm">
            <div className="relative">
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.span
                  key={i}
                  className="absolute h-2 w-1.5 rounded-full bg-[#8fb8c4]"
                  style={{ left: 50 + i * 8 }}
                  initial={{ y: -40, opacity: 0 }}
                  animate={{ y: 60, opacity: [0, 1, 0] }}
                  transition={{ duration: 1.1, delay: i * 0.18, repeat: 1 }}
                />
              ))}
              <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} transition={{ duration: 2 }}>
                <Plant id={journeyId} stage={1} size={150} sway={false} />
              </motion.div>
              <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3, duration: 0.9 }}>
                <div className="bg-background"><Plant id={journeyId} stage={2} size={150} sway={false} animateKey="open" /></div>
              </motion.div>
            </div>
            <p className="mt-6 font-display text-xl italic">Your bud is opening</p>
          </motion.div>
        )}
      </AnimatePresence>
    </StepFrame>
  );
}
