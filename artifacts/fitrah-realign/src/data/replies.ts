/* =============================================================================
 * FITRAH REALIGN — ALL OF YOUR WORDS LIVE IN THIS ONE FILE
 * -----------------------------------------------------------------------------
 * Edit anything inside the quotes below. Keep the quote marks and commas.
 * Search for "[PLACEHOLDER" to find every reply that still needs writing.
 *
 *   praying    -> shown when she has NOT switched on "I'm not able to pray today"
 *   notPraying -> shown when she HAS switched it on
 * ========================================================================== */

/* -----------------------------------------------------------------------------
 * 1. "WHY I MADE THIS" — shown on her first visit and on the About page.
 *    Separate paragraphs with a blank line.
 * -------------------------------------------------------------------------- */
export const WHY_I_MADE_THIS = `[PLACEHOLDER: Write "Why I made this" here — a few warm sentences about why you created Fitrah Realign.]

[PLACEHOLDER: An optional second paragraph.]`;

/* -----------------------------------------------------------------------------
 * 2. GREETINGS & GENTLE WORDS
 * -------------------------------------------------------------------------- */
export const WELCOME_FIRST_VISIT =
  "Bismillah. Take a moment. You don't have to have everything figured out. Let's make a little room for your heart today.";
export const WELCOME_RETURN = 'Bismillah. Take a moment.';
export const WELCOME_BACK = 'Welcome back.';
export const SUPPORT_NOTE =
  'If this heaviness feels too much to carry, please reach out to someone you trust or a professional.';
export const WRITE_PROMPT = 'What would you like to remember from this moment?';

/* -----------------------------------------------------------------------------
 * 3. FEELINGS, STRUGGLES & REASONS (labels shown on screen)
 * -------------------------------------------------------------------------- */
export const FEELINGS = ['Peaceful', 'Heavy', 'Restless', 'Overwhelmed', 'Disconnected', 'Grateful', 'Unsure'] as const;
export type FeelingId = (typeof FEELINGS)[number];

export type StruggleId = 'noDesire' | 'mindWanders' | 'quranDistant' | 'overwhelmed' | 'feelFar';
export type ReasonId =
  | 'drained' | 'guilty' | 'phone'
  | 'rushing' | 'todo' | 'meaning'
  | 'noTime' | 'notUnderstand' | 'behind'
  | 'homeKids' | 'work' | 'noMoment'
  | 'numb' | 'heavyHearted' | 'motions';

export interface Struggle {
  id: StruggleId;
  label: string;
  /** Label used when "I'm not able to pray today" is on */
  labelNotPraying: string;
  reasons: { id: ReasonId; label: string }[];
}

export const STRUGGLES: Struggle[] = [
  {
    id: 'noDesire',
    label: "I don't feel like praying",
    labelNotPraying: "I don't feel like worshipping",
    reasons: [
      { id: 'drained', label: 'Drained' },
      { id: 'guilty', label: 'Guilty' },
      { id: 'phone', label: 'Distracted by my phone' },
    ],
  },
  {
    id: 'mindWanders',
    label: 'My mind wanders in salah',
    labelNotPraying: 'My mind wanders in dhikr or dua',
    reasons: [
      { id: 'rushing', label: 'Rushing' },
      { id: 'todo', label: 'To-do list' },
      { id: 'meaning', label: "Don't know what I'm saying" },
    ],
  },
  {
    id: 'quranDistant',
    label: 'Quran feels distant',
    labelNotPraying: 'Quran feels distant',
    reasons: [
      { id: 'noTime', label: 'No time' },
      { id: 'notUnderstand', label: "Don't understand it" },
      { id: 'behind', label: 'Feel behind' },
    ],
  },
  {
    id: 'overwhelmed',
    label: "I'm overwhelmed",
    labelNotPraying: "I'm overwhelmed",
    reasons: [
      { id: 'homeKids', label: 'Home and kids' },
      { id: 'work', label: 'Work' },
      { id: 'noMoment', label: 'No moment alone' },
    ],
  },
  {
    id: 'feelFar',
    label: "I feel far and don't know why",
    labelNotPraying: "I feel far and don't know why",
    reasons: [
      { id: 'numb', label: 'Numb' },
      { id: 'heavyHearted', label: 'Heavy-hearted' },
      { id: 'motions', label: 'Going through the motions' },
    ],
  },
];

/* -----------------------------------------------------------------------------
 * 4. THE REPLIES — one pair for every struggle + reason
 * -------------------------------------------------------------------------- */
export interface ReplyPair {
  praying: string;
  notPraying: string;
}

