import type { PriceCheckStatus, ProviderId } from "./price-check";

export type AdvisoryStatus = Exclude<PriceCheckStatus, "UNVERIFIED">;
export type ModelAlias = "price.extract.fast" | "price.verify.standard" | "price.verify.premium";
export type ProviderPath =
  | "manus_proxy"
  | "openai_direct"
  | "anthropic_direct"
  | "vertex_ai"
  | "azure_openai"
  | "azure_ai_foundry";

/** A server-owned quote snapshot; amounts are integer minor units. */
export interface ProviderQuote {
  offerToken: string;
  providerId: ProviderId;
  amountMinor: number;
  currency: string;
  fetchedAt: string;
  expiresAt: string;
  termsDigest: string;
}

export interface AdvisoryVerdict {
  offerToken: string;
  providerId?: ProviderId;
  status: AdvisoryStatus;
  confidence: number;
  modelAlias: ModelAlias;
  modelId?: string;
  providerPath?: ProviderPath;
  checkedAt: string;
  explanation?: string;
}

export type VerificationFailureReason =
  | "TIMEOUT"
  | "NO_ELIGIBLE_MODEL"
  | "SCHEMA_INVALID"
  | "LOW_CONFIDENCE_AFTER_ESCALATION"
  | "BUDGET_EXHAUSTED";

export type VerificationAttempt =
  | { kind: "VERDICT"; verdict: unknown }
  | { kind: "FAILED"; reason: VerificationFailureReason };

export interface VerificationDisplay {
  status: PriceCheckStatus;
  providerQuote: ProviderQuote;
  explanation: string;
  checkedAt?: string;
  confidence?: number;
  modelId?: string;
  fallbackReason?: VerificationFailureReason | "INVALID_VERDICT";
}

const fallbackCopy: Record<VerificationFailureReason | "INVALID_VERDICT", string> = {
  TIMEOUT: "AI verification did not respond. The provider offer remains visible and unverified.",
  NO_ELIGIBLE_MODEL: "No available model met the verification requirements. The provider offer remains visible and unverified.",
  SCHEMA_INVALID: "The model response did not pass validation. The provider offer remains visible and unverified.",
  LOW_CONFIDENCE_AFTER_ESCALATION: "The check remained uncertain after escalation. The provider offer remains visible and unverified.",
  BUDGET_EXHAUSTED: "The verification budget is unavailable. The provider offer remains visible and unverified.",
  INVALID_VERDICT: "No valid advisory verdict was recorded. The provider offer remains visible and unverified.",
};

