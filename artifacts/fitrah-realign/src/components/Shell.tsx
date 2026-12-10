import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SAFETY_CONFIG } from "@/data/safetyConfig";
import { ThemeBackdrop } from "@/components/ThemeBackdrop";
import { useTimeTheme } from "@/lib/theme";
import {
  JOURNEYS_CHANGED_EVENT,
  loadJourneys,
} from "@/lib/journeyStore";
import { cn } from "@/lib/utils";

export function SupportDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border border-card-border theme-card text-card-foreground max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal text-foreground">
            You are not alone
          </DialogTitle>
          <DialogDescription
            className="text-foreground/90 text-base leading-relaxed pt-2"
            data-testid="text-heavy-message"
          >
            {SAFETY_CONFIG.heavyMessage}
          </DialogDescription>
        </DialogHeader>
        <div className="pt-2">
          <a
            href={SAFETY_CONFIG.discoveryCallUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-discovery-call"
            className="flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-3 text-sm font-medium theme-primary-btn transition hover:opacity-90"
          >
            {SAFETY_CONFIG.discoveryCallLabel}
            <ExternalLink className="h-4 w-4" />
          </a>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            {SAFETY_CONFIG.discoveryCallSubtext}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { theme } = useTimeTheme();
  const [location, navigate] = useLocation();
  const isHome = location === "/" || location === "";
  const [hasJourneys, setHasJourneys] = useState(() => loadJourneys().length > 0);

  useEffect(() => {
    const sync = () => setHasJourneys(loadJourneys().length > 0);
    sync();
    window.addEventListener(JOURNEYS_CHANGED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(JOURNEYS_CHANGED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [location]);

  // On Home during Evening sunset, the upper sky is dusky plum/lavender, so keep the brand light & high-contrast
  const brandOnDarkSky = isHome && (theme === "evening" || theme === "night");

  const goToGarden = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (!isHome) {
      navigate("/");
      requestAnimationFrame(() => {
        document
          .getElementById("my-garden")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    } else {
      document
        .getElementById("my-garden")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div className="grain relative min-h-[100dvh] flex flex-col">
      <ThemeBackdrop />

      <header className="relative z-20 mx-auto w-full max-w-5xl px-5 pt-5 flex items-center justify-between gap-4">
        <Link
          href="/"
          className={cn(
            "flex items-center gap-2 group transition-colors duration-700",
            brandOnDarkSky ? "text-[#fff4ea]" : "text-foreground",
          )}
          data-testid="link-home"
        >
          <svg
            viewBox="0 0 24 24"
            className={cn(
              "h-6 w-6 transition-transform duration-700 group-hover:rotate-45",
              brandOnDarkSky ? "text-[#f7d89c]" : "text-primary",
            )}
          >
            <path
              d="M12 2 14.5 9.5 22 12 14.5 14.5 12 22 9.5 14.5 2 12 9.5 9.5Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </svg>
          <span className="font-display text-lg">Fitrah Realign</span>
        </Link>

        {hasJourneys && (
          <a
            href="/"
            onClick={goToGarden}
            data-testid="link-my-garden"
            className={cn(
              "text-sm font-medium transition-colors duration-700 underline-offset-4 hover:underline",
              brandOnDarkSky
                ? "text-[#fff4ea]/90 hover:text-[#fff4ea]"
                : "text-foreground/85 hover:text-foreground",
            )}
          >
            My garden
          </a>
        )}
      </header>

      <main className="relative z-10 flex-1">{children}</main>

      <footer className="relative z-20 mx-auto w-full max-w-5xl px-5 py-6 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-sm text-foreground/80">
        <span data-testid="text-footer">{SAFETY_CONFIG.footerText}</span>
        <button
          onClick={() => setOpen(true)}
          data-testid="button-need-support"
          className="underline underline-offset-4 decoration-current/50 hover:text-foreground transition cursor-pointer"
        >
          {SAFETY_CONFIG.needSupportLabel}
        </button>
      </footer>

      <SupportDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
