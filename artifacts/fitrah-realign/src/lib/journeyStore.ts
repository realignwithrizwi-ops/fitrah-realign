import { getOptionById } from "@/data/content";

export type JourneyStatus = "waiting" | "not_yet" | "didnt_work" | "tried";
export type PlantStage = 1 | 2 | 3;

export interface ShiftHistoryEntry {
  shift_id: string;
  outcome: "didnt_work";
}

/**
 * Personal journey record (Layer 3 of 3).
 * Stored strictly on the user's device in localStorage.
 * Never transmitted to the server or any external service.
 */
export interface JourneyRecord {
  journey_id: string;
  option_id: string;
  feeling_id: string | null;
  feeling_note: string;
  thought_id: string | null;
  question_answer: string;
  quran_reference: string | null;
  water_answer: string;
  current_shift_id: string | null;
  custom_shift_text?: string | null;
  custom_shift_moment?: string | null;
  shift_chosen_at: string | null;
  next_checkin_at: string | null;
  not_yet_reasons: string[];
  shift_history: ShiftHistoryEntry[];
  status: JourneyStatus;
  plant_stage: PlantStage;
  created_at: string;
  updated_at: string;
  tried_at: string | null;
  felt_different_chips?: string[];
  felt_different_answer: string | null;
  felt_different_skipped: boolean;
  reminder_set?: boolean;
}

const STORAGE_KEY = "fitrah_realign_journeys_v1";
const LAST_VISIT_KEY = "fitrah_realign_last_visit_v1";
const SESSION_PROMPT_SHOWN_KEY = "fitrah_realign_felt_diff_shown_session";
const SESSION_CHECKIN_SHOWN_KEY = "fitrah_realign_checkin_shown_session";
const SESSION_VISIT_RECORDED_KEY = "fitrah_realign_visit_recorded_session";
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

function safeNowIso(): string {
  return new Date().toISOString();
}

function plus24HoursIso(fromMs = Date.now()): string {
  return new Date(fromMs + TWENTY_FOUR_HOURS_MS).toISOString();
}

