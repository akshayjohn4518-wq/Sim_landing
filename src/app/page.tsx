import { Nav } from "@/components/navigation/Nav";
import { Hero } from "@/components/sections/Hero";
import { Idea } from "@/components/sections/Idea";
import { Pillars } from "@/components/sections/Pillars";
import { Gallery } from "@/components/sections/Gallery";
import { Intelligence } from "@/components/sections/Intelligence";
import { Workspace } from "@/components/sections/Workspace";
import { Audience } from "@/components/sections/Audience";
import { Finale } from "@/components/sections/Finale";

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Idea />
        <Pillars />
        <Gallery />
        <Intelligence />
        <Workspace />
        <Audience />
        <Finale />
      </main>
    </>
  );
}
