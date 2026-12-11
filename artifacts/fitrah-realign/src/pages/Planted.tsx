import { useMemo, useState } from "react";
import { useLocation, useParams } from "wouter";
import { motion, useReducedMotion } from "framer-motion";
import {
  getJourneyById,
  loadJourneys,
  markReminderSet,
} from "@/lib/journeyStore";
import {
  buildGoogleCalendarUrl,
  downloadTomorrowCheckinIcs,
} from "@/lib/calendarReminder";
import { MissingJourney, PrimaryButton } from "@/components/Journey";
import { Plant } from "@/components/Plant";
import { useTimeTheme } from "@/lib/theme";
import { HIGHLIGHT_JOURNEY_SESSION_KEY } from "@/pages/Rise";

/**
 * Dedicated screen shown after tapping "This one is mine" in Rise.
 * Reuses the calm centered look of "Your bud is opening", stays until she
 * chooses to leave (no auto-fade, no timers), and offers an optional
 * client-side calendar reminder for tomorrow.
 */
export default function Planted() {
  const { journeyId = "" } = useParams();
  const [, navigate] = useLocation();
  const prefersReduced = Boolean(useReducedMotion());
  const { theme } = useTimeTheme();

  const isDevPreview =
    import.meta.env.DEV &&
    (journeyId === "preview" || journeyId === "preview-first");
  const journey = useMemo(
    () => (isDevPreview ? undefined : getJourneyById(journeyId)),
    [isDevPreview, journeyId],
  );

  const isNewShiftMode = useMemo(() => {
    if (typeof window === "undefined") return false;
    return (
      new URLSearchParams(window.location.search).get("mode") === "new-shift"
    );
  }, []);

  const isFirstPlant = useMemo(() => {
    if (isNewShiftMode) return false;
    if (journeyId === "preview-first") return true;
    if (isDevPreview) return false;
    return loadJourneys().length <= 1;
  }, [isDevPreview, isNewShiftMode, journeyId]);

  const [reminderTime, setReminderTime] = useState("20:00");
  const [added, setAdded] = useState(Boolean(journey?.reminder_set));

  if (!isDevPreview && !journey) {
    return <MissingJourney />;
  }

  const plantId = journey?.journey_id ?? "preview-planted-bud";

  const goToGarden = () => {
    if (journey?.journey_id) {
      try {
        window.sessionStorage.setItem(
          HIGHLIGHT_JOURNEY_SESSION_KEY,
          journey.journey_id,
        );
      } catch {
        // ignore storage errors
      }
    }
    navigate("/");
  };

  const handleAddIcs = () => {
    downloadTomorrowCheckinIcs(reminderTime);
    if (journey?.journey_id) {
      markReminderSet(journey.journey_id);
    }
    setAdded(true);
  };

  const handleGoogleCalendar = () => {
    if (journey?.journey_id) {
      markReminderSet(journey.journey_id);
    }
    setAdded(true);
  };

  const googleCalHref = useMemo(
    () => buildGoogleCalendarUrl(reminderTime),
    [reminderTime],
  );

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="mx-auto max-w-xl px-5 pt-6 sm:pt-10 pb-6 flex flex-col items-center text-center"
      data-testid="screen-planted"
    >
      {/* Centered growing Stage 2 plant — calm look matching "Your bud is opening" */}
      <div className="relative flex items-center justify-center py-2">
        <div
          aria-hidden
          className="pointer-events-none absolute h-44 w-44 rounded-full blur-2xl opacity-55"
          style={{ backgroundColor: "var(--watering-overlay)" }}
        />
        <div className="relative z-10">
          <Plant
            id={plantId}
            stage={2}
            size={156}
            growing
            animateKey="planted-grow"
          />
        </div>
      </div>

      {/* Gentle message below plant */}
      <div className="mt-4 max-w-md space-y-2">
        {isFirstPlant && (
          <p
            className="font-display text-lg sm:text-xl italic text-accent-foreground"
            data-testid="text-first-bud-planted"
          >
            Your first bud is planted.
          </p>
        )}
        <p
          className="font-display text-xl sm:text-2xl italic leading-snug text-foreground"
          data-testid="text-flower-growing"
        >
          {isNewShiftMode
            ? "Your flower is still growing. Try this new shift, and tomorrow we'll see what blooms."
            : "Your flower is growing. Try your shift, and tomorrow we'll see what blooms."}
        </p>
      </div>

      {/* Optional reminder card */}
      <div
        className="mt-7 w-full max-w-md rounded-3xl border border-card-border/80 theme-card text-card-foreground p-5 sm:p-6 shadow-sm"
        data-testid="card-reminder"
      >
        <p className="font-display text-lg sm:text-xl text-foreground">
          Want a gentle reminder tomorrow?
        </p>

        <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <label className="sr-only" htmlFor="planted-reminder-time">
            Reminder time
          </label>
          <input
            id="planted-reminder-time"
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            style={{ colorScheme: theme === "night" ? "dark" : "light" }}
            data-testid="input-reminder-time"
            className="rounded-full border border-input theme-input px-4 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button
            type="button"
            onClick={handleAddIcs}
            data-testid="button-add-to-calendar"
            className="w-full sm:w-auto rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-sm font-medium theme-primary-btn transition hover:-translate-y-0.5 cursor-pointer"
          >
            Add to my calendar
          </button>
        </div>

        <div className="mt-3.5 flex flex-col items-center gap-1.5">
          <a
            href={googleCalHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleGoogleCalendar}
            data-testid="link-google-calendar"
            className="text-xs sm:text-sm text-muted-foreground underline underline-offset-4 decoration-current/45 hover:text-foreground transition"
          >
            Add to Google Calendar
          </a>

          {added && (
            <p
              className="text-xs text-accent-foreground font-medium"
              data-testid="text-reminder-added"
            >
              Added
            </p>
          )}
        </div>
      </div>

      {/* Bottom navigation action — stays until she chooses to leave */}
      <div className="mt-7 flex flex-col items-center">
        <PrimaryButton testId="button-go-to-garden" onClick={goToGarden}>
          Go to my garden
        </PrimaryButton>
      </div>
    </motion.section>
  );
}
