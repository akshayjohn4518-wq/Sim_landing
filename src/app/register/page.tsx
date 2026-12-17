import type { Metadata } from "next";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/sections/Footer";
import { DetailsForm } from "@/components/register/DetailsForm";

export const metadata: Metadata = {
  title: "Register — SIMULACRUM",
  // Part of a personal registration flow: keep it out of search results.
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <DetailsForm />
      </main>
      <Footer />
    </>
  );
}