function generateJourneyId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `j_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function loadJourneys(): JourneyRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as JourneyRecord[];
  } catch {
    return [];
  }
}

export const JOURNEYS_CHANGED_EVENT = "fitrah:journeys-changed";

function notifyJourneysChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(JOURNEYS_CHANGED_EVENT));
  }
}

function saveJourneys(journeys: JourneyRecord[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(journeys));
  notifyJourneysChanged();
}

export function getJourneyById(journeyId: string): JourneyRecord | undefined {
  return loadJourneys().find((j) => j.journey_id === journeyId);
}

/**
 * Creates a new Stage 1 journey when a sister begins a reflection.
 * Every new reflection gets a new unique journey_id.
 */
export function createJourney(optionId: string): JourneyRecord {
  const now = safeNowIso();
  const record: JourneyRecord = {
    journey_id: generateJourneyId(),
    option_id: optionId,
    feeling_id: null,
    feeling_note: "",
    thought_id: null,
    question_answer: "",
    quran_reference: null,
    water_answer: "",
    current_shift_id: null,
    custom_shift_text: null,
    custom_shift_moment: null,
    shift_chosen_at: null,
    next_checkin_at: null,
    not_yet_reasons: [],
    shift_history: [],
    status: "waiting",
    plant_stage: 1,
    created_at: now,
    updated_at: now,
    tried_at: null,
    felt_different_chips: [],
    felt_different_answer: null,
    felt_different_skipped: false,
  };
  const journeys = loadJourneys();
  journeys.unshift(record);
  saveJourneys(journeys);
  return record;
}

function updateJourneyInternal(
  journeyId: string,
  updater: (current: JourneyRecord) => JourneyRecord,
): JourneyRecord | null {
  const journeys = loadJourneys();
  const index = journeys.findIndex((j) => j.journey_id === journeyId);
  if (index === -1) return null;
  const updated = updater(journeys[index]);
  journeys[index] = {
    ...updated,
    updated_at: safeNowIso(),
  };
  saveJourneys(journeys);
  return journeys[index];
}

/**
 * Step 1: Recognise (Stage 1 bud)
 */
export function saveRecogniseStep(
  journeyId: string,
  feelingId: string,
  feelingNote: string,
): JourneyRecord | null {
  return updateJourneyInternal(journeyId, (current) => {
    if (current.plant_stage === 3) return current; // Grown plants are read-only
    return {
      ...current,
      feeling_id: feelingId,
      feeling_note: feelingNote.trim(),
    };
  });
}

/**
 * Step 2: Release (completes Stage 1 bud)
 * Saves the chosen thought and stores its verse key in quran_reference.
 */
export function saveReleaseStep(
  journeyId: string,
  thoughtId: string,
  questionAnswer: string,
): JourneyRecord | null {
  return updateJourneyInternal(journeyId, (current) => {
    if (current.plant_stage === 3) return current;
    const option = getOptionById(current.option_id);
    const selectedThought = option?.thoughts.find((t) => t.id === thoughtId);
    return {
      ...current,
      thought_id: thoughtId,
      question_answer: questionAnswer.trim(),
      quran_reference: selectedThought?.verse ?? current.quran_reference,
      plant_stage: current.plant_stage < 1 ? 1 : current.plant_stage,
    };
  });
}

/**
 * Step 3: Realign — waters the bud (advances plant_stage to 2)
 */
export function saveRealignStep(
  journeyId: string,
  waterAnswer: string,
  quranReference: string | null,
): JourneyRecord | null {
  return updateJourneyInternal(journeyId, (current) => {
    if (current.plant_stage === 3) return current;
    return {
      ...current,
      water_answer: waterAnswer.trim(),
      quran_reference: quranReference,
      plant_stage: 2,
    };
  });
}

/**
 * Step 4: Rise — chooses one small shift.
 * Plant stays at Stage 2 (watered) with status "waiting" until she says "I tried it".
 * Saves shift_chosen_at = now and next_checkin_at = now + 24 hours.
 */
export function selectShift(
  journeyId: string,
  shiftId: string,
): JourneyRecord | null {
  const nowMs = Date.now();
  return updateJourneyInternal(journeyId, (current) => {
    if (current.plant_stage === 3) return current;
    return {
      ...current,
      current_shift_id: shiftId,
      shift_chosen_at: new Date(nowMs).toISOString(),
      next_checkin_at: plus24HoursIso(nowMs),
      status: "waiting",
      plant_stage: 2,
    };
  });
}

/**
 * Return-visit action: "I tried it"
 * Grows the plant to Stage 3 (small flowering plant), locks original reflection read-only,
 * clears next_checkin_at, and records tried_at.
 */
export function markShiftTried(journeyId: string): JourneyRecord | null {
  return updateJourneyInternal(journeyId, (current) => {
    if (current.plant_stage === 3) return current;
    return {
      ...current,
      status: "tried",
      plant_stage: 3,
      tried_at: safeNowIso(),
      next_checkin_at: null,
    };
  });
}

/**
 * Return-visit action: "Not yet"
 * Leaves the plant at Stage 2, records optional not_yet_reasons, and sets next_checkin_at = now + 24 hours.
 */
export function markShiftNotYet(
  journeyId: string,
  reasons: string[] = [],
): JourneyRecord | null {
  return updateJourneyInternal(journeyId, (current) => {
    if (current.plant_stage === 3) return current;
    const prevReasons = Array.isArray(current.not_yet_reasons)
      ? current.not_yet_reasons
      : [];
    const mergedReasons = reasons.length > 0 ? reasons : prevReasons;
    return {
      ...current,
      status: "not_yet",
      not_yet_reasons: mergedReasons,
      next_checkin_at: plus24HoursIso(),
    };
  });
}

/**
 * Return-visit action: "It didn't work for me"
 * Records current shift in shift_history with outcome "didnt_work".
 * Offers a remaining untried shift from the same option if one exists (status returns to "waiting",
 * with fresh shift_chosen_at and next_checkin_at = now + 24h).
 * If no shifts are left, status stays "didnt_work", current_shift_id becomes null, and next_checkin_at becomes null.
 */
export function markShiftDidntWork(journeyId: string): {
  journey: JourneyRecord | null;
  hasMoreShifts: boolean;
} {
  let hasMoreShifts = false;
  const nowMs = Date.now();
  const updated = updateJourneyInternal(journeyId, (current) => {
    if (current.plant_stage === 3 || !current.current_shift_id) return current;

    const alreadyLogged = current.shift_history.some(
      (h) => h.shift_id === current.current_shift_id,
    );
    const nextHistory: ShiftHistoryEntry[] = alreadyLogged
      ? current.shift_history
      : [
          ...current.shift_history,
          { shift_id: current.current_shift_id, outcome: "didnt_work" },
        ];

    const option = getOptionById(current.option_id);
    const triedShiftIds = new Set(nextHistory.map((h) => h.shift_id));
    const nextShift = option?.shifts.find((s) => !triedShiftIds.has(s.id));

    if (nextShift) {
      hasMoreShifts = true;
      return {
        ...current,
        shift_history: nextHistory,
        current_shift_id: nextShift.id,
        shift_chosen_at: new Date(nowMs).toISOString(),
        next_checkin_at: plus24HoursIso(nowMs),
        status: "waiting",
      };
    }

    hasMoreShifts = false;
    return {
      ...current,
      shift_history: nextHistory,
      current_shift_id: null,
      next_checkin_at: null,
      status: "didnt_work",
    };
  });

  return { journey: updated, hasMoreShifts };
}

/**
 * Returns remaining authored shifts for this journey's option, excluding the
 * current shift and any shift already recorded in shift_history.
 */
export function getRemainingShifts(journey: JourneyRecord) {
  const option = getOptionById(journey.option_id);
  if (!option) return [];
  const excluded = new Set<string>(journey.shift_history.map((h) => h.shift_id));
  if (journey.current_shift_id) {
    excluded.add(journey.current_shift_id);
  }
  return option.shifts.filter((s) => !excluded.has(s.id));
}

/**
 * Returns display moment & text for the journey's active shift (authored or custom).
 */
export function getActiveShiftDisplay(
  journey: JourneyRecord,
): { moment: string; text: string } | null {
  if (journey.current_shift_id === "custom" && journey.custom_shift_text?.trim()) {
    return {
      moment: journey.custom_shift_moment?.trim() || "Anytime",
      text: journey.custom_shift_text.trim(),
    };
  }
  const option = getOptionById(journey.option_id);
  const shift = option?.shifts.find((s) => s.id === journey.current_shift_id);
  if (!shift) return null;
  return { moment: shift.moment, text: shift.text };
}

/**
 * Switches to a newly chosen authored shift after "It didn't work for me":
 * records the previous shift in shift_history with outcome "didnt_work",
 * sets shift_chosen_at = now, next_checkin_at = now + 24h, plant stays at Stage 2.
 */
export function switchToNewShift(
  journeyId: string,
  newShiftId: string,
): JourneyRecord | null {
  const nowMs = Date.now();
  return updateJourneyInternal(journeyId, (current) => {
    if (current.plant_stage === 3) return current;
    const prevId = current.current_shift_id;
    const alreadyLogged =
      !prevId || current.shift_history.some((h) => h.shift_id === prevId);
    const nextHistory: ShiftHistoryEntry[] = alreadyLogged
      ? current.shift_history
      : [...current.shift_history, { shift_id: prevId, outcome: "didnt_work" }];

    return {
      ...current,
      shift_history: nextHistory,
      current_shift_id: newShiftId,
      custom_shift_text: null,
      custom_shift_moment: null,
      shift_chosen_at: new Date(nowMs).toISOString(),
      next_checkin_at: plus24HoursIso(nowMs),
      status: "waiting",
      plant_stage: 2,
    };
  });
}

/**
 * Saves a user-authored custom shift when all authored shifts have been tried:
 * records the previous shift in shift_history with outcome "didnt_work",
 * saves custom_shift_text and custom_shift_moment, sets shift_chosen_at = now
 * and next_checkin_at = now + 24h, plant stays at Stage 2.
 */
export function setCustomShift(
  journeyId: string,
  text: string,
  moment: string | null,
): JourneyRecord | null {
  const nowMs = Date.now();
  return updateJourneyInternal(journeyId, (current) => {
    if (current.plant_stage === 3) return current;
    const prevId = current.current_shift_id;
    const alreadyLogged =
      !prevId || current.shift_history.some((h) => h.shift_id === prevId);
    const nextHistory: ShiftHistoryEntry[] = alreadyLogged
      ? current.shift_history
      : [...current.shift_history, { shift_id: prevId, outcome: "didnt_work" }];

    return {
      ...current,
      shift_history: nextHistory,
      current_shift_id: "custom",
      custom_shift_text: text.trim(),
      custom_shift_moment: moment,
      shift_chosen_at: new Date(nowMs).toISOString(),
      next_checkin_at: plus24HoursIso(nowMs),
      status: "waiting",
      plant_stage: 2,
    };
  });
}

/**
 * Completes "I tried it" after the required "What felt different?" reflection:
 * saves felt_different_chips and felt_different_answer, grows the plant to Stage 3,
 * sets status = "tried", clears next_checkin_at, and records tried_at.
 */
export function completeShiftTriedWithReflection(
  journeyId: string,
  chips: string[],
  answer: string,
): JourneyRecord | null {
  return updateJourneyInternal(journeyId, (current) => ({
    ...current,
    status: "tried",
    plant_stage: 3,
    tried_at: current.tried_at ?? safeNowIso(),
    next_checkin_at: null,
    felt_different_chips: chips,
    felt_different_answer: answer.trim() || null,
    felt_different_skipped: false,
  }));
}

/**
 * Optional addition allowed on a Stage 3 grown plant: "What felt different?"
 */
export function saveFeltDifferentAnswer(
  journeyId: string,
  answer: string,
  chips?: string[],
): JourneyRecord | null {
  return updateJourneyInternal(journeyId, (current) => {
    if (current.plant_stage !== 3 || current.status !== "tried") return current;
    return {
      ...current,
      ...(chips !== undefined ? { felt_different_chips: chips } : {}),
      felt_different_answer: answer.trim() || null,
      felt_different_skipped: false,
    };
  });
}

export function skipFeltDifferentPrompt(journeyId: string): JourneyRecord | null {
  return updateJourneyInternal(journeyId, (current) => {
    if (current.plant_stage !== 3 || current.status !== "tried") return current;
    return {
      ...current,
      felt_different_skipped: true,
    };
  });
}

export function markReminderSet(journeyId: string): JourneyRecord | null {
  return updateJourneyInternal(journeyId, (current) => ({
    ...current,
    reminder_set: true,
  }));
}

/**
 * Determines which single grown plant (if any) should show the optional
 * "What felt different?" prompt on this visit:
 * - Only after marking a shift as "tried" (never after not_yet or didnt_work)
 * - Only on a subsequent visit after tried_at (or when tried in an earlier visit)
 * - Newest first, at most one per visit
 */
export function getNextFeltDifferentJourney(): JourneyRecord | null {
  try {
    if (window.sessionStorage.getItem(SESSION_PROMPT_SHOWN_KEY) === "1") {
      return null;
    }
  } catch {
    // ignore sessionStorage errors
  }

  const lastVisitBeforeThisSession = getPreviousVisitTimestamp();
  const journeys = loadJourneys();

  const eligible = journeys
    .filter(
      (j) =>
        j.plant_stage === 3 &&
        j.status === "tried" &&
        j.tried_at !== null &&
        j.felt_different_answer === null &&
        !j.felt_different_skipped &&
        (lastVisitBeforeThisSession !== null
          ? new Date(j.tried_at).getTime() <=
            new Date(lastVisitBeforeThisSession).getTime() + 1000
          : false),
    )
    .sort((a, b) => {
      const ta = a.tried_at ? new Date(a.tried_at).getTime() : 0;
      const tb = b.tried_at ? new Date(b.tried_at).getTime() : 0;
      return tb - ta; // newest first
    });

  return eligible[0] ?? null;
}

export function markFeltDifferentShownThisVisit(): void {
  try {
    window.sessionStorage.setItem(SESSION_PROMPT_SHOWN_KEY, "1");
  } catch {
    // ignore
  }
}

/**
 * Returns the oldest due plant (status "waiting" or "not_yet", stage 2, with a chosen shift)
 * where now >= next_checkin_at. At most one check-in card per app open (sessionStorage).
 * When forceNow is true (dev-only ?checkin=now), bypasses the 24h wait and session guard.
 */
export function getNextDueCheckinJourney(
  forceNow = false,
): JourneyRecord | null {
  if (!forceNow) {
    try {
      if (window.sessionStorage.getItem(SESSION_CHECKIN_SHOWN_KEY) === "1") {
        return null;
      }
    } catch {
      // ignore
    }
  }

  const nowMs = Date.now();
  const journeys = loadJourneys();

  const due = journeys
    .filter((j) => {
      if (j.plant_stage !== 2) return false;
      if (j.status !== "waiting" && j.status !== "not_yet") return false;
      if (!j.current_shift_id) return false;
      if (forceNow) return true;
      if (!j.next_checkin_at) return false;
      const dueMs = new Date(j.next_checkin_at).getTime();
      return Number.isFinite(dueMs) && nowMs >= dueMs;
    })
    .sort((a, b) => {
      const ta = a.next_checkin_at
        ? new Date(a.next_checkin_at).getTime()
        : new Date(a.created_at).getTime();
      const tb = b.next_checkin_at
        ? new Date(b.next_checkin_at).getTime()
        : new Date(b.created_at).getTime();
      return ta - tb; // oldest due plant first
    });

  return due[0] ?? null;
}

export function markCheckinShownThisVisit(): void {
  try {
    window.sessionStorage.setItem(SESSION_CHECKIN_SHOWN_KEY, "1");
  } catch {
    // ignore
  }
}

/**
 * Visit tracking for "Welcome back. How is your heart today?" after any gap.
 */
let cachedPreviousVisit: string | null | undefined = undefined;

export function getPreviousVisitTimestamp(): string | null {
  if (cachedPreviousVisit !== undefined) return cachedPreviousVisit;
  try {
    const alreadyRecorded = window.sessionStorage.getItem(
      SESSION_VISIT_RECORDED_KEY,
    );
    const storedLastVisit = window.localStorage.getItem(LAST_VISIT_KEY);
    if (!alreadyRecorded) {
      cachedPreviousVisit = storedLastVisit;
      window.sessionStorage.setItem(SESSION_VISIT_RECORDED_KEY, "1");
      window.localStorage.setItem(LAST_VISIT_KEY, safeNowIso());
    } else {
      cachedPreviousVisit = storedLastVisit;
    }
    return cachedPreviousVisit;
  } catch {
    cachedPreviousVisit = null;
    return null;
  }
}

export function isReturningVisitor(): boolean {
  const prev = getPreviousVisitTimestamp();
  return prev !== null && loadJourneys().length > 0;
}

/**
 * Computes which step a paused (unfinished) journey should resume on.
 */
export function getResumeRoute(journey: JourneyRecord): string {
  if (journey.plant_stage === 3) {
    return `/plant/${journey.journey_id}`;
  }
  if (!journey.feeling_id) {
    return `/journey/${journey.journey_id}/recognise`;
  }
  if (!journey.thought_id) {
    return `/journey/${journey.journey_id}/release`;
  }
  if (journey.plant_stage < 2) {
    return `/journey/${journey.journey_id}/realign`;
  }
  if (!journey.current_shift_id && journey.status !== "didnt_work") {
    return `/journey/${journey.journey_id}/rise`;
  }
  return `/plant/${journey.journey_id}`;
}

/**
 * Complete on-device wipe for the "Delete my data" button.
 */
export function deleteAllJourneyData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(LAST_VISIT_KEY);
    window.sessionStorage.removeItem(SESSION_PROMPT_SHOWN_KEY);
    window.sessionStorage.removeItem(SESSION_CHECKIN_SHOWN_KEY);
    window.sessionStorage.removeItem(SESSION_VISIT_RECORDED_KEY);
    cachedPreviousVisit = null;
    notifyJourneysChanged();
  } catch {
    // ignore storage errors
  }
}
