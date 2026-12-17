import type { Metadata } from "next";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/sections/Footer";
import { PlanPicker } from "@/components/register/PlanPicker";

export const metadata: Metadata = {
  title: "Choose your plan — SIMULACRUM",
  // Part of a personal registration flow: keep it out of search results.
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <PlanPicker />
      </main>
      <Footer />
    </>
  );
}
