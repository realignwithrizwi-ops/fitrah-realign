import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "wouter";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Maximize2, Pause, Play, X } from "lucide-react";
import {
  useGetRealignVerse,
  getGetRealignVerseQueryKey,
} from "@workspace/api-client-react";
import {
  getActiveShiftDisplay,
  getRemainingShifts,
  getResumeRoute,
  markShiftNotYet,
  type JourneyRecord,
} from "@/lib/journeyStore";
import { getOptionById } from "@/data/content";
import { useTimeTheme, type TimeTheme } from "@/lib/theme";
import { Plant } from "@/components/Plant";
import { PrimaryButton } from "@/components/Journey";
import { NotYetFlow } from "@/components/NotYetFlow";
import { DidntWorkFlow } from "@/components/DidntWorkFlow";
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

type KeepsakeKind =
  | "feeling"
  | "thought"
  | "verse"
  | "ownWords"
  | "shift"
  | "feltDifferent";

interface KeepsakeItem {
  id: KeepsakeKind;
  label: string;
  isLarge?: boolean;
  tintIndex: number;
}

interface MemoryPalette {
  skyStops: [string, string, string, string];
  hillBack: string;
  hillMid: string;
  hillFront: string;
  soilTop: string;
  soilBottom: string;
  vineStroke: string;
  leafFill: string;
  patternStroke: string;
  moteColor: string;
  showStars: boolean;
  showCrescent: boolean;
  showSun: boolean;
  titleColor: string;
  closeBtnCls: string;
  cardTints: Array<{ bg: string; border: string }>;
  cardText: string;
  cardMuted: string;
  tagBg: string;
  tagText: string;
  shadow: string;
}

