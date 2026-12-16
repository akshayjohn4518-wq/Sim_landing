import type { Metadata } from "next";
import { Nav } from "@/components/navigation/Nav";
import { GearRecall } from "@/components/events/GearRecall";
import { Footer } from "@/components/sections/Footer";

const title = "Gear Recall: teach a machine to remember — SIMULACRUM";
const description =
  "The first SIMULACRUM cohort project: in three weeks, build the search engine that answers engineering's oldest question. Have we seen this before?";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/events/gear-recall/" },
  openGraph: { title, description, url: "/events/gear-recall/" },
};

/** The Gear Recall project page, opened from its card on /events. */
export default function GearRecallPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <GearRecall />
      </main>
      <Footer />
    </>
  );
}
