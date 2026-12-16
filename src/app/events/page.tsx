import type { Metadata } from "next";
import { Nav } from "@/components/navigation/Nav";
import { Events } from "@/components/sections/Events";
import { Footer } from "@/components/sections/Footer";
import { GearRecall } from "@/components/events/GearRecall";
import { eventsCopy } from "@/content/events";

export const metadata: Metadata = {
  title: "Events and cohorts — SIMULACRUM",
  description: "Upcoming SIMULACRUM cohorts and events, starting with Gear Recall: build a search engine that teaches a machine to remember.",
  alternates: { canonical: "/events/" },
  openGraph: { title: "Events and cohorts — SIMULACRUM", description: eventsCopy.intro, url: "/events/" },
};

/** Upcoming events and cohorts: a page of its own, outside the landing-page scroll. */
export default function EventsPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Events />
        <GearRecall />
      </main>
      <Footer />
    </>
  );
}
