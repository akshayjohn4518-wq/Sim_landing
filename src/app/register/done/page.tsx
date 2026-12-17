import type { Metadata } from "next";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/sections/Footer";
import { Done } from "@/components/register/Done";

export const metadata: Metadata = {
  title: "You're registered — SIMULACRUM",
  // Part of a personal registration flow: keep it out of search results.
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Done />
      </main>
      <Footer />
    </>
  );
}