const MEMORY_PALETTES: Record<TimeTheme, MemoryPalette> = {
  morning: {
    skyStops: ["#f2cfc4", "#f8ddd1", "#fcebd9", "#fdf5eb"],
    hillBack: "#d4c8be",
    hillMid: "#a6bea8",
    hillFront: "#7fa086",
    soilTop: "#836957",
    soilBottom: "#675142",
    vineStroke: "#5e7f67",
    leafFill: "#75977d",
    patternStroke: "#8e5f4b",
    moteColor: "#fff8e8",
    showStars: false,
    showCrescent: false,
    showSun: true,
    titleColor: "text-[#243b2d]",
    closeBtnCls:
      "bg-[#fff9f2]/85 text-[#243b2d] border-[#c8b2a2]/60 hover:bg-[#fff9f2]",
    cardTints: [
      { bg: "rgba(254, 249, 241, 0.93)", border: "rgba(196, 174, 155, 0.52)" }, // warm cream
      { bg: "rgba(250, 238, 234, 0.93)", border: "rgba(204, 166, 158, 0.52)" }, // dusty blush
      { bg: "rgba(241, 247, 241, 0.93)", border: "rgba(154, 182, 160, 0.52)" }, // muted sage
      { bg: "rgba(244, 240, 248, 0.93)", border: "rgba(182, 166, 198, 0.5)" }, // soft lavender
    ],
    cardText: "text-[#213328]",
    cardMuted: "text-[#54463c]",
    tagBg: "bg-[#e7efe8] border-[#b7ccb9]",
    tagText: "text-[#243b2d]",
    shadow: "0 18px 38px -22px rgba(56, 38, 28, 0.24)",
  },
  afternoon: {
    skyStops: ["#f5e8bf", "#f8eed0", "#faf3df", "#f9f4e6"],
    hillBack: "#cdd0b6",
    hillMid: "#a8b38f",
    hillFront: "#7d926c",
    soilTop: "#7f6c54",
    soilBottom: "#64533f",
    vineStroke: "#5f7651",
    leafFill: "#7c946b",
    patternStroke: "#6d663f",
    moteColor: "#fff9dc",
    showStars: false,
    showCrescent: false,
    showSun: true,
    titleColor: "text-[#1f3a2c]",
    closeBtnCls:
      "bg-[#fdf9ee]/88 text-[#1f3a2c] border-[#c7be9e]/65 hover:bg-[#fdf9ee]",
    cardTints: [
      { bg: "rgba(253, 249, 238, 0.94)", border: "rgba(194, 184, 148, 0.55)" }, // warm cream
      { bg: "rgba(244, 247, 237, 0.94)", border: "rgba(164, 179, 142, 0.55)" }, // muted sage
      { bg: "rgba(251, 242, 234, 0.94)", border: "rgba(202, 172, 152, 0.52)" }, // dusty blush
      { bg: "rgba(245, 242, 248, 0.94)", border: "rgba(180, 168, 194, 0.5)" }, // soft lavender
    ],
    cardText: "text-[#1e3528]",
    cardMuted: "text-[#4e4936]",
    tagBg: "bg-[#eaeee0] border-[#bec7a8]",
    tagText: "text-[#1f3a2c]",
    shadow: "0 18px 38px -22px rgba(62, 54, 30, 0.22)",
  },
  evening: {
    skyStops: ["#544266", "#8c596e", "#c4776e", "#e8b087"],
    hillBack: "#6d4e66",
    hillMid: "#5b4c5e",
    hillFront: "#485452",
    soilTop: "#5f493e",
    soilBottom: "#46352d",
    vineStroke: "#c7a38c",
    leafFill: "#8ea08d",
    patternStroke: "#fff0de",
    moteColor: "#ffe0a8",
    showStars: false,
    showCrescent: false,
    showSun: false,
    titleColor: "text-[#fff4ea]",
    closeBtnCls:
      "bg-[#3d293e]/80 text-[#fff4ea] border-[#e6be9e]/45 hover:bg-[#3d293e]",
    cardTints: [
      { bg: "rgba(253, 245, 238, 0.93)", border: "rgba(218, 178, 154, 0.62)" }, // warm cream
      { bg: "rgba(250, 237, 236, 0.93)", border: "rgba(210, 158, 162, 0.58)" }, // dusty blush
      { bg: "rgba(244, 239, 248, 0.93)", border: "rgba(182, 156, 198, 0.55)" }, // soft lavender
      { bg: "rgba(240, 245, 241, 0.93)", border: "rgba(154, 176, 164, 0.55)" }, // muted sage
    ],
    cardText: "text-[#2b1e29]",
    cardMuted: "text-[#5c4352]",
    tagBg: "bg-[#f2e4e4] border-[#d3b2b6]",
    tagText: "text-[#382334]",
    shadow: "0 20px 42px -20px rgba(34, 18, 34, 0.42)",
  },
  night: {
    skyStops: ["#081124", "#101e3c", "#182b52", "#223862"],
    hillBack: "#182746",
    hillMid: "#193048",
    hillFront: "#1d3840",
    soilTop: "#332c2d",
    soilBottom: "#231e21",
    vineStroke: "#c9ae74",
    leafFill: "#6b8f7a",
    patternStroke: "#e6c886",
    moteColor: "#f8e09e",
    showStars: true,
    showCrescent: true,
    showSun: false,
    titleColor: "text-[#f7eedb]",
    closeBtnCls:
      "bg-[#132242]/88 text-[#f7eedb] border-[#d9bc7a]/45 hover:bg-[#192c54]",
    cardTints: [
      { bg: "rgba(20, 34, 62, 0.9)", border: "rgba(218, 188, 122, 0.34)" }, // midnight cream-gold
      { bg: "rgba(32, 32, 60, 0.9)", border: "rgba(190, 168, 212, 0.34)" }, // twilight lavender
      { bg: "rgba(20, 42, 52, 0.9)", border: "rgba(148, 188, 166, 0.34)" }, // deep sage
      { bg: "rgba(38, 30, 50, 0.9)", border: "rgba(214, 164, 164, 0.34)" }, // night blush
    ],
    cardText: "text-[#f6eedc]",
    cardMuted: "text-[#d5c8ae]",
    tagBg: "bg-[#22355c] border-[#bfa46d]/45",
    tagText: "text-[#f6eedc]",
    shadow: "0 22px 46px -22px rgba(3, 8, 20, 0.72)",
  },
};

// Gently irregular, petal-inspired organic border radii
const PETAL_RADII = [
  "24px 32px 26px 30px / 28px 22px 30px 24px",
  "30px 22px 28px 24px / 22px 30px 24px 28px",
  "26px 30px 22px 32px / 30px 24px 28px 22px",
  "32px 26px 30px 22px / 24px 28px 22px 30px",
  "22px 28px 32px 26px / 26px 22px 30px 28px",
  "28px 24px 26px 32px / 24px 30px 26px 22px",
];

function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const NIGHT_STARS = [
  { x: 10, y: 12, r: 1.3, d: "0s" },
  { x: 24, y: 8, r: 1.1, d: "1.1s" },
  { x: 38, y: 15, r: 1.4, d: "2.2s" },
  { x: 64, y: 10, r: 1.2, d: "0.7s" },
  { x: 78, y: 18, r: 1.1, d: "1.9s" },
  { x: 89, y: 12, r: 1.4, d: "2.8s" },
  { x: 16, y: 26, r: 1.0, d: "1.5s" },
  { x: 83, y: 28, r: 1.1, d: "0.4s" },
];

const LIGHT_MOTES = [
  { cx: 18, cy: 36, r: 2.2, delay: "0s", dur: "8s" },
  { cx: 76, cy: 32, r: 2.0, delay: "1.8s", dur: "9.2s" },
  { cx: 34, cy: 52, r: 1.8, delay: "3.1s", dur: "7.8s" },
  { cx: 66, cy: 48, r: 2.1, delay: "2.4s", dur: "8.8s" },
];

