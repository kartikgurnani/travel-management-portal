"use client";

import { useState } from "react";
import {
  canProceedWithProviderQuote,
  evaluateProviderReprice,
  providerQuoteConsentKey,
  type ProviderQuote,
  type ProviderRepriceOutcome,
  type RepriceDecision,
} from "@/lib/price-integrity";
import { formatINR } from "@/lib/price-check";

const displayedQuote: ProviderQuote = {
  offerToken: "demo-original-quote",
  providerId: "skyscanner",
  amountMinor: 742000,
  currency: "INR",
  fetchedAt: "2026-12-31T10:00:00.000Z",
  expiresAt: "2026-12-31T12:00:00.000Z",
  termsDigest: "demo-terms-v1",
};

type Scenario = "UNCHANGED" | "PRICE_CHANGED" | "UNAVAILABLE";

function createScenario(scenario: Scenario, now: Date, previousQuote: ProviderQuote): ProviderRepriceOutcome {
  if (scenario === "UNAVAILABLE") {
    return {
      kind: "UNAVAILABLE",
      attemptedAt: now.toISOString(),
      reason: "OUT_OF_STOCK",
    };
  }

  const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();
  return {
    kind: "AVAILABLE",
    quote: {
      ...previousQuote,
      offerToken: `demo-fresh-${scenario.toLowerCase()}`,
      amountMinor: scenario === "PRICE_CHANGED" ? 807000 : displayedQuote.amountMinor,
      fetchedAt: now.toISOString(),
      expiresAt,
    },
  };
}

function amountFromMinorUnits(amountMinor: number): number {
  return amountMinor / 100;
}

export function RepricingGateDemo() {
  const [decision, setDecision] = useState<RepriceDecision | null>(null);
  const [acceptedQuoteConsentKey, setAcceptedQuoteConsentKey] = useState<string | undefined>();
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);

  function runScenario(scenario: Scenario) {
    const now = new Date();
    const previousQuote: ProviderQuote = {
      ...displayedQuote,
      fetchedAt: new Date(now.getTime() - 5 * 60 * 1000).toISOString(),
      expiresAt: new Date(now.getTime() + 15 * 60 * 1000).toISOString(),
    };
    const outcome = createScenario(scenario, now, previousQuote);
    setDecision(evaluateProviderReprice(previousQuote, outcome, now));
    setAcceptedQuoteConsentKey(undefined);
    setSelectedScenario(scenario);
  }

  const demoMayProceed = decision
    ? canProceedWithProviderQuote(decision, acceptedQuoteConsentKey, new Date())
    : false;

  return (
    <section className="reprice-demo" aria-labelledby="reprice-demo-title">
      <div className="reprice-demo-header">
        <div>
          <p className="eyebrow">CHECKOUT SAFETY · INTERACTIVE DEMO</p>
          <h2 id="reprice-demo-title">The provider re-checks before booking</h2>
        </div>
        <span className="demo-only-tag">Simulated outcomes</span>
      </div>
      <p className="reprice-intro">
        An <strong>UNVERIFIED</strong> AI state does not erase the provider quote or make it bookable. Before a booking, the original provider must return a fresh quote. Try the sample outcomes below.
      </p>

      <div className="reprice-quote-strip">
        <div>
          <span>Currently displayed provider quote</span>
          <strong>{formatINR(amountFromMinorUnits(displayedQuote.amountMinor))}</strong>
        </div>
        <span className="quote-provider">Skyscanner · sample only</span>
      </div>

      <div className="scenario-controls" role="group" aria-label="Simulate a provider re-price result">
        <button type="button" onClick={() => runScenario("UNCHANGED")} aria-pressed={selectedScenario === "UNCHANGED"}>
          Same price confirmed
        </button>
        <button type="button" onClick={() => runScenario("PRICE_CHANGED")} aria-pressed={selectedScenario === "PRICE_CHANGED"}>
          Price increased
        </button>
        <button type="button" onClick={() => runScenario("UNAVAILABLE")} aria-pressed={selectedScenario === "UNAVAILABLE"}>
          Offer unavailable
        </button>
      </div>

      <div className="reprice-result" aria-live="polite" aria-atomic="true">
        {!decision ? (
          <p className="reprice-placeholder">Choose a scenario to see the safe next step. No request is sent to a supplier.</p>
        ) : decision.action === "BLOCK_CHECKOUT" ? (
          <div className="gate-result gate-blocked">
            <span className="gate-status">Checkout blocked in this scenario</span>
            <p>{decision.message} The older {formatINR(amountFromMinorUnits(displayedQuote.amountMinor))} quote cannot be used for booking.</p>
          </div>
        ) : decision.action === "CONFIRMED" ? (
          <div className="gate-result gate-confirmed">
            <span className="gate-status">Same price and terms confirmed</span>
            <p>Fresh provider quote: <strong>{formatINR(amountFromMinorUnits(decision.freshQuote.amountMinor))}</strong>. A live booking API would continue only with this fresh quote token.</p>
          </div>
        ) : (
          <div className="gate-result gate-consent">
            <span className="gate-status">Changed quote · traveller consent required</span>
            <p>
              Previous: <strong>{formatINR(amountFromMinorUnits(decision.previousQuote.amountMinor))}</strong>
              {" → "}New provider quote: <strong>{formatINR(amountFromMinorUnits(decision.freshQuote.amountMinor))}</strong>
              {decision.deltaMinor !== undefined ? ` (${decision.deltaMinor >= 0 ? "+" : "−"}${formatINR(Math.abs(decision.deltaMinor) / 100)})` : " (currency also changed)"}.
            </p>
            <p className="change-reasons">Changed: {decision.changeReasons.map((reason) => reason.replaceAll("_", " ").toLowerCase()).join(", ")}.</p>
            {acceptedQuoteConsentKey === providerQuoteConsentKey(decision.freshQuote) ? (
              <p className="consent-recorded">Sample consent is bound to this refreshed quote. No booking or payment was started.</p>
            ) : (
              <button
                className="accept-quote-button"
                type="button"
                onClick={() => setAcceptedQuoteConsentKey(providerQuoteConsentKey(decision.freshQuote))}
              >
                Accept updated quote for this demo
              </button>
            )}
          </div>
        )}
      </div>

      <p className={`reprice-footnote${demoMayProceed ? " reprice-footnote-ready" : ""}`}>
        {demoMayProceed
          ? "Policy check passed for the fresh sample quote only. Booking and payment are not connected."
          : "No old or AI-generated amount can pass this gate. Live enforcement must run again on the server."}
      </p>
    </section>
  );
}
