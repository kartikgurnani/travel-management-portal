export type DemoDeal = {
  id: string;
  category: "Flight" | "Hotel" | "Package";
  origin?: string;
  destination: string;
  title: string;
  description: string;
  amount: number;
  currency: "INR";
  supplier: string;
  travelWindow: string;
  sampleOnly: true;
};

// Static, fictional preview data. It is not a live quote or an available offer.
export const demoDeals: DemoDeal[] = [
  {
    id: "deal-flight-goa",
    category: "Flight",
    origin: "New Delhi",
    destination: "Goa",
    title: "Goa sample fare",
    description: "One-way economy example · flexible travel dates",
    amount: 4250,
    currency: "INR",
    supplier: "Illustrative supplier",
    travelWindow: "Example travel window",
    sampleOnly: true,
  },
  {
    id: "deal-flight-jaipur",
    category: "Flight",
    origin: "Mumbai",
    destination: "Jaipur",
    title: "Jaipur sample fare",
    description: "One-way economy example · flexible travel dates",
    amount: 3890,
    currency: "INR",
    supplier: "Illustrative supplier",
    travelWindow: "Example travel window",
    sampleOnly: true,
  },
  {
    id: "deal-hotel-udaipur",
    category: "Hotel",
    destination: "Udaipur",
    title: "Udaipur stay example",
    description: "Two-night stay example · property and dates not selected",
    amount: 6200,
    currency: "INR",
    supplier: "Illustrative supplier",
    travelWindow: "Example stay window",
    sampleOnly: true,
  },
  {
    id: "deal-package-kochi",
    category: "Package",
    origin: "Bengaluru",
    destination: "Kochi",
    title: "Kochi trip example",
    description: "Illustrative flight + stay bundle card",
    amount: 11900,
    currency: "INR",
    supplier: "Illustrative supplier",
    travelWindow: "Example travel window",
    sampleOnly: true,
  },
];

export const dealCategories = ["All deals", "Flight", "Hotel", "Package"] as const;
