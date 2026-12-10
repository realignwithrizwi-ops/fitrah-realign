import { logger } from "./logger";
import {
  QURAN_OPTION_CONFIGS,
  type QuranOptionConfig,
} from "../data/quranConfig";
import quranReferences from "../data/quran_references.json";
import quranFallbacks from "../data/quran_fallbacks.json";

export const QURAN_GLOBAL_CONFIG = {
  translation_id: 85,
  translation_name: "M.A.S. Abdel Haleem",
  reciter_id: 7,
} as const;

const REQUIRED_SCOPES =
  "content.quran.read content.translations.read content.audio.read";

// Renew cached token proactively before 3600s expiry (120s safety margin)
const TOKEN_RENEWAL_BUFFER_MS = 120 * 1000;
const MAX_TOKEN_TTL_MS = 3600 * 1000;

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
}

let cachedToken: CachedToken | null = null;
let hasLoggedAudioStructure = false;

export class QuranScopeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "QuranScopeError";
  }
}

export interface RealignVersePayload {
  reference: string;
  arabic: string;
  translation_name: string;
  translation_text: string;
  audio_url: string | null;
}

export interface QuranReflectionPayload {
  option_id: string;
  status: "pending_confirmation" | "live" | "fallback";
  reference: string | null;
  arabic_text: string | null;
  translation_text: string | null;
  translation_name: string | null;
  tafsir_text: string | null;
  tafsir_name: string | null;
  source_label: string | null;
  saved_text: string | null;
}

interface FallbackEntry {
  arabic: string;
  translation_name: string;
  translation_text: string;
}

function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

function getCredentials(): {
  clientId: string;
  clientSecret: string;
  oauthBaseUrl: string;
  apiBaseUrl: string;
  audioBaseUrl: string;
} | null {
  const clientId = process.env["QF_CLIENT_ID"]?.trim();
  const clientSecret = process.env["QF_CLIENT_SECRET"]?.trim();
  const oauthBaseUrl = process.env["QF_OAUTH_URL"]?.trim();
  const apiBaseUrl = process.env["QF_API_URL"]?.trim();
  const audioBaseUrl = process.env["QF_AUDIO_BASE"]?.trim() ?? "";

  if (!clientId || !clientSecret || !oauthBaseUrl || !apiBaseUrl) {
    return null;
  }

  return {
    clientId,
    clientSecret,
    oauthBaseUrl: trimTrailingSlash(oauthBaseUrl),
    apiBaseUrl: trimTrailingSlash(apiBaseUrl),
    audioBaseUrl,
  };
}

export function getReferenceForOption(optionId: string): string | null {
  const map = quranReferences as Record<string, string | null>;
  const ref = map[optionId];
  return typeof ref === "string" && ref.trim().length > 0 ? ref.trim() : null;
}

export function getQuranIntegrationStatus(): {
  configured: boolean;
  mode: "pending_confirmation" | "live" | "fallback";
} {
  const hasCredentials = getCredentials() !== null;
  const map = quranReferences as Record<string, string | null>;
  const hasConfirmedOption = Object.values(map).some(
    (ref) => typeof ref === "string" && ref.trim().length > 0,
  );

  if (!hasConfirmedOption) {
    return { configured: hasCredentials, mode: "pending_confirmation" };
  }
  if (hasCredentials) {
    return { configured: true, mode: "live" };
  }
  return { configured: false, mode: "fallback" };
}

/**
 * Cleans HTML tags (including footnote superscripts) from Quran translation text.
 */
export function cleanHtmlTags(raw: string): string {
  return raw
    .replace(/<sup[^>]*>.*?<\/sup>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function buildAudioUrl(audioBase: string, rawPath: string | null | undefined): string | null {
  if (!rawPath || typeof rawPath !== "string") return null;
  const trimmed = rawPath.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (!audioBase) return null;
  const base = trimTrailingSlash(audioBase);
  const path = trimmed.replace(/^\/+/, "");
  return `${base}/${path}`;
}

async function getAccessToken(forceRefresh = false): Promise<string> {
  const creds = getCredentials();
  if (!creds) {
    throw new Error("Quran Foundation API credentials are not configured.");
  }

  const now = Date.now();
  if (
    !forceRefresh &&
    cachedToken &&
    now < cachedToken.expiresAtMs - TOKEN_RENEWAL_BUFFER_MS
  ) {
    return cachedToken.accessToken;
  }

  const basicAuth = Buffer.from(
    `${creds.clientId}:${creds.clientSecret}`,
  ).toString("base64");

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    scope: REQUIRED_SCOPES,
  });

  const tokenUrl = creds.oauthBaseUrl.endsWith("/oauth2/token")
    ? creds.oauthBaseUrl
    : `${creds.oauthBaseUrl}/oauth2/token`;

  const response = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    cachedToken = null;
    logger.warn(
      { status: response.status },
      "Quran Foundation OAuth token request failed",
    );
    throw new Error(`OAuth token request failed with status ${response.status}`);
  }

  const data = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
  };

  if (!data.access_token) {
    cachedToken = null;
    throw new Error("OAuth response did not include an access token");
  }

  const ttlMs = Math.min(
    typeof data.expires_in === "number" && data.expires_in > 0
      ? data.expires_in * 1000
      : MAX_TOKEN_TTL_MS,
    MAX_TOKEN_TTL_MS,
  );

  cachedToken = {
    accessToken: data.access_token,
    expiresAtMs: now + ttlMs,
  };

  return cachedToken.accessToken;
}

/**
 * Calls the Quran Foundation Content API with cached OAuth token.
 * - On 401: clears token, requests a fresh token, and retries ONCE.
 * - On 403: stops immediately and reports the scope problem.
 * - Never logs tokens, secrets, or request headers.
 */
