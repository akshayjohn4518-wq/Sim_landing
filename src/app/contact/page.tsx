import type { Metadata } from "next";
import { Nav } from "@/components/navigation/Nav";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import { contact } from "@/content/contact";

export const metadata: Metadata = {
  title: "Contact — SIMULACRUM",
  description: contact.intro,
  alternates: { canonical: "/contact/" },
  openGraph: { title: "Contact — SIMULACRUM", description: contact.intro, url: "/contact/" },
};

/** Contact: for organizations and for partners and colleges. */
export default function ContactPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Contact />
      </main>
      <Footer />
    </>
  );
}