const advisoryStatuses = new Set<AdvisoryStatus>(["OK", "SUSPECT", "STALE", "DUPLICATE"]);
const providerIds = new Set<ProviderId>(["skyscanner", "makemytrip", "bookingcom"]);
const modelAliases = new Set<ModelAlias>(["price.extract.fast", "price.verify.standard", "price.verify.premium"]);
const providerPaths = new Set<ProviderPath>([
  "manus_proxy",
  "openai_direct",
  "anthropic_direct",
  "vertex_ai",
  "azure_openai",
  "azure_ai_foundry",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validTimestamp(value: unknown): value is string {
  return typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
    Number.isFinite(Date.parse(value));
}

function parseVerdict(
  value: unknown,
  providerQuote: ProviderQuote,
  minConfidence: number,
  now: Date,
): AdvisoryVerdict | undefined {
  if (!isRecord(value)) return undefined;
  const allowedKeys = new Set([
    "offerToken", "providerId", "status", "confidence", "modelAlias", "modelId", "providerPath", "explanation", "checkedAt",
  ]);
  if (Object.keys(value).some((key) => !allowedKeys.has(key))) return undefined;
  if (typeof value.offerToken !== "string" || value.offerToken !== providerQuote.offerToken) return undefined;
  if (value.providerId !== undefined &&
      (typeof value.providerId !== "string" || !providerIds.has(value.providerId as ProviderId) || value.providerId !== providerQuote.providerId)) return undefined;
  if (typeof value.status !== "string" || !advisoryStatuses.has(value.status as AdvisoryStatus)) return undefined;
  if (typeof value.modelAlias !== "string" || !modelAliases.has(value.modelAlias as ModelAlias)) return undefined;
  if (value.modelId !== undefined && typeof value.modelId !== "string") return undefined;
  if (value.providerPath !== undefined &&
      (typeof value.providerPath !== "string" || !providerPaths.has(value.providerPath as ProviderPath))) return undefined;
  if (typeof value.confidence !== "number" || !Number.isFinite(value.confidence) || value.confidence < minConfidence || value.confidence > 1) return undefined;
  if (!validTimestamp(value.checkedAt) || Date.parse(value.checkedAt) > now.getTime()) return undefined;
  if (value.explanation !== undefined && (typeof value.explanation !== "string" || value.explanation.length > 500)) return undefined;

  return {
    offerToken: value.offerToken,
    providerId: value.providerId as ProviderId | undefined,
    status: value.status as AdvisoryStatus,
    confidence: value.confidence,
    modelAlias: value.modelAlias as ModelAlias,
    modelId: value.modelId as string | undefined,
    providerPath: value.providerPath as ProviderPath | undefined,
    checkedAt: value.checkedAt,
    explanation: value.explanation as string | undefined,
  };
}

/**
 * Resolve the advisory state without allowing the model response to replace
 * the provider quote. A missing, failed, malformed, or low-confidence verdict
 * becomes UNVERIFIED and carries no fabricated AI metadata.
 */
export function resolveVerificationDisplay(
  providerQuote: ProviderQuote,
  attempt: VerificationAttempt,
  options: { minConfidence?: number; now?: Date } = {},
): VerificationDisplay {
  const now = options.now ?? new Date();
  const minConfidence = options.minConfidence ?? 0.85;

  if (attempt.kind === "FAILED") {
    return {
      status: "UNVERIFIED",
      providerQuote: { ...providerQuote },
      explanation: fallbackCopy[attempt.reason],
      fallbackReason: attempt.reason,
    };
  }

  const verdict = parseVerdict(attempt.verdict, providerQuote, 0, now);
  if (!verdict) {
    return {
      status: "UNVERIFIED",
      providerQuote: { ...providerQuote },
      explanation: fallbackCopy.INVALID_VERDICT,
      fallbackReason: "INVALID_VERDICT",
    };
  }
  if (verdict.confidence < minConfidence) {
    return {
      status: "UNVERIFIED",
      providerQuote: { ...providerQuote },
      explanation: fallbackCopy.LOW_CONFIDENCE_AFTER_ESCALATION,
      fallbackReason: "LOW_CONFIDENCE_AFTER_ESCALATION",
    };
  }

  return {
    status: verdict.status,
    providerQuote: { ...providerQuote },
    explanation: verdict.explanation ?? "No additional explanation was provided.",
    checkedAt: verdict.checkedAt,
    confidence: verdict.confidence,
    modelId: verdict.modelId,
  };
}

export type ProviderRepriceOutcome =
  | { kind: "AVAILABLE"; quote: ProviderQuote }
  | {
      kind: "UNAVAILABLE";
      attemptedAt: string;
      reason: "OFFER_EXPIRED" | "OUT_OF_STOCK" | "PROVIDER_UNAVAILABLE" | "ADAPTER_ERROR";
    };

export type RepriceBlockReason =
  | "OFFER_UNAVAILABLE"
  | "INVALID_OR_EXPIRED_QUOTE"
  | "PROVIDER_MISMATCH";

export type RepriceDecision =
  | { action: "BLOCK_CHECKOUT"; reason: RepriceBlockReason; message: string }
  | { action: "CONFIRMED"; freshQuote: ProviderQuote; message: string }
  | {
      action: "CONSENT_REQUIRED";
      previousQuote: ProviderQuote;
      freshQuote: ProviderQuote;
      changeReasons: Array<"PRICE_CHANGED" | "CURRENCY_CHANGED" | "TERMS_CHANGED">;
      deltaMinor?: number;
      message: string;
    };

function isProviderQuote(value: unknown): value is ProviderQuote {
  if (!isRecord(value)) return false;
  return (
    typeof value.offerToken === "string" && value.offerToken.trim() !== "" &&
    typeof value.providerId === "string" && providerIds.has(value.providerId as ProviderId) &&
    typeof value.amountMinor === "number" && Number.isSafeInteger(value.amountMinor) && value.amountMinor > 0 &&
    typeof value.currency === "string" && /^[A-Z]{3}$/.test(value.currency) &&
    validTimestamp(value.fetchedAt) && validTimestamp(value.expiresAt) &&
    Date.parse(value.expiresAt) > Date.parse(value.fetchedAt) &&
    typeof value.termsDigest === "string" && value.termsDigest.trim() !== ""
  );
}

function block(reason: RepriceBlockReason, message: string): RepriceDecision {
  return { action: "BLOCK_CHECKOUT", reason, message };
}

/** Compare the old provider quote with a fresh response from the same provider. */
export function evaluateProviderReprice(
  previousQuote: ProviderQuote,
  outcome: ProviderRepriceOutcome,
  now: Date = new Date(),
): RepriceDecision {
  if (outcome.kind === "UNAVAILABLE") {
    return block("OFFER_UNAVAILABLE", "The provider could not confirm this offer. Do not book using the older quote.");
  }

  const freshQuote = outcome.quote;
  if (!isProviderQuote(previousQuote) || !isProviderQuote(freshQuote)) {
    return block("INVALID_OR_EXPIRED_QUOTE", "A valid provider quote is not available. Search again before booking.");
  }
  if (freshQuote.providerId !== previousQuote.providerId) {
    return block("PROVIDER_MISMATCH", "The refreshed quote did not come from the original provider. Checkout is blocked.");
  }
  if (
    Date.parse(previousQuote.fetchedAt) > now.getTime() ||
    Date.parse(previousQuote.expiresAt) <= now.getTime() ||
    Date.parse(freshQuote.fetchedAt) > now.getTime() ||
    Date.parse(freshQuote.expiresAt) <= now.getTime()
  ) {
    return block("INVALID_OR_EXPIRED_QUOTE", "The original or refreshed provider quote is expired or has an invalid timestamp. Search again.");
  }

  const changeReasons: Array<"PRICE_CHANGED" | "CURRENCY_CHANGED" | "TERMS_CHANGED"> = [];
  if (freshQuote.amountMinor !== previousQuote.amountMinor) changeReasons.push("PRICE_CHANGED");
  if (freshQuote.currency !== previousQuote.currency) changeReasons.push("CURRENCY_CHANGED");
  if (freshQuote.termsDigest !== previousQuote.termsDigest) changeReasons.push("TERMS_CHANGED");

  if (changeReasons.length === 0) {
    return {
      action: "CONFIRMED",
      freshQuote: { ...freshQuote },
      message: "The original provider confirmed the same amount, currency, and material terms.",
    };
  }

  const deltaMinor = freshQuote.currency === previousQuote.currency
    ? freshQuote.amountMinor - previousQuote.amountMinor
    : undefined;

  return {
    action: "CONSENT_REQUIRED",
    previousQuote: { ...previousQuote },
    freshQuote: { ...freshQuote },
    changeReasons,
    deltaMinor,
    message: "The provider returned a changed quote. Show the changes and obtain traveller consent before booking.",
  };
}

/** Stable client-side key for consent UI; production must use a server-owned quote revision/token. */
export function providerQuoteConsentKey(quote: ProviderQuote): string {
  return JSON.stringify([
    quote.offerToken,
    quote.amountMinor,
    quote.currency,
    quote.termsDigest,
    quote.fetchedAt,
    quote.expiresAt,
  ]);
}

/**
 * Application-level guard only. The booking API must repeat this check
 * server-side and bind consent to its own fresh provider quote revision.
 */
export function canProceedWithProviderQuote(
  decision: RepriceDecision,
  acceptedQuoteConsentKey?: string,
  now: Date = new Date(),
): boolean {
  if (decision.action === "BLOCK_CHECKOUT") return false;
  const quote = decision.freshQuote;
  if (!isProviderQuote(quote) || Date.parse(quote.expiresAt) <= now.getTime()) return false;
  if (decision.action === "CONFIRMED") return true;
  return acceptedQuoteConsentKey === providerQuoteConsentKey(quote);
}