/**
 * Full-screen Memory Garden scene opened when tapping any plant.
 * Preserves all existing data, statuses, check-in logic, and bloom interactions.
 */
export function PlantSheet({
  journey,
  onClose,
  onUpdated,
  onStartBloom,
}: PlantSheetProps) {
  const [, navigate] = useLocation();
  const prefersReduced = Boolean(useReducedMotion());
  const { theme } = useTimeTheme();
  const palette = MEMORY_PALETTES[theme];
  const uid = useId().replace(/:/g, "");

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

  const [notYetFlowOpen, setNotYetFlowOpen] = useState(false);
  const [triedFlowOpen, setTriedFlowOpen] = useState(false);
  const [didntWorkOpen, setDidntWorkOpen] = useState(false);
  const [expandedKind, setExpandedKind] = useState<KeepsakeKind | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setNotYetFlowOpen(false);
    setTriedFlowOpen(false);
    setDidntWorkOpen(false);
    setExpandedKind(null);
  }, [journey?.journey_id]);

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

  // Close expanded keepsake or scene on Escape; lock body scroll while open
  useEffect(() => {
    if (!journey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (expandedKind) setExpandedKind(null);
        else onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [journey, expandedKind, onClose]);

  const togglePlay = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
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
  const shift = journey ? getActiveShiftDisplay(journey) : null;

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
  const eligibleForCheckin = Boolean(
    journey && shift && !unfinished && !grown && !exhausted,
  );

  const hasFeelingNote = Boolean(journey?.feeling_note?.trim());
  const hasQuestionAnswer = Boolean(journey?.question_answer?.trim());
  const hasWaterAnswer = Boolean(journey?.water_answer?.trim());
  const hasOwnWords = hasFeelingNote || hasQuestionAnswer || hasWaterAnswer;

  const savedChips = journey?.felt_different_chips ?? [];
  const hasFeltDifferent =
    grown &&
    (savedChips.length > 0 || Boolean(journey?.felt_different_answer?.trim()));

  // Ordered keepsakes strictly matching spec:
  // 1. How it felt, 2. Thought, 3. Verse (largest), 4. In her own words (if written),
  // 5. The shift I tried, 6. What felt different (grown only, read-only)
  const keepsakes = useMemo<KeepsakeItem[]>(() => {
    if (!journey) return [];
    const list: KeepsakeItem[] = [];
    if (feeling) {
      list.push({ id: "feeling", label: "How it felt", tintIndex: 1 });
    }
    if (thought) {
      list.push({
        id: "thought",
        label: "The thought closest to mine",
        tintIndex: 3,
      });
    }
    if (verseReference) {
      list.push({
        id: "verse",
        label: "The verse",
        isLarge: true,
        tintIndex: 0,
      });
    }
    if (hasOwnWords) {
      list.push({ id: "ownWords", label: "My reflection", tintIndex: 2 });
    }
    if (shift) {
      list.push({
        id: "shift",
        label: grown ? "The shift I tried" : "The shift I chose",
        tintIndex: 1,
      });
    }
    if (hasFeltDifferent) {
      list.push({
        id: "feltDifferent",
        label: "What felt different",
        tintIndex: 2,
      });
    }
    return list;
  }, [
    journey,
    feeling,
    thought,
    verseReference,
    hasOwnWords,
    shift,
    grown,
    hasFeltDifferent,
  ]);

  // Deterministic organic offsets derived from journey_id for desktop constellation
  const seed = journey ? hashSeed(journey.journey_id) : 0;
  const getOrganicOffset = (idx: number) => {
    const raw = (seed >>> ((idx * 5) % 20)) & 0x1f;
    const xJitter = ((raw % 5) - 2) * 5; // -10px .. +10px
    const yJitter = (((raw >> 2) % 5) - 2) * 4; // -8px .. +8px
    return { xJitter, yJitter };
  };

  // Split keepsakes cleanly into balanced left & right columns around the central flower on desktop
  const leftIds = new Set<KeepsakeKind>(["feeling", "thought", "ownWords"]);
  const desktopLeft = keepsakes.filter((k) => leftIds.has(k.id));
  const desktopRight = keepsakes.filter((k) => !leftIds.has(k.id));

  const renderKeepsakeBody = (kind: KeepsakeKind, expanded = false) => {
    if (!journey || !option) return null;

    switch (kind) {
      case "feeling":
        return (
          <p
            className={cn(
              "font-display leading-snug",
              expanded ? "text-2xl sm:text-3xl" : "text-xl sm:text-[1.35rem]",
              palette.cardText,
            )}
          >
            {feeling?.label}
          </p>
        );

      case "thought":
        return (
          <blockquote
            className={cn(
              "border-l-2 border-primary/45 pl-4 font-display italic leading-relaxed",
              expanded ? "text-xl sm:text-2xl" : "text-base sm:text-lg",
              palette.cardText,
            )}
            data-testid="plant-sheet-thought"
          >
            "{thought?.text}"
          </blockquote>
        );

      case "verse":
        if (verseLoading) {
          return (
            <div className="space-y-3" data-testid="plant-sheet-quran-loading">
              <Skeleton className="h-7 w-3/4 ml-auto" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          );
        }
        if (!verseData) return null;
        return (
          <div data-testid="plant-sheet-quran">
            {verseData.arabic && (
              <p
                translate="no"
                dir="rtl"
                lang="ar"
                className={cn(
                  "arabic text-right leading-[2.05]",
                  expanded ? "text-3xl sm:text-4xl" : "text-2xl sm:text-[1.75rem]",
                  palette.cardText,
                )}
                data-testid="sheet-text-arabic"
              >
                {verseData.arabic}
              </p>
            )}
            {verseData.translation_text && (
              <p
                className={cn(
                  "mt-4 font-display leading-relaxed",
                  expanded ? "text-lg sm:text-xl" : "text-base sm:text-lg",
                  palette.cardText,
                )}
                data-testid="sheet-text-translation"
              >
                {verseData.translation_text}
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className={cn("text-sm space-y-0.5", palette.cardMuted)}>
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
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm transition hover:opacity-90 cursor-pointer",
                    palette.tagBg,
                    palette.tagText,
                  )}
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
        );

      case "ownWords":
        return (
          <div className="space-y-4" data-testid="plant-sheet-own-words">
            {hasFeelingNote && (
              <div>
                <p className={cn("text-xs uppercase tracking-[0.14em]", palette.cardMuted)}>
                  {feeling ? `How it felt · ${feeling.label}` : "How it felt"}
                </p>
                <p className={cn("mt-1.5 text-base leading-relaxed italic", palette.cardText)}>
                  "{journey.feeling_note}"
                </p>
              </div>
            )}
            {hasQuestionAnswer && (
              <div>
                <p className={cn("text-xs uppercase tracking-[0.14em]", palette.cardMuted)}>
                  {option.question}
                </p>
                <p className={cn("mt-1.5 text-base leading-relaxed", palette.cardText)}>
                  {journey.question_answer}
                </p>
              </div>
            )}
            {hasWaterAnswer && (
              <div>
                <p className={cn("text-xs uppercase tracking-[0.14em]", palette.cardMuted)}>
                  {thought?.realign_prompt ?? option.realign_prompt}
                </p>
                <p className={cn("mt-1.5 text-base leading-relaxed", palette.cardText)}>
                  {journey.water_answer}
                </p>
              </div>
            )}
          </div>
        );

      case "shift":
        return (
          <div data-testid="plant-sheet-shift">
            {shift?.moment && (
              <p className={cn("text-xs uppercase tracking-[0.16em]", palette.cardMuted)}>
                {shift.moment}
              </p>
            )}
            <p
              className={cn(
                "mt-1.5 font-display leading-snug",
                expanded ? "text-xl sm:text-2xl" : "text-base sm:text-lg",
                palette.cardText,
              )}
            >
              {shift?.text}
            </p>
          </div>
        );

      case "feltDifferent":
        return (
          <div className="space-y-3" data-testid="plant-sheet-felt-different">
            {savedChips.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {savedChips.map((chip) => (
                  <span
                    key={chip}
                    className={cn(
                      "rounded-full border px-3.5 py-1 text-sm",
                      palette.tagBg,
                      palette.tagText,
                    )}
                  >
                    {chip}
                  </span>
                ))}
              </div>
            )}
            {journey.felt_different_answer?.trim() && (
              <p className={cn("text-base leading-relaxed", palette.cardText)}>
                {journey.felt_different_answer}
              </p>
            )}
          </div>
        );
    }
  };

  const renderKeepsakeCard = (
    item: KeepsakeItem,
    orderIndex: number,
    mode: "desktop" | "mobile",
  ) => {
    const tint = palette.cardTints[item.tintIndex % palette.cardTints.length];
    const radius = PETAL_RADII[(orderIndex + (seed % 3)) % PETAL_RADII.length];
    const { xJitter, yJitter } = getOrganicOffset(orderIndex);
    const delaySec = prefersReduced ? 0 : orderIndex * 0.3;
    const floatDuration = 5.6 + (orderIndex % 3) * 1.1;

    return (
      <motion.div
        key={item.id}
        initial={
          prefersReduced
            ? { opacity: 0 }
            : mode === "desktop"
              ? { opacity: 0, y: 14, scale: 0.97 }
              : { opacity: 0, y: 18 }
        }
        animate={
          mode === "desktop" ? { opacity: 1, y: 0, scale: 1 } : undefined
        }
        whileInView={mode === "mobile" ? { opacity: 1, y: 0 } : undefined}
        viewport={mode === "mobile" ? { once: true, amount: 0.15 } : undefined}
        transition={{
          duration: prefersReduced ? 0.35 : 0.65,
          delay: mode === "desktop" ? delaySec : prefersReduced ? 0 : 0.08,
          ease: [0.22, 1, 0.36, 1],
        }}
        style={
          mode === "desktop"
            ? { transform: `translate(${xJitter}px, ${yJitter}px)` }
            : undefined
        }
      >
        <div
          role="button"
          tabIndex={0}
          onClick={() => setExpandedKind(item.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setExpandedKind(item.id);
            }
          }}
          aria-label={`${item.label} — tap to read comfortably`}
          data-testid={`keepsake-${item.id}`}
          className={cn(
            "keepsake-paper group w-full text-left transition-shadow duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
            !prefersReduced && "keepsake-float",
            item.isLarge ? "p-6 sm:p-7" : "p-5 sm:p-6",
          )}
          style={{
            backgroundColor: tint.bg,
            border: `1px solid ${tint.border}`,
            borderRadius: radius,
            boxShadow: palette.shadow,
            animationDuration: `${floatDuration}s`,
            animationDelay: `${orderIndex * 0.45}s`,
          }}
        >
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <p
                className={cn(
                  "text-xs uppercase tracking-[0.16em] font-medium",
                  palette.cardMuted,
                )}
              >
                {item.label}
              </p>
              <Maximize2
                className={cn(
                  "h-3.5 w-3.5 opacity-45 group-hover:opacity-85 transition shrink-0",
                  palette.cardMuted,
                )}
                aria-hidden
              />
            </div>
            {renderKeepsakeBody(item.id, false)}
          </div>
        </div>
      </motion.div>
    );
  };

  // Additional keepsake near the soil for unfinished / eligible check-in / exhausted plants
  const renderSoilKeepsake = () => {
    if (!journey) return null;
    if (!unfinished && !eligibleForCheckin && !exhausted) return null;

    const tint = palette.cardTints[0];
    return (
      <motion.div
        initial={{ opacity: 0, y: prefersReduced ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: prefersReduced ? 0.35 : 0.65,
          delay: prefersReduced ? 0 : Math.min(keepsakes.length * 0.3, 1.5),
        }}
        className="mx-auto w-full max-w-xl"
      >
        <div
          className="keepsake-paper p-5 sm:p-6"
          style={{
            backgroundColor: tint.bg,
            border: `1px solid ${tint.border}`,
            borderRadius: PETAL_RADII[4],
            boxShadow: palette.shadow,
          }}
          data-testid="keepsake-soil-action"
        >
          <div className="relative z-10">
            {unfinished && (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className={cn("font-display italic text-lg", palette.cardMuted)}>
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
                className={cn("text-center font-display text-lg", palette.cardMuted)}
                data-testid="text-no-shifts"
              >
                These may not fit today. Whenever you're ready.
              </p>
            )}

            {eligibleForCheckin && (
              <div className="space-y-3">
                {triedFlowOpen ? (
                  <FeltDifferentForm
                    onSubmit={(chips, answer, origin) => {
                      setTriedFlowOpen(false);
                      onStartBloom(journey.journey_id, chips, answer, origin);
                    }}
                  />
                ) : notYetFlowOpen ? (
                  <NotYetFlow
                    onComplete={(reasons) => {
                      markShiftNotYet(journey.journey_id, reasons);
                      setNotYetFlowOpen(false);
                      onUpdated();
                      onClose();
                    }}
                  />
                ) : didntWorkOpen && getRemainingShifts(journey).length > 0 ? (
                  <DidntWorkFlow
                    journey={journey}
                    onShowAnotherShift={() => {
                      setDidntWorkOpen(false);
                      onClose();
                      navigate(`/journey/${journey.journey_id}/rise?mode=another`);
                    }}
                    onCustomShiftPlanted={() => {
                      setDidntWorkOpen(false);
                      onUpdated();
                      onClose();
                      navigate(`/journey/${journey.journey_id}/planted?mode=new-shift`);
                    }}
                  />
                ) : (
                  <>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p
                        className={cn("text-base font-display italic", palette.cardText)}
                        data-testid="text-how-is-it-going"
                      >
                        How is it going?
                      </p>
                      <p
                        className={cn("text-sm", palette.cardMuted)}
                        data-testid="text-checkin-status-note"
                      >
                        {journey.next_checkin_at &&
                        Date.now() >= new Date(journey.next_checkin_at).getTime()
                          ? "Ready to check in"
                          : "Check in tomorrow"}
                      </p>
                    </div>
                    <div
                      className="grid gap-2.5 sm:grid-cols-3 pt-1"
                      data-testid="plant-sheet-checkin-answers"
                    >
                      <button
                        type="button"
                        onClick={() => setTriedFlowOpen(true)}
                        className="rounded-full border border-input theme-card theme-card-interactive text-card-foreground py-2.5 px-4 text-sm sm:text-base transition cursor-pointer"
                        data-testid="button-tried"
                      >
                        I tried it
                      </button>
                      <button
                        type="button"
                        onClick={() => setNotYetFlowOpen(true)}
                        className="rounded-full border border-input theme-card theme-card-interactive text-card-foreground py-2.5 px-4 text-sm sm:text-base transition cursor-pointer"
                        data-testid="button-not-yet"
                      >
                        Not yet
                      </button>
                      <button
                        type="button"
                        onClick={() => setDidntWorkOpen(true)}
                        className="rounded-full border border-input theme-card theme-card-interactive text-card-foreground py-2.5 px-4 text-sm sm:text-base transition cursor-pointer"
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
        </div>
      </motion.div>
    );
  };

  const skyGradId = `mg-sky-${uid}`;
  const soilGradId = `mg-soil-${uid}`;
  const starPatId = `mg-pat-${uid}`;
  const sunGlowId = `mg-sun-${uid}`;
  const crescentMaskId = `mg-cresc-${uid}`;

  const expandedItem = expandedKind
    ? keepsakes.find((k) => k.id === expandedKind)
    : undefined;

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {journey && option && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.2 : 0.4 }}
          className="fixed inset-0 z-[100] overflow-y-auto overflow-x-hidden"
          role="dialog"
          aria-modal="true"
          aria-label={`Memory Garden — ${option.title}`}
          data-testid="plant-sheet-overlay"
        >
          {/* Fixed full-screen illustrated garden backdrop */}
          <div className="fixed inset-0 pointer-events-none" aria-hidden>
            <svg
              viewBox="0 0 1440 900"
              preserveAspectRatio="xMidYMax slice"
              className="h-full w-full"
            >
              <defs>
                <linearGradient id={skyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={palette.skyStops[0]} />
                  <stop offset="36%" stopColor={palette.skyStops[1]} />
                  <stop offset="70%" stopColor={palette.skyStops[2]} />
                  <stop offset="100%" stopColor={palette.skyStops[3]} />
                </linearGradient>
                <linearGradient id={soilGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={palette.soilTop} />
                  <stop offset="100%" stopColor={palette.soilBottom} />
                </linearGradient>
                <pattern
                  id={starPatId}
                  width="64"
                  height="64"
                  patternUnits="userSpaceOnUse"
                >
                  <g
                    fill="none"
                    stroke={palette.patternStroke}
                    strokeWidth="0.8"
                    strokeOpacity="0.065"
                  >
                    <path d="M32 6 38 26 58 32 38 38 32 58 26 38 6 32 26 26 Z" />
                    <rect
                      x="20"
                      y="20"
                      width="24"
                      height="24"
                      transform="rotate(45 32 32)"
                    />
                  </g>
                </pattern>
                <radialGradient id={sunGlowId} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fff4d2" stopOpacity="0.82" />
                  <stop offset="55%" stopColor="#fbe2a8" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#fbe2a8" stopOpacity="0" />
                </radialGradient>
                <mask id={crescentMaskId}>
                  <rect width="1440" height="900" fill="white" />
                  <circle cx="736" cy="96" r="24" fill="black" />
                </mask>
              </defs>

              {/* Sky + subtle geometric tessellation */}
              <rect width="1440" height="900" fill={`url(#${skyGradId})`} />
              <rect width="1440" height="720" fill={`url(#${starPatId})`} />

              {palette.showSun && (
                <circle cx="720" cy="135" r="145" fill={`url(#${sunGlowId})`} />
              )}

              {palette.showCrescent && (
                <g>
                  <circle
                    cx="720"
                    cy="108"
                    r="68"
                    fill={`url(#${sunGlowId})`}
                    opacity="0.42"
                  />
                  <circle
                    cx="720"
                    cy="108"
                    r="26"
                    fill="#fdf2d6"
                    opacity="0.92"
                    mask={`url(#${crescentMaskId})`}
                  />
                </g>
              )}

              {palette.showStars &&
                NIGHT_STARS.map((s, idx) => (
                  <circle
                    key={idx}
                    cx={s.x * 14.4}
                    cy={s.y * 9}
                    r={s.r}
                    fill="#fff7e2"
                    className={prefersReduced ? undefined : "twinkle"}
                    style={prefersReduced ? undefined : { animationDelay: s.d }}
                    opacity="0.82"
                  />
                ))}

              {LIGHT_MOTES.map((m, idx) => (
                <circle
                  key={idx}
                  cx={m.cx * 14.4}
                  cy={m.cy * 9}
                  r={m.r}
                  fill={palette.moteColor}
                  opacity="0.52"
                  className={prefersReduced ? undefined : "mote-drift"}
                  style={
                    prefersReduced
                      ? undefined
                      : { animationDelay: m.delay, animationDuration: m.dur }
                  }
                />
              ))}

              {/* Layered hills */}
              <path
                d="M0 640 Q 320 555 700 610 T 1440 585 L 1440 900 L 0 900 Z"
                fill={palette.hillBack}
                opacity="0.58"
              />
              <path
                d="M0 685 Q 380 618 760 662 T 1440 640 L 1440 900 L 0 900 Z"
                fill={palette.hillMid}
                opacity="0.78"
              />
              <path
                d="M0 735 Q 420 688 860 722 T 1440 704 L 1440 900 L 0 900 Z"
                fill={palette.hillFront}
                opacity="0.9"
              />
              {/* Warm earth soil bed */}
              <path
                d="M0 778 Q 480 758 960 776 T 1440 766 L 1440 900 L 0 900 Z"
                fill={`url(#${soilGradId})`}
              />
            </svg>
          </div>

          {/* Foreground scrollable Memory Garden content */}
          <div
            className="relative z-10 min-h-dvh flex flex-col px-4 sm:px-8 pt-5 pb-14"
            data-testid="plant-sheet-card"
          >
            {/* Top header bar with title and Close button */}
            <div className="mx-auto w-full max-w-6xl flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p
                  className={cn(
                    "font-display text-xl sm:text-2xl font-light leading-snug",
                    palette.titleColor,
                  )}
                  data-testid="plant-sheet-title"
                >
                  {option.title}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Return to garden"
                data-testid="button-close-plant-sheet"
                className={cn(
                  "shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition cursor-pointer backdrop-blur-sm",
                  palette.closeBtnCls,
                )}
              >
                <X className="h-4 w-4" />
                <span className="hidden sm:inline">Back to garden</span>
              </button>
            </div>

            {/* DESKTOP (>= 1024px): Organic constellation around the centred swaying flower */}
            <div className="hidden lg:flex lg:flex-col lg:flex-1 lg:justify-center mx-auto w-full max-w-6xl mt-6">
              <div className="relative grid grid-cols-[minmax(0,1fr)_240px_minmax(0,1fr)] gap-7 items-center">
                {/* Thin curved botanical vines connecting keepsakes visually to the central flower */}
                <svg
                  viewBox="0 0 1100 540"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full z-0"
                  aria-hidden
                >
                  <g
                    fill="none"
                    stroke={palette.vineStroke}
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    opacity="0.48"
                  >
                    <path d="M550 285 C 470 250, 420 155, 345 120" />
                    <path d="M550 305 C 475 305, 420 290, 345 280" />
                    <path d="M550 330 C 480 375, 425 415, 345 435" />
                    <path d="M550 285 C 630 245, 680 150, 755 125" />
                    <path d="M550 315 C 630 335, 680 385, 755 410" />
                  </g>
                  <g fill={palette.leafFill} opacity="0.58">
                    <ellipse cx="442" cy="190" rx="6" ry="2.8" transform="rotate(-34 442 190)" />
                    <ellipse cx="455" cy="296" rx="5.5" ry="2.5" transform="rotate(14 455 296)" />
                    <ellipse cx="652" cy="192" rx="6" ry="2.8" transform="rotate(30 652 192)" />
                    <ellipse cx="648" cy="356" rx="5.5" ry="2.5" transform="rotate(-24 648 356)" />
                  </g>
                </svg>

                {/* Left keepsakes */}
                <div className="relative z-10 flex flex-col gap-6">
                  {desktopLeft.map((item) => {
                    const idx = keepsakes.findIndex((k) => k.id === item.id);
                    return renderKeepsakeCard(item, idx, "desktop");
                  })}
                </div>

                {/* Central focal flower */}
                <div className="relative z-10 flex flex-col items-center justify-center py-6">
                  <div className="relative flex flex-col items-center">
                    <Plant
                      id={journey.journey_id}
                      stage={journey.plant_stage}
                      size={215}
                      sway
                    />
                    <div
                      aria-hidden
                      className="h-3 w-36 -mt-3 rounded-full bg-black/25 blur-sm"
                    />
                  </div>
                </div>

                {/* Right keepsakes (includes the larger Verse keepsake) */}
                <div className="relative z-10 flex flex-col gap-6">
                  {desktopRight.map((item) => {
                    const idx = keepsakes.findIndex((k) => k.id === item.id);
                    return renderKeepsakeCard(item, idx, "desktop");
                  })}
                </div>
              </div>

              {/* Near the soil: check-in / resume keepsake if plant has not grown yet */}
              {(unfinished || eligibleForCheckin || exhausted) && (
                <div className="mt-8 relative z-10">{renderSoilKeepsake()}</div>
              )}
            </div>

            {/* MOBILE (< 1024px, 360px): Flower first, then one gently curving vine with alternating left/right keepsakes */}
            <div className="lg:hidden mx-auto w-full max-w-md mt-4 flex flex-col items-center">
              {/* Focal flower first */}
              <div className="relative flex flex-col items-center pt-2 pb-4">
                <Plant
                  id={journey.journey_id}
                  stage={journey.plant_stage}
                  size={176}
                  sway
                />
                <div
                  aria-hidden
                  className="h-2.5 w-28 -mt-2.5 rounded-full bg-black/22 blur-xs"
                />
              </div>

              {/* Gently curving botanical vine continuing below the flower */}
              <div className="relative w-full pt-2">
                <svg
                  viewBox="0 0 120 800"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-24 h-full z-0"
                  aria-hidden
                >
                  <path
                    d="M60 0 C 38 95, 82 185, 60 280 C 38 375, 82 470, 60 565 C 42 650, 74 730, 60 800"
                    fill="none"
                    stroke={palette.vineStroke}
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.55"
                  />
                  <ellipse cx="48" cy="110" rx="6" ry="3" fill={palette.leafFill} opacity="0.6" transform="rotate(-28 48 110)" />
                  <ellipse cx="72" cy="240" rx="6" ry="3" fill={palette.leafFill} opacity="0.6" transform="rotate(26 72 240)" />
                  <ellipse cx="48" cy="390" rx="6" ry="3" fill={palette.leafFill} opacity="0.6" transform="rotate(-24 48 390)" />
                  <ellipse cx="72" cy="540" rx="6" ry="3" fill={palette.leafFill} opacity="0.6" transform="rotate(24 72 540)" />
                  <ellipse cx="50" cy="690" rx="6" ry="3" fill={palette.leafFill} opacity="0.6" transform="rotate(-22 50 690)" />
                </svg>

                <div className="relative z-10 flex flex-col gap-5">
                  {keepsakes.map((item, idx) => {
                    const isLeft = idx % 2 === 0;
                    return (
                      <div
                        key={item.id}
                        className={cn(
                          "w-full",
                          item.isLarge
                            ? "px-0"
                            : isLeft
                              ? "pr-5 pl-0"
                              : "pl-5 pr-0",
                        )}
                      >
                        {renderKeepsakeCard(item, idx, "mobile")}
                      </div>
                    );
                  })}

                  {/* Near the soil: check-in / resume keepsake if plant has not grown yet */}
                  {(unfinished || eligibleForCheckin || exhausted) && (
                    <div className="pt-2">{renderSoilKeepsake()}</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Closable overlay when no authored shifts remain ("Make my own") */}
          <AnimatePresence>
            {didntWorkOpen && getRemainingShifts(journey).length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="fixed inset-0 z-[115] flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-xs"
                onClick={() => setDidntWorkOpen(false)}
                data-testid="modal-make-my-own"
              >
                <motion.div
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
                  transition={{ duration: 0.25 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-lg rounded-3xl border border-card-border theme-card text-card-foreground p-6 sm:p-7 shadow-2xl"
                >
                  <DidntWorkFlow
                    journey={journey}
                    onClose={() => setDidntWorkOpen(false)}
                    onShowAnotherShift={() => {
                      setDidntWorkOpen(false);
                      onClose();
                      navigate(`/journey/${journey.journey_id}/rise?mode=another`);
                    }}
                    onCustomShiftPlanted={() => {
                      setDidntWorkOpen(false);
                      onUpdated();
                      onClose();
                      navigate(`/journey/${journey.journey_id}/planted?mode=new-shift`);
                    }}
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Expanded comfortable reading modal when tapping any keepsake */}
          <AnimatePresence>
            {expandedItem && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-xs"
                onClick={() => setExpandedKind(null)}
                data-testid="keepsake-expanded-modal"
              >
                <motion.div
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
                  transition={{ duration: 0.25 }}
                  onClick={(e) => e.stopPropagation()}
                  className="keepsake-paper w-full max-w-2xl max-h-[84dvh] overflow-y-auto p-6 sm:p-8"
                  style={{
                    backgroundColor:
                      palette.cardTints[
                        expandedItem.tintIndex % palette.cardTints.length
                      ].bg,
                    border: `1px solid ${
                      palette.cardTints[
                        expandedItem.tintIndex % palette.cardTints.length
                      ].border
                    }`,
                    borderRadius: PETAL_RADII[0],
                    boxShadow: palette.shadow,
                  }}
                >
                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <p
                        className={cn(
                          "text-xs uppercase tracking-[0.16em] font-medium",
                          palette.cardMuted,
                        )}
                      >
                        {expandedItem.label}
                      </p>
                      <button
                        type="button"
                        onClick={() => setExpandedKind(null)}
                        aria-label="Close reading view"
                        data-testid="button-close-expanded-keepsake"
                        className={cn(
                          "rounded-full p-2 transition cursor-pointer hover:bg-foreground/10",
                          palette.cardMuted,
                        )}
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                    {renderKeepsakeBody(expandedItem.id, true)}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
