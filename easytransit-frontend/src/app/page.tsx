import type { Metadata } from "next";
import { LandingPage } from "@/modules/landing/landing-page";

export const metadata: Metadata = {
  title: "EasyTransit | Drive where you are already going",
  description:
    "EasyTransit connects drivers and passengers travelling along similar routes. Register as a driver, get verified and publish your journeys.",
};

/**
 * Public landing page. When the Passenger frontend is merged into this
 * repository its team can extend this page (for example with a passenger
 * entry point) or replace it.
 */
export default function Page() {
  return <LandingPage />;
}
