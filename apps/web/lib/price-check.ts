export type ProviderId = "skyscanner" | "makemytrip" | "bookingcom";

export type PriceCheckStatus =
  | "OK"
  | "SUSPECT"
  | "STALE"
  | "DUPLICATE"
  | "UNVERIFIED";

export interface SearchOffer {
  id: string;
  category: "Flight" | "Stay";
  title: string;
  subtitle: string;
  providerId: ProviderId;
  providerName: string;
  amount: number;
  currency: "INR";
  status: PriceCheckStatus;
  checkedAt?: string;
  confidence?: number;
  explanation: string;
  attributes: string[];
}

export const statusPresentation: Record<
  PriceCheckStatus,
  { label: string; title: string; className: string }
> = {
  OK: {
    label: "No issue flagged",
    title: "No issue flagged in this advisory check",
    className: "status-ok",
  },
  SUSPECT: {
    label: "Needs a closer look",
    title: "This offer was flagged for a closer check",
    className: "status-suspect",
  },
  STALE: {
    label: "May be out of date",
    title: "The provider price may need refreshing",
    className: "status-stale",
  },
  DUPLICATE: {
    label: "Similar offer found",
    title: "A similar offer was detected",
    className: "status-duplicate",
  },
  UNVERIFIED: {
    label: "Not verified",
    title: "Provider offer shown without AI verification",
    className: "status-unverified",
  },
};

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCheckedAt(checkedAt: string): string {
  const date = new Date(checkedAt);
  if (Number.isNaN(date.getTime())) return "Check time unavailable";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
    timeZoneName: "short",
  }).format(date);
}
