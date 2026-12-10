import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useParams } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import {
  useGetRealignVerse,
  getGetRealignVerseQueryKey,
} from "@workspace/api-client-react";
import { saveRealignStep } from "@/lib/journeyStore";
import {
  MissingJourney,
  PrimaryButton,
  StepFrame,
  textareaCls,
  useJourney,
} from "@/components/Journey";
import { Plant } from "@/components/Plant";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function Realign() {
  const { journeyId = "" } = useParams();
  const [, navigate] = useLocation();
  const { journey, option } = useJourney(journeyId);

  const pickedThought = useMemo(() => {
    if (!journey || !option) return undefined;
    return (
      option.thoughts.find((t) => t.id === journey.thought_id) ??
      option.thoughts.find((t) => t.verse === journey.quran_reference)
    );
  }, [journey, option]);

  const verseReference =
    pickedThought?.verse ??
    journey?.quran_reference ??
    option?.thoughts[0]?.verse ??
    "";
  const realignPrompt = pickedThought?.realign_prompt ?? option?.realign_prompt ?? "";

  const queryParams = useMemo(
    () => ({ reference: verseReference }),
    [verseReference],
  );

  const { data, isLoading } = useGetRealignVerse(queryParams, {
    request: { cache: "no-store" },
    query: {
      enabled: Boolean(verseReference),
      retry: 2,
      queryKey: getGetRealignVerseQueryKey(queryParams),
    },
  });

  const [answer, setAnswer] = useState(journey?.water_answer ?? "");
  const [watering, setWatering] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsPlaying(false);
  }, [data?.audio_url]);

  if (!journey || !option) return <MissingJourney />;
  if (journey.plant_stage === 3) {
    navigate(`/plant/${journeyId}`);
    return null;
  }

  const togglePlay = async () => {
    if (!data?.audio_url) return;
    if (!audioRef.current) {
      const audio = new Audio(data.audio_url);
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

  const submit = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    saveRealignStep(
      journeyId,
      answer,
      data?.reference ?? (verseReference || null),
    );
    setWatering(true);
    setTimeout(() => navigate(`/journey/${journeyId}/rise`), 2600);
  };

  return (
    <StepFrame step="Realign" option={option}>
      <h1 className="mt-2 font-display text-4xl sm:text-5xl font-light">
        Sit with this for a moment
      </h1>

      {isLoading && (
        <div
          className="mt-8 rounded-3xl border border-card-border/80 theme-card p-6 sm:p-8 girih"
          data-testid="card-quran-loading"
        >
          <div className="relative z-10 space-y-3">
            <Skeleton className="h-8 w-3/4 ml-auto" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      )}

      {!isLoading && data && (
        <div
          className="mt-8 rounded-3xl border border-card-border/80 theme-card p-6 sm:p-8 girih"
          data-testid="card-quran"
        >
          <div className="relative z-10">
            {data.arabic && (
              <p
                translate="no"
                dir="rtl"
                lang="ar"
                className="arabic text-2xl sm:text-3xl text-right text-card-foreground"
                data-testid="text-arabic"
              >
                {data.arabic}
              </p>
            )}
            {data.translation_text && (
              <p
                className="mt-5 font-display text-lg leading-relaxed text-card-foreground"
                data-testid="text-translation"
              >
                {data.translation_text}
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="text-sm text-muted-foreground space-y-0.5">
                {data.reference && (
                  <p data-testid="text-reference">Quran {data.reference}</p>
                )}
                {data.translation_name && (
                  <p data-testid="text-translation-name">
                    {data.translation_name}
                  </p>
                )}
              </div>
              {data.audio_url && (
                <button
                  type="button"
                  onClick={togglePlay}
                  data-testid="button-play-recitation"
                  className="inline-flex items-center gap-2 rounded-full border border-border theme-input px-4 py-2 text-sm text-foreground transition hover:opacity-90"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-4 w-4" />
                      Pause recitation
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      Play recitation
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <p
        className="mt-10 font-display text-2xl leading-snug"
        data-testid="text-realign-prompt"
      >
        {realignPrompt}
      </p>
      <textarea
        rows={4}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="Whatever comes..."
        className={cn(textareaCls, "mt-4")}
        data-testid="input-water-answer"
      />
      <div className="mt-8">
        <PrimaryButton
          testId="button-water"
          onClick={submit}
          disabled={watering}
        >
          Water my bud
        </PrimaryButton>
      </div>

      <AnimatePresence>
        {watering && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ backgroundColor: "var(--watering-overlay)" }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center backdrop-blur-sm"
          >
            <div className="relative">
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.span
                  key={i}
                  className="absolute h-2 w-1.5 rounded-full"
                  style={{
                    left: 50 + i * 8,
                    backgroundColor: "var(--water-drop-color)",
                  }}
                  initial={{ y: -40, opacity: 0 }}
                  animate={{ y: 60, opacity: [0, 1, 0] }}
                  transition={{ duration: 1.1, delay: i * 0.18, repeat: 1 }}
                />
              ))}
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ duration: 2 }}
              >
                <Plant id={journeyId} stage={1} size={150} sway={false} />
              </motion.div>
              <motion.div
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.3, duration: 0.9 }}
              >
                <div style={{ backgroundColor: "var(--watering-overlay)" }}>
                  <Plant
                    id={journeyId}
                    stage={2}
                    size={150}
                    sway={false}
                    animateKey="open"
                  />
                </div>
              </motion.div>
            </div>
            <p className="mt-6 font-display text-xl italic text-foreground">
              Your bud is opening
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </StepFrame>
  );
}
