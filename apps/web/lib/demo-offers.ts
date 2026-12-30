import type { SearchOffer } from "./price-check";

// Demonstration fixtures only. Replace with the search API response when the
// provider adapters and verification service are implemented.
export const demoOffers: SearchOffer[] = [
  {
    id: "demo-flight-1",
    category: "Flight",
    title: "New Delhi to Goa",
    subtitle: "Non-stop · 2h 35m · 1 adult",
    providerId: "skyscanner",
    providerName: "Skyscanner",
    amount: 7420,
    currency: "INR",
    status: "OK",
    checkedAt: "2026-12-30T04:05:00Z",
    confidence: 0.94,
    explanation:
      "No material mismatch was flagged in this example. Confirm the final fare and inclusions with the provider.",
    attributes: ["Cabin bag included", "Change fee may apply"],
  },
  {
    id: "demo-stay-1",
    category: "Stay",
    title: "Candolim Garden Stay",
    subtitle: "Candolim, Goa · 2 nights · 2 guests",
    providerId: "bookingcom",
    providerName: "Booking.com",
    amount: 8960,
    currency: "INR",
    status: "STALE",
    checkedAt: "2026-12-30T01:35:00Z",
    confidence: 0.78,
    explanation:
      "This example check is older than the freshness target. Recheck availability and taxes with the provider before booking.",
    attributes: ["Free cancellation", "Breakfast not included"],
  },
  {
    id: "demo-flight-2",
    category: "Flight",
    title: "New Delhi to Goa",
    subtitle: "1 stop · 4h 10m · 1 adult",
    providerId: "makemytrip",
    providerName: "MakeMyTrip",
    amount: 6890,
    currency: "INR",
    status: "UNVERIFIED",
    explanation:
      "Verification is unavailable in this example. The provider-sourced offer is still shown, but its details have not been cross-checked.",
    attributes: ["1 stop in Mumbai", "Baggage varies by fare"],
  },
  {
    id: "demo-flight-possible-duplicate",
    category: "Flight",
    title: "New Delhi to Goa",
    subtitle: "Non-stop · 2h 35m · 1 adult",
    providerId: "makemytrip",
    providerName: "MakeMyTrip",
    amount: 7420,
    currency: "INR",
    status: "DUPLICATE",
    checkedAt: "2026-12-30T04:05:00Z",
    confidence: 0.86,
    explanation:
      "This example looks similar to another offer. Both remain visible so travellers can compare provider rules and confirm the itinerary.",
    attributes: ["Same route and schedule", "Compare fare rules"],
  },
];
