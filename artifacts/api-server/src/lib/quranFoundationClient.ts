import { logger } from "./logger";
import {
  QURAN_OPTION_CONFIGS,
  type QuranOptionConfig,
} from "../data/quranConfig";

const REQUIRED_SCOPES =
  "content.quran.read content.translations.read content.tafsirs.read";

// Production Quran Foundation Content API endpoints only (never api.quran.com, never mixed with pre-live)
const DEFAULT_OAUTH_URL = "https://oauth2.quran.foundation/oauth2/token";
const DEFAULT_API_BASE_URL = "https://apis.quran.foundation/content/api/v4";

// Renew cached token proactively before 3600s expiry (120s safety margin)
const TOKEN_RENEWAL_BUFFER_MS = 120 * 1000;
const MAX_TOKEN_TTL_MS = 3600 * 1000;

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
}

let cachedToken: CachedToken | null = null;

export class QuranScopeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "QuranScopeError";
  }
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

function getCredentials(): {
  clientId: string;
  clientSecret: string;
  oauthUrl: string;
  apiBaseUrl: string;
} | null {
  const clientId = process.env["QURAN_FOUNDATION_CLIENT_ID"]?.trim();
  const clientSecret = process.env["QURAN_FOUNDATION_CLIENT_SECRET"]?.trim();
  if (!clientId || !clientSecret) {
    return null;
  }
  return {
    clientId,
    clientSecret,
    oauthUrl:
      process.env["QURAN_FOUNDATION_OAUTH_URL"]?.trim() || DEFAULT_OAUTH_URL,
    apiBaseUrl:
      process.env["QURAN_FOUNDATION_API_BASE_URL"]?.trim() ||
      DEFAULT_API_BASE_URL,
  };
}

export function getQuranIntegrationStatus(): {
  configured: boolean;
  mode: "pending_confirmation" | "live" | "fallback";
} {
  const hasCredentials = getCredentials() !== null;
  const hasConfirmedOption = Object.values(QURAN_OPTION_CONFIGS).some(
    (entry) => entry.confirmed && entry.reference !== null,
  );

  if (!hasConfirmedOption) {
    return { configured: false, mode: "pending_confirmation" };
  }
  if (hasCredentials) {
    return { configured: true, mode: "live" };
  }
  return { configured: false, mode: "fallback" };
}

/**
 * Cleans HTML tags (including footnote superscripts) from Quran translation/tafsir text.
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

  const response = await fetch(creds.oauthUrl, {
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
 * - Never logs tokens.
 */
async function fetchQuranApiJson<T>(path: string): Promise<T> {
  const creds = getCredentials();
  if (!creds) {
    throw new Error("Quran Foundation API credentials are not configured.");
  }

  const url = `${creds.apiBaseUrl}${path}`;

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
      { path },
      "Quran Foundation API returned 401; refreshing token and retrying once",
    );
    cachedToken = null;
    token = await getAccessToken(true);
    res = await doRequest(token);
  }

  if (res.status === 403) {
    logger.error(
      { path, requiredScopes: REQUIRED_SCOPES },
      "Quran Foundation API returned 403: insufficient scopes or permission problem",
    );
    throw new QuranScopeError(
      "Quran Foundation API rejected the request due to missing required scopes.",
    );
  }

  if (!res.ok) {
    throw new Error(`Quran Foundation API error (${res.status}) for ${path}`);
  }

  return (await res.json()) as T;
}

function buildFallbackPayload(
  config: QuranOptionConfig,
): QuranReflectionPayload {
  return {
    option_id: config.option_id,
    status: "fallback",
    reference: config.reference,
    arabic_text: config.saved_arabic_text,
    translation_text: config.saved_text,
    translation_name: config.translation_name,
    tafsir_text: config.saved_tafsir,
    tafsir_name: config.tafsir_name,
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

  // Until Rizwi confirms the exact Quran reference for this option, never invent or fetch unconfirmed text.
  if (!config.confirmed || !config.reference) {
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

  // If credentials are not yet configured, return the saved fallback copy.
  if (!getCredentials()) {
    return buildFallbackPayload(config);
  }

  try {
    const encodedRef = encodeURIComponent(config.reference);
    const params = new URLSearchParams({
      fields: "text_uthmani",
    });
    if (config.translation_id !== null) {
      params.set("translations", String(config.translation_id));
    }

    const verseResponse = await fetchQuranApiJson<{
      verse?: {
        text_uthmani?: string;
        translations?: Array<{ text?: string; resource_name?: string }>;
      };
    }>(`/verses/by_key/${encodedRef}?${params.toString()}`);

    const arabicText =
      verseResponse.verse?.text_uthmani ?? config.saved_arabic_text;
    const rawTranslation = verseResponse.verse?.translations?.[0]?.text ?? null;
    const translationText = rawTranslation
      ? cleanHtmlTags(rawTranslation)
      : config.saved_text;
    const translationName =
      verseResponse.verse?.translations?.[0]?.resource_name ??
      config.translation_name;

    let tafsirText: string | null = config.saved_tafsir;
    let tafsirName: string | null = config.tafsir_name;

    if (config.tafsir_id !== null) {
      try {
        const tafsirResponse = await fetchQuranApiJson<{
          tafsir?: { text?: string; resource_name?: string };
        }>(`/tafsirs/${config.tafsir_id}/by_ayah/${encodedRef}`);
        if (tafsirResponse.tafsir?.text) {
          tafsirText = cleanHtmlTags(tafsirResponse.tafsir.text);
        }
        if (tafsirResponse.tafsir?.resource_name) {
          tafsirName = tafsirResponse.tafsir.resource_name;
        }
      } catch (tafsirErr) {
        if (tafsirErr instanceof QuranScopeError) {
          throw tafsirErr;
        }
        logger.warn(
          { optionId, err: tafsirErr instanceof Error ? tafsirErr.message : "unknown" },
          "Tafsir fetch unavailable; continuing without live tafsir",
        );
      }
    }

    return {
      option_id: config.option_id,
      status: "live",
      reference: config.reference,
      arabic_text: arabicText,
      translation_text: translationText,
      translation_name: translationName,
      tafsir_text: tafsirText,
      tafsir_name: tafsirName,
      source_label: `Quran ${config.reference}${translationName ? ` — ${translationName}` : ""}`,
      saved_text: config.saved_text,
    };
  } catch (err) {
    logger.warn(
      {
        optionId,
        err: err instanceof Error ? err.message : "unknown",
      },
      "Quran Foundation Content API unavailable; serving saved fallback copy",
    );
    return buildFallbackPayload(config);
  }
}