async function fetchQuranApiJson<T>(path: string): Promise<T> {
  const creds = getCredentials();
  if (!creds) {
    throw new Error("Quran Foundation API credentials are not configured.");
  }

  const apiRoot = creds.apiBaseUrl.endsWith("/content/api/v4")
    ? creds.apiBaseUrl
    : `${creds.apiBaseUrl}/content/api/v4`;
  const url = `${apiRoot}${path}`;

  const doRequest = async (token: string) =>
    fetch(url, {
      headers: {
        "x-auth-token": token,
        "x-client-id": creds.clientId,
        Accept: "application/json",
      },
    });

  let token = await getAccessToken(false);
  let res = await doRequest(token);

  if (res.status === 401) {
    logger.info(
      "Quran Foundation API returned 401; clearing token and retrying once",
    );
    cachedToken = null;
    token = await getAccessToken(true);
    res = await doRequest(token);
  }

  if (res.status === 403) {
    logger.error(
      { requiredScopes: REQUIRED_SCOPES },
      "Quran Foundation API returned 403: insufficient scopes or permission problem",
    );
    throw new QuranScopeError(
      "Quran Foundation API rejected the request due to missing required scopes.",
    );
  }

  if (!res.ok) {
    throw new Error(`Quran Foundation API error (${res.status})`);
  }

  return (await res.json()) as T;
}

function getFallbackForReference(reference: string): RealignVersePayload | null {
  const fallbacks = quranFallbacks as Record<string, FallbackEntry | undefined>;
  const entry = fallbacks[reference];
  if (!entry) return null;
  return {
    reference,
    arabic: entry.arabic,
    translation_name: entry.translation_name || QURAN_GLOBAL_CONFIG.translation_name,
    translation_text: cleanHtmlTags(entry.translation_text),
    audio_url: null,
  };
}

/**
 * Fetches a verse (Arabic text_uthmani, translation 85, reciter 7 audio) for the Realign step.
 * Falls back to local quran_fallbacks.json (with audio_url: null) if the API fails.
 */
export async function getRealignVerseByReference(
  reference: string,
): Promise<RealignVersePayload | null> {
  const creds = getCredentials();
  if (!creds) {
    return getFallbackForReference(reference);
  }

  try {
    const encodedRef = encodeURIComponent(reference);
    const params = new URLSearchParams({
      translations: String(QURAN_GLOBAL_CONFIG.translation_id),
      fields: "text_uthmani",
      audio: String(QURAN_GLOBAL_CONFIG.reciter_id),
    });

    const verseResponse = await fetchQuranApiJson<{
      verse?: {
        verse_key?: string;
        text_uthmani?: string;
        translations?: Array<{ text?: string; resource_name?: string }>;
        audio?: { url?: string; segments?: unknown };
      };
    }>(`/verses/by_key/${encodedRef}?${params.toString()}`);

    const verse = verseResponse.verse;
    if (!verse) {
      return getFallbackForReference(reference);
    }

    if (!hasLoggedAudioStructure) {
      hasLoggedAudioStructure = true;
      logger.info({ audio: verse.audio }, "Quran Foundation verse audio structure");
    }

    const arabic = verse.text_uthmani ?? "";
    const rawTranslation = verse.translations?.[0]?.text ?? "";
    const translationText = cleanHtmlTags(rawTranslation);

    if (!arabic && !translationText) {
      return getFallbackForReference(reference);
    }

    const audioUrl = buildAudioUrl(creds.audioBaseUrl, verse.audio?.url);

    return {
      reference: verse.verse_key || reference,
      arabic,
      translation_name: QURAN_GLOBAL_CONFIG.translation_name,
      translation_text: translationText,
      audio_url: audioUrl,
    };
  } catch (err) {
    logger.warn(
      {
        reference,
        err: err instanceof Error ? err.message : "unknown",
      },
      "Quran Foundation Content API unavailable; checking local fallback",
    );
    return getFallbackForReference(reference);
  }
}

function buildLegacyFallbackPayload(
  config: QuranOptionConfig,
): QuranReflectionPayload {
  return {
    option_id: config.option_id,
    status: "fallback",
    reference: config.reference,
    arabic_text: config.saved_arabic_text,
    translation_text: config.saved_text,
    translation_name: config.translation_name,
    tafsir_text: null,
    tafsir_name: null,
    source_label: config.reference
      ? `Quran ${config.reference}${config.translation_name ? ` — ${config.translation_name}` : ""}`
      : null,
    saved_text: config.saved_text,
  };
}

export async function getQuranReflectionForOption(
  optionId: string,
): Promise<QuranReflectionPayload | null> {
  const config = QURAN_OPTION_CONFIGS[optionId];
  if (!config) {
    return null;
  }

  const ref = getReferenceForOption(optionId);
  if (!ref) {
    return {
      option_id: config.option_id,
      status: "pending_confirmation",
      reference: null,
      arabic_text: null,
      translation_text: null,
      translation_name: null,
      tafsir_text: null,
      tafsir_name: null,
      source_label: null,
      saved_text: null,
    };
  }

  const verse = await getRealignVerseByReference(ref);
  if (!verse) {
    return buildLegacyFallbackPayload(config);
  }

  return {
    option_id: config.option_id,
    status: verse.audio_url ? "live" : "fallback",
    reference: verse.reference,
    arabic_text: verse.arabic,
    translation_text: verse.translation_text,
    translation_name: verse.translation_name,
    tafsir_text: null,
    tafsir_name: null,
    source_label: `Quran ${verse.reference} — ${verse.translation_name}`,
    saved_text: verse.translation_text,
  };
}
