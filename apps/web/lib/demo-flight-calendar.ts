export type CarrierFixture = {
  name: string;
  baseAmount: number;
};

export type FlightRouteFixture = {
  originCity: string;
  originCode: string;
  destinationCity: string;
  destinationCode: string;
  carriers: CarrierFixture[];
};

export type SampleFare = {
  date: string;
  carrier: string;
  amount: number;
  currency: "INR";
  departureTime: string;
  arrivalTime: string;
  stops: "Non-stop" | "1 stop";
  sampleOnly: true;
};

export const flightRouteFixtures: FlightRouteFixture[] = [
  {
    originCity: "New Delhi",
    originCode: "DEL",
    destinationCity: "Goa",
    destinationCode: "GOI",
    carriers: [
      { name: "Preview Airways", baseAmount: 5800 },
      { name: "Sample Air", baseAmount: 6250 },
      { name: "DemoJet", baseAmount: 6900 },
    ],
  },
  {
    originCity: "Mumbai",
    originCode: "BOM",
    destinationCity: "Jaipur",
    destinationCode: "JAI",
    carriers: [
      { name: "Preview Airways", baseAmount: 4100 },
      { name: "Sample Air", baseAmount: 4550 },
      { name: "DemoJet", baseAmount: 5200 },
    ],
  },
  {
    originCity: "Bengaluru",
    originCode: "BLR",
    destinationCity: "New Delhi",
    destinationCode: "DEL",
    carriers: [
      { name: "Preview Airways", baseAmount: 5450 },
      { name: "Sample Air", baseAmount: 5100 },
      { name: "DemoJet", baseAmount: 6000 },
    ],
  },
];

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function formatLocalDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function generateSampleMonthFares(
  route: FlightRouteFixture,
  year: number,
  month: number,
): SampleFare[] {
  const count = daysInMonth(year, month);
  const monthSeed = year * 12 + month;
  const rows: SampleFare[] = [];

  for (let day = 1; day <= count; day += 1) {
    route.carriers.forEach((carrier, carrierIndex) => {
      const variation = ((day * 7 + carrierIndex * 11 + monthSeed * 3) % 17) * 150;
      rows.push({
        date: formatLocalDate(year, month, day),
        carrier: carrier.name,
        amount: carrier.baseAmount + variation,
        currency: "INR",
        departureTime: ["06:20", "11:45", "18:10"][carrierIndex % 3],
        arrivalTime: ["09:05", "14:30", "21:00"][carrierIndex % 3],
        stops: carrierIndex === 1 ? "1 stop" : "Non-stop",
        sampleOnly: true,
      });
    });
  }
  return rows;
}

export function cheapestFarePerDay(fares: SampleFare[], carrier?: string): Map<string, SampleFare> {
  const best = new Map<string, SampleFare>();
  for (const fare of fares) {
    if (carrier && fare.carrier !== carrier) continue;
    const existing = best.get(fare.date);
    if (!existing || fare.amount < existing.amount) best.set(fare.date, fare);
  }
  return best;
}

export function cheapestFareByCarrier(fares: SampleFare[]): SampleFare[] {
  const best = new Map<string, SampleFare>();
  for (const fare of fares) {
    const existing = best.get(fare.carrier);
    if (!existing || fare.amount < existing.amount) best.set(fare.carrier, fare);
  }
  return [...best.values()].sort((a, b) => a.amount - b.amount);
}
