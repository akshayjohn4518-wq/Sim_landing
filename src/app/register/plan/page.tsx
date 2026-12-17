import type { Metadata } from "next";
import { Nav } from "@/components/navigation/Nav";
import { Footer } from "@/components/sections/Footer";
import { ToApp } from "@/components/register/ToApp";

export const metadata: Metadata = {
  title: "Register — SIMULACRUM",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <ToApp />
      </main>
      <Footer />
    </>
  );
}
