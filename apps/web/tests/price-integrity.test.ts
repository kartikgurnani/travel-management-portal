import { describe, expect, it } from "vitest";
import {
  canProceedWithProviderQuote,
  evaluateProviderReprice,
  providerQuoteConsentKey,
  resolveVerificationDisplay,
  type ProviderQuote,
  type ProviderRepriceOutcome,
} from "../lib/price-integrity";

const now = new Date("2026-12-31T12:00:00.000Z");

function quote(overrides: Partial<ProviderQuote> = {}): ProviderQuote {
  return {
    offerToken: "opaque-provider-token-v1",
    providerId: "skyscanner",
    amountMinor: 742000,
    currency: "INR",
    fetchedAt: "2026-12-31T11:00:00.000Z",
    expiresAt: "2026-12-31T13:00:00.000Z",
    termsDigest: "terms-sha256-v1",
    ...overrides,
  };
}

function available(quoteSnapshot: ProviderQuote): ProviderRepriceOutcome {
  return { kind: "AVAILABLE", quote: quoteSnapshot };
}

describe("resolveVerificationDisplay", () => {
  it.each([
    "TIMEOUT",
    "NO_ELIGIBLE_MODEL",
    "SCHEMA_INVALID",
    "LOW_CONFIDENCE_AFTER_ESCALATION",
    "BUDGET_EXHAUSTED",
  ] as const)("keeps the provider quote and marks %s as unverified", (reason) => {
    const sourceQuote = quote();
    const display = resolveVerificationDisplay(
      sourceQuote,
      { kind: "FAILED", reason },
      { now },
    );

    expect(display.status).toBe("UNVERIFIED");
    expect(display.providerQuote.amountMinor).toBe(sourceQuote.amountMinor);
    expect(display.providerQuote.providerId).toBe(sourceQuote.providerId);
    expect(display.fallbackReason).toBe(reason);
    expect(display.checkedAt).toBeUndefined();
    expect(display.confidence).toBeUndefined();
    expect(display.modelId).toBeUndefined();
  });

  it("uses a valid advisory verdict without allowing it to change the quote", () => {
    const sourceQuote = quote();
    const display = resolveVerificationDisplay(
      sourceQuote,
      {
        kind: "VERDICT",
        verdict: {
          offerToken: sourceQuote.offerToken,
          status: "OK",
          confidence: 0.94,
          modelAlias: "price.verify.standard",
          modelId: "live-model-id",
          checkedAt: "2026-12-31T11:30:00.000Z",
          explanation: "No mismatch flagged.",
        },
      },
      { now },
    );

    expect(display.status).toBe("OK");
    expect(display.providerQuote.amountMinor).toBe(742000);
    expect(display.checkedAt).toBe("2026-12-31T11:30:00.000Z");
  });

  it("rejects a mismatched offer token or model-supplied price and keeps the provider amount", () => {
    const sourceQuote = quote();
    const mismatchedToken = resolveVerificationDisplay(
      sourceQuote,
      {
        kind: "VERDICT",
        verdict: {
          offerToken: "different-offer-token",
          status: "OK",
          confidence: 0.94,
          modelAlias: "price.verify.standard",
          checkedAt: "2026-12-31T11:30:00.000Z",
        },
      },
      { now },
    );
    const suppliedPrice = resolveVerificationDisplay(
      sourceQuote,
      {
        kind: "VERDICT",
        verdict: {
          offerToken: sourceQuote.offerToken,
          status: "OK",
          confidence: 0.94,
          modelAlias: "price.verify.standard",
          checkedAt: "2026-12-31T11:30:00.000Z",
          amountMinor: 1,
        },
      },
      { now },
    );

    expect(mismatchedToken.status).toBe("UNVERIFIED");
    expect(suppliedPrice.status).toBe("UNVERIFIED");
    expect(suppliedPrice.providerQuote.amountMinor).toBe(sourceQuote.amountMinor);
    expect(suppliedPrice.modelId).toBeUndefined();
  });

  it("rejects a non-RFC3339 check timestamp", () => {
    const display = resolveVerificationDisplay(
      quote(),
      {
        kind: "VERDICT",
        verdict: {
          offerToken: "opaque-provider-token-v1",
          status: "OK",
          confidence: 0.94,
          modelAlias: "price.verify.standard",
          checkedAt: "2026-12-31",
        },
      },
      { now },
    );

    expect(display.status).toBe("UNVERIFIED");
    expect(display.checkedAt).toBeUndefined();
  });

  it("marks a low-confidence verdict unverified after upstream escalation is complete", () => {
    const display = resolveVerificationDisplay(
      quote(),
      {
        kind: "VERDICT",
        verdict: {
          offerToken: "opaque-provider-token-v1",
          status: "OK",
          confidence: 0.61,
          modelAlias: "price.verify.standard",
          modelId: "model-id",
          checkedAt: "2026-12-31T11:30:00.000Z",
        },
      },
      { now, minConfidence: 0.85 },
    );

    expect(display.status).toBe("UNVERIFIED");
    expect(display.fallbackReason).toBe("LOW_CONFIDENCE_AFTER_ESCALATION");
    expect(display.modelId).toBeUndefined();
  });
});

