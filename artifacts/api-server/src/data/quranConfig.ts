/**
 * Layer 2: Quran reflection configuration (kept strictly separate from
 * Layer 1 written content and Layer 3 on-device personal journeys).
 *
 * All entries start with confirmed: false and null references until
 * Rizwi confirms the exact verse reference, translation, tafsir, and
 * production Quran Foundation API credentials.
 */
export interface QuranOptionConfig {
  option_id: string;
  confirmed: boolean;
  reference: string | null;
  translation_id: number | null;
  translation_name: string | null;
  tafsir_id: number | null;
  tafsir_name: string | null;
  saved_arabic_text: string | null;
  saved_text: string | null;
  saved_tafsir: string | null;
}

export const QURAN_OPTION_CONFIGS: Record<string, QuranOptionConfig> = {
  "suhoor-iftar-prep": {
    option_id: "suhoor-iftar-prep",
    confirmed: false,
    reference: null,
    translation_id: null,
    translation_name: null,
    tafsir_id: null,
    tafsir_name: null,
    saved_arabic_text: null,
    saved_text: null,
    saved_tafsir: null,
  },
  "work-low-energy": {
    option_id: "work-low-energy",
    confirmed: false,
    reference: null,
    translation_id: null,
    translation_name: null,
    tafsir_id: null,
    tafsir_name: null,
    saved_arabic_text: null,
    saved_text: null,
    saved_tafsir: null,
  },
  "physically-tired": {
    option_id: "physically-tired",
    confirmed: false,
    reference: null,
    translation_id: null,
    translation_name: null,
    tafsir_id: null,
    tafsir_name: null,
    saved_arabic_text: null,
    saved_text: null,
    saved_tafsir: null,
  },
  "mother-disconnected": {
    option_id: "mother-disconnected",
    confirmed: false,
    reference: null,
    translation_id: null,
    translation_name: null,
    tafsir_id: null,
    tafsir_name: null,
    saved_arabic_text: null,
    saved_text: null,
    saved_tafsir: null,
  },
  "comparing-others": {
    option_id: "comparing-others",
    confirmed: false,
    reference: null,
    translation_id: null,
    translation_name: null,
    tafsir_id: null,
    tafsir_name: null,
    saved_arabic_text: null,
    saved_text: null,
    saved_tafsir: null,
  },
  "cannot-fast-or-pray": {
    option_id: "cannot-fast-or-pray",
    confirmed: false,
    reference: null,
    translation_id: null,
    translation_name: null,
    tafsir_id: null,
    tafsir_name: null,
    saved_arabic_text: null,
    saved_text: null,
    saved_tafsir: null,
  },
  "feeling-alone": {
    option_id: "feeling-alone",
    confirmed: false,
    reference: null,
    translation_id: null,
    translation_name: null,
    tafsir_id: null,
    tafsir_name: null,
    saved_arabic_text: null,
    saved_text: null,
    saved_tafsir: null,
  },
  "last-ten-nights": {
    option_id: "last-ten-nights",
    confirmed: false,
    reference: null,
    translation_id: null,
    translation_name: null,
    tafsir_id: null,
    tafsir_name: null,
    saved_arabic_text: null,
    saved_text: null,
    saved_tafsir: null,
  },
  "ibadah-routine": {
    option_id: "ibadah-routine",
    confirmed: false,
    reference: null,
    translation_id: null,
    translation_name: null,
    tafsir_id: null,
    tafsir_name: null,
    saved_arabic_text: null,
    saved_text: null,
    saved_tafsir: null,
  },
};
