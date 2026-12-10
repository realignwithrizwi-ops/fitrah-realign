import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { getJourneyById, type JourneyRecord } from "@/lib/journeyStore";
import { getOptionById, type ReflectionOptionContent } from "@/data/content";
import { cn } from "@/lib/utils";

export function useJourney(id: string) {
  const [journey, setJourney] = useState<JourneyRecord | undefined>(() => getJourneyById(id));
  const option = journey ? getOptionById(journey.option_id) : undefined;
  return { journey, option, refresh: () => setJourney(getJourneyById(id)) };
}

const STEPS = ["Recognise", "Release", "Realign", "Rise"] as const;

export function StepFrame({
  step,
  option,
  children,
}: {
  step: (typeof STEPS)[number];
  option: ReflectionOptionContent;
  children: ReactNode;
}) {
  const idx = STEPS.indexOf(step);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-2xl px-5 pt-8 pb-10"
    >
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground" data-testid="link-back-garden">
        <ArrowLeft className="h-4 w-4" /> Back to the garden
      </Link>
      <div className="mt-6 flex gap-1.5" aria-label="Steps">
        {STEPS.map((s, i) => (
          <div key={s} className="flex-1">
            <div className={cn("h-1 rounded-full transition-colors duration-700", i <= idx ? "bg-primary" : "bg-foreground/15")} />
            <div className={cn("mt-2 text-[11px] uppercase tracking-[0.18em]", i === idx ? "text-foreground font-medium" : "text-muted-foreground")}>{s}</div>
          </div>
        ))}
      </div>
      <p className="mt-8 text-sm italic font-display text-accent-foreground" data-testid="text-option-title">{option.title}</p>
      {children}
    </motion.div>
  );
}

export function MissingJourney() {
  return (
    <div className="mx-auto max-w-md px-5 py-24 text-center">
      <h1 className="font-display text-3xl">This path has gone quiet</h1>
      <p className="mt-3 text-muted-foreground">We couldn't find this reflection on this device.</p>
      <Link href="/" className="mt-6 inline-block rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm" data-testid="link-return-home">
        Return to the garden
      </Link>
    </div>
  );
}

export function PrimaryButton({ children, disabled, onClick, testId }: { children: ReactNode; disabled?: boolean; onClick: () => void; testId: string }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      data-testid={testId}
      className="rounded-full bg-primary text-primary-foreground px-7 py-3.5 text-sm font-medium theme-primary-btn transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-40 disabled:hover:translate-y-0"
    >
      {children}
    </button>
  );
}

export const textareaCls =
  "w-full rounded-2xl border border-input theme-input text-foreground px-4 py-3 text-base leading-relaxed placeholder:text-muted-foreground/80 focus:outline-none focus:ring-2 focus:ring-ring/50 transition";
