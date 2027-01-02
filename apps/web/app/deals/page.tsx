import type { Metadata } from "next";
import { DealBrowser } from "./DealBrowser";

export const metadata: Metadata = {
  title: "Travel deals preview | Travel Portal",
  description: "Illustrative travel deal cards for the Travel Management Portal product preview.",
};

export default function DealsPage() {
  return <DealBrowser />;
}
