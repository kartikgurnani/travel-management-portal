import type { Metadata } from "next";
import { FlightCalendar } from "./FlightCalendar";

export const metadata: Metadata = {
  title: "Monthly flight calendar preview | Travel Portal",
  description: "An illustrative city-to-city calendar preview comparing sample flight prices by date and carrier.",
};

export default function FlightCalendarPage() {
  return <FlightCalendar />;
}