describe("evaluateProviderReprice", () => {
  it("allows the next step only after the original provider confirms an unchanged fresh quote", () => {
    const previous = quote();
    const fresh = quote({
      offerToken: "opaque-provider-token-v2",
      fetchedAt: "2026-12-31T11:55:00.000Z",
      expiresAt: "2026-12-31T12:15:00.000Z",
    });
    const decision = evaluateProviderReprice(previous, available(fresh), now);

    expect(decision.action).toBe("CONFIRMED");
    expect(canProceedWithProviderQuote(decision, undefined, now)).toBe(true);
    expect(canProceedWithProviderQuote(decision, undefined, new Date("2026-12-31T12:15:00.000Z"))).toBe(false);
  });

  it("requires consent bound to the exact fresh quote facts when price changes", () => {
    const fresh = quote({
      amountMinor: 807000,
      fetchedAt: "2026-12-31T11:55:00.000Z",
      expiresAt: "2026-12-31T12:15:00.000Z",
    });
    const decision = evaluateProviderReprice(quote(), available(fresh), now);

    expect(decision.action).toBe("CONSENT_REQUIRED");
    if (decision.action !== "CONSENT_REQUIRED") throw new Error("Expected consent decision");
    expect(decision.deltaMinor).toBe(65000);
    expect(canProceedWithProviderQuote(decision, undefined, now)).toBe(false);
    expect(canProceedWithProviderQuote(decision, "another-quote-token", now)).toBe(false);
    expect(canProceedWithProviderQuote(decision, providerQuoteConsentKey(quote()), now)).toBe(false);
    expect(canProceedWithProviderQuote(decision, providerQuoteConsentKey(fresh), now)).toBe(true);
    expect(canProceedWithProviderQuote(decision, providerQuoteConsentKey(fresh), new Date("2026-12-31T12:15:00.000Z"))).toBe(false);
  });

  it("requires consent when material terms change even if the amount is unchanged", () => {
    const fresh = quote({
      offerToken: "opaque-provider-token-v2",
      termsDigest: "terms-sha256-v2",
      fetchedAt: "2026-12-31T11:55:00.000Z",
      expiresAt: "2026-12-31T12:15:00.000Z",
    });
    const decision = evaluateProviderReprice(quote(), available(fresh), now);

    expect(decision.action).toBe("CONSENT_REQUIRED");
    if (decision.action !== "CONSENT_REQUIRED") throw new Error("Expected consent decision");
    expect(decision.changeReasons).toContain("TERMS_CHANGED");
    expect(decision.deltaMinor).toBe(0);
  });

  it("blocks checkout when the provider cannot confirm the offer", () => {
    const decision = evaluateProviderReprice(quote(), {
      kind: "UNAVAILABLE",
      attemptedAt: "2026-12-31T11:55:00.000Z",
      reason: "OUT_OF_STOCK",
    }, now);

    expect(decision.action).toBe("BLOCK_CHECKOUT");
    expect(canProceedWithProviderQuote(decision, undefined, now)).toBe(false);
  });

  it("blocks a provider mismatch and an expired fresh quote", () => {
    const mismatch = evaluateProviderReprice(
      quote(),
      available(quote({ providerId: "makemytrip" })),
      now,
    );
    const expired = evaluateProviderReprice(
      quote(),
      available(quote({
        fetchedAt: "2026-12-31T11:00:00.000Z",
        expiresAt: "2026-12-31T11:59:00.000Z",
      })),
      now,
    );

    expect(mismatch).toMatchObject({ action: "BLOCK_CHECKOUT", reason: "PROVIDER_MISMATCH" });
    expect(expired).toMatchObject({ action: "BLOCK_CHECKOUT", reason: "INVALID_OR_EXPIRED_QUOTE" });
  });

  it("does not revive an expired original quote token", () => {
    const previous = quote({ expiresAt: "2026-12-31T11:59:00.000Z" });
    const fresh = quote({
      offerToken: "opaque-provider-token-v2",
      fetchedAt: "2026-12-31T11:55:00.000Z",
      expiresAt: "2026-12-31T12:15:00.000Z",
    });
    const decision = evaluateProviderReprice(previous, available(fresh), now);

    expect(decision).toMatchObject({ action: "BLOCK_CHECKOUT", reason: "INVALID_OR_EXPIRED_QUOTE" });
  });
});