export const REPLIES: Record<StruggleId, Partial<Record<ReasonId, ReplyPair>>> = {
  /* ---------- I don't feel like praying / worshipping ---------- */
  noDesire: {
    drained: {
      praying: '[PLACEHOLDER: Write the praying reply for "I don\'t feel like praying" — "Drained" here.]',
      notPraying: '[PLACEHOLDER: Write the not-praying reply for "I don\'t feel like worshipping" — "Drained" here.]',
    },
    guilty: {
      praying:
        "I hear you. Iman rises and falls. Feeling guilty may be your heart saying it still wants Him. Don't despair of His mercy. Come back as you are. Make wudu slowly, and with each part you wash, picture your sins falling away with the water. Then pause, breathe, and say: 'Ya Allah, even though I don't feel like praying today, I want to be Your beloved servant. Guide me there.' Now begin. Just this one salah.",
      notPraying:
        "I hear you. Iman rises and falls. Feeling guilty may be your heart saying it still wants Him. Don't despair of His mercy. Wash your face slowly to settle yourself. Sit and say: 'Ya Allah, even though I feel far today, I want to be Your beloved servant. Guide me there.' Then say Astaghfirullah three times, meaning it.",
    },
    phone: {
      praying: '[PLACEHOLDER: Write the praying reply for "I don\'t feel like praying" — "Distracted by my phone" here.]',
      notPraying: '[PLACEHOLDER: Write the not-praying reply for "I don\'t feel like worshipping" — "Distracted by my phone" here.]',
    },
  },

  /* ---------- My mind wanders in salah / dhikr or dua ---------- */
  mindWanders: {
    rushing: {
      praying: '[PLACEHOLDER: Write the praying reply for "My mind wanders in salah" — "Rushing" here.]',
      notPraying: '[PLACEHOLDER: Write the not-praying reply for "My mind wanders in dhikr or dua" — "Rushing" here.]',
    },
    todo: {
      praying: '[PLACEHOLDER: Write the praying reply for "My mind wanders in salah" — "To-do list" here.]',
      notPraying: '[PLACEHOLDER: Write the not-praying reply for "My mind wanders in dhikr or dua" — "To-do list" here.]',
    },
    meaning: {
      praying: '[PLACEHOLDER: Write the praying reply for "My mind wanders in salah" — "Don\'t know what I\'m saying" here.]',
      notPraying: '[PLACEHOLDER: Write the not-praying reply for "My mind wanders in dhikr or dua" — "Don\'t know what I\'m saying" here.]',
    },
  },

  /* ---------- Quran feels distant ---------- */
  quranDistant: {
    noTime: {
      praying: '[PLACEHOLDER: Write the praying reply for "Quran feels distant" — "No time" here.]',
      notPraying: '[PLACEHOLDER: Write the not-praying reply for "Quran feels distant" — "No time" here.]',
    },
    notUnderstand: {
      praying: '[PLACEHOLDER: Write the praying reply for "Quran feels distant" — "Don\'t understand it" here.]',
      notPraying: '[PLACEHOLDER: Write the not-praying reply for "Quran feels distant" — "Don\'t understand it" here.]',
    },
    behind: {
      praying: '[PLACEHOLDER: Write the praying reply for "Quran feels distant" — "Feel behind" here.]',
      notPraying: '[PLACEHOLDER: Write the not-praying reply for "Quran feels distant" — "Feel behind" here.]',
    },
  },

  /* ---------- I'm overwhelmed ---------- */
  overwhelmed: {
    homeKids: {
      praying: '[PLACEHOLDER: Write the praying reply for "I\'m overwhelmed" — "Home and kids" here.]',
      notPraying: '[PLACEHOLDER: Write the not-praying reply for "I\'m overwhelmed" — "Home and kids" here.]',
    },
    work: {
      praying: '[PLACEHOLDER: Write the praying reply for "I\'m overwhelmed" — "Work" here.]',
      notPraying: '[PLACEHOLDER: Write the not-praying reply for "I\'m overwhelmed" — "Work" here.]',
    },
    noMoment: {
      praying: '[PLACEHOLDER: Write the praying reply for "I\'m overwhelmed" — "No moment alone" here.]',
      notPraying: '[PLACEHOLDER: Write the not-praying reply for "I\'m overwhelmed" — "No moment alone" here.]',
    },
  },

  /* ---------- I feel far and don't know why ---------- */
  feelFar: {
    numb: {
      praying: '[PLACEHOLDER: Write the praying reply for "I feel far and don\'t know why" — "Numb" here.]',
      notPraying: '[PLACEHOLDER: Write the not-praying reply for "I feel far and don\'t know why" — "Numb" here.]',
    },
    heavyHearted: {
      praying: '[PLACEHOLDER: Write the praying reply for "I feel far and don\'t know why" — "Heavy-hearted" here.]',
      notPraying: '[PLACEHOLDER: Write the not-praying reply for "I feel far and don\'t know why" — "Heavy-hearted" here.]',
    },
    motions: {
      praying: '[PLACEHOLDER: Write the praying reply for "I feel far and don\'t know why" — "Going through the motions" here.]',
      notPraying: '[PLACEHOLDER: Write the not-praying reply for "I feel far and don\'t know why" — "Going through the motions" here.]',
    },
  },
};

/* ---------- helpers (no need to edit below) ---------- */
export function getReply(struggleId: StruggleId, reasonId: ReasonId, notPraying: boolean): string {
  const pair = REPLIES[struggleId]?.[reasonId];
  if (!pair) return '';
  return notPraying ? pair.notPraying : pair.praying;
}
export function getStruggle(id?: StruggleId) {
  return STRUGGLES.find((s) => s.id === id);
}
export function struggleLabel(id: StruggleId | undefined, notPraying?: boolean) {
  const s = getStruggle(id);
  if (!s) return '';
  return notPraying ? s.labelNotPraying : s.label;
}
export function reasonLabel(sid?: StruggleId, rid?: ReasonId) {
  return getStruggle(sid)?.reasons.find((r) => r.id === rid)?.label ?? '';
}
