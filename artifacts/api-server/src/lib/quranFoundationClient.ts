import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { logger } from "./logger";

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
const API_TIMEOUT_MS = 8000;

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
}

interface FallbackEntry {
  arabic: string;
  translation_name: string;
  translation_text: string;
}

export interface RealignVersePayload {
  reference: string;
  arabic: string;
  translation_name: string;
  translation_text: string;
  audio_url: string | null;
}

let cachedToken: CachedToken | null = null;
let cachedFallbacks: Record<string, FallbackEntry> | null = null;
let hasLoggedAudioStructure = false;

export class QuranScopeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "QuranScopeError";
  }
}

function loadFallbacks(): Record<string, FallbackEntry> {
  if (cachedFallbacks) return cachedFallbacks;

  const candidates = [
    path.resolve(process.cwd(), "fallbacks.json"),
    path.resolve(process.cwd(), "../../fallbacks.json"),
  ];

  for (const filePath of candidates) {
    if (existsSync(filePath)) {
      const raw = readFileSync(filePath, "utf-8");
      cachedFallbacks = JSON.parse(raw) as Record<string, FallbackEntry>;
      return cachedFallbacks;
    }
  }

  logger.error("fallbacks.json could not be located");
  cachedFallbacks = {};
  return cachedFallbacks;
}

export function isKnownVerseReference(reference: string): boolean {
  const fallbacks = loadFallbacks();
  return Object.prototype.hasOwnProperty.call(fallbacks, reference);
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

function buildAudioUrl(
  audioBase: string,
  rawPath: string | null | undefined,
): string | null {
  if (!rawPath || typeof rawPath !== "string") return null;
  const trimmed = rawPath.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (!audioBase) return null;
  const base = trimTrailingSlash(audioBase);
  const cleanPath = trimmed.replace(/^\/+/, "");
  return `${base}/${cleanPath}`;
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
    signal: AbortSignal.timeout(API_TIMEOUT_MS),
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
async function fetchQuranApiJson<T>(apiPath: string): Promise<T> {
  const creds = getCredentials();
  if (!creds) {
    throw new Error("Quran Foundation API credentials are not configured.");
  }

  const apiRoot = creds.apiBaseUrl.endsWith("/content/api/v4")
    ? creds.apiBaseUrl
    : `${creds.apiBaseUrl}/content/api/v4`;
  const url = `${apiRoot}${apiPath}`;

  const doRequest = async (token: string) =>
    fetch(url, {
      headers: {
        "x-auth-token": token,
        "x-client-id": creds.clientId,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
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
  const fallbacks = loadFallbacks();
  const entry = fallbacks[reference];
  if (!entry) return null;
  return {
    reference,
    arabic: entry.arabic,
    translation_name:
      entry.translation_name || QURAN_GLOBAL_CONFIG.translation_name,
    translation_text: cleanHtmlTags(entry.translation_text),
    audio_url: null,
  };
}

/**
 * Expands a single verse reference ("11:114") or verse range ("103:1-3")
 * into its individual verse keys.
 */
function expandVerseReference(reference: string): string[] {
  const match = /^(\d+):(\d+)-(\d+)$/.exec(reference.trim());
  if (!match) return [reference.trim()];
  const surah = match[1];
  const start = Number(match[2]);
  const end = Number(match[3]);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start || end - start > 20) {
    return [reference.trim()];
  }
  const keys: string[] = [];
  for (let ayah = start; ayah <= end; ayah++) {
    keys.push(`${surah}:${ayah}`);
  }
  return keys;
}

async function fetchSingleVerseFromApi(
  verseKey: string,
  audioBaseUrl: string,
): Promise<{ arabic: string; translationText: string; audioUrl: string | null } | null> {
  const encodedRef = encodeURIComponent(verseKey);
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
  if (!verse) return null;

  if (!hasLoggedAudioStructure) {
    hasLoggedAudioStructure = true;
    logger.info(
      { audio: verse.audio },
      "Quran Foundation verse audio structure",
    );
  }

  const arabic = (verse.text_uthmani ?? "").trim();
  const rawTranslation = verse.translations?.[0]?.text ?? "";
  const translationText = cleanHtmlTags(rawTranslation);

  if (!arabic && !translationText) return null;

  return {
    arabic,
    translationText,
    audioUrl: buildAudioUrl(audioBaseUrl, verse.audio?.url),
  };
}

/**
 * Fetches a verse or verse range (Arabic text_uthmani, translation 85, reciter 7 audio) for the Realign step.
 * Uses root fallbacks.json (with audio_url: null) only if the API fails or times out.
 */
export async function getRealignVerseByReference(
  reference: string,
): Promise<RealignVersePayload | null> {
  if (!isKnownVerseReference(reference)) {
    return null;
  }

  const creds = getCredentials();
  if (!creds) {
    return getFallbackForReference(reference);
  }

  try {
    const keys = expandVerseReference(reference);
    const parts: Array<{ arabic: string; translationText: string; audioUrl: string | null }> = [];
    for (const key of keys) {
      const part = await fetchSingleVerseFromApi(key, creds.audioBaseUrl);
      if (!part) {
        return getFallbackForReference(reference);
      }
      parts.push(part);
    }

    const arabic = parts
      .map((p) => p.arabic)
      .filter(Boolean)
      .join(" ");
    const translationText = parts
      .map((p) => p.translationText)
      .filter(Boolean)
      .join(" ");

    if (!arabic && !translationText) {
      return getFallbackForReference(reference);
    }

    return {
      reference,
      arabic,
      translation_name: QURAN_GLOBAL_CONFIG.translation_name,
      translation_text: translationText,
      audio_url: parts[0]?.audioUrl ?? null,
    };
  } catch (err) {
    logger.warn(
      {
        reference,
        err: err instanceof Error ? err.message : "unknown",
      },
      "Quran Foundation Content API unavailable or timed out; serving fallback",
    );
    return getFallbackForReference(reference);
  }
}
