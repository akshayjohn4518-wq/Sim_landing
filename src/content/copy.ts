import type { ProductShotKey } from "./product";

export const hero = {
  label: "SIMULACRUM / DEFINITION",
  word: "SIMULACRUM",
  pronunciation: "/ˌsɪm.jʊˈleɪ.krəm/",
  classification: "/ noun",
  definition:
    "An AI-native environment where learning transforms into experience, and experience becomes the foundation for real work.",
  intro:
    "Real project problems. Structured knowledge. Meetings, repositories and tickets. A working environment you step into before the work is real — so that when it is, you already know how.",
  figure: "FIG. 01 — The environment, before the work",
};

export const idea = {
  chapter: "01 / THE IDEA",
  headline: "THE FUTURE OF WORK CANNOT BE LEARNED FROM THE SIDELINES.",
  body: [
    "Traditional education provides knowledge. Professional environments demand execution.",
    "SIMULACRUM exists to bring those two worlds closer together.",
  ],
  figA: "Fig. 02 — A corridor of planes",
  figB: "Fig. 03 — Steps into light",
  altA: "A corridor of tall vertical planes receding toward a source of light.",
  altB: "Isometric steps climbing out of shadow toward a point of light.",
};

export type Pillar = {
  n: string;
  title: string;
  description: string;
  image: string;
  sub: string;
  alt: string;
  subAlt: string;
};

export const pillars = {
  chapter: "02 / THE EXPERIENCE",
  headline: "THREE PILLARS. ONE CONNECTED ENVIRONMENT.",
  items: [
    {
      n: "01",
      title: "LEARN",
      description:
        "Understand the project, its requirements, and the knowledge needed to execute meaningful work.",
      image: "pillar-learn",
      sub: "pillar-learn-sub",
      alt: "Stacked translucent planes rising toward a single point of light.",
      subAlt: "Close detail of layered planes beneath a point of light.",
    },
    {
      n: "02",
      title: "COLLABORATE",
      description:
        "Work alongside people and intelligent agents through meetings, discussions, and shared workflows.",
      image: "pillar-collaborate",
      sub: "pillar-collaborate-sub",
      alt: "Four separate cubes gathered around a shared glow on an open floor.",
      subAlt: "Close detail of cubes facing a shared light.",
    },
    {
      n: "03",
      title: "EXECUTE",
      description: "Engage with repositories, engineering tasks, and project delivery.",
      image: "pillar-execute",
      sub: "pillar-execute-sub",
      alt: "A field of cubes where a single row has been raised into light.",
      subAlt: "Close detail of raised, lit cubes in a dark grid.",
    },
  ] satisfies Pillar[],
};

export const gallery = {
  chapter: "03 / THE ENVIRONMENT",
  headline: "EVERYTHING YOU NEED TO EXPERIENCE REAL WORK.",
  items: [
    { key: "board", caption: "Projects", note: "Sprints and tickets on The Board" },
    { key: "kt", caption: "Knowledge Transfer", note: "Structured project knowledge" },
    { key: "meetings", caption: "Meetings", note: "Planning, evaluation, standups" },
    { key: "repository", caption: "Repository", note: "Branches, commits, pull requests" },
    { key: "sandbox", caption: "Tickets", note: "Tasks verified in the sandbox" },
    { key: "chat", caption: "Notifications & Collaboration", note: "Chat Center and the updates that need you" },
  ] as { key: ProductShotKey; caption: string; note: string }[],
};

export const intelligence = {
  chapter: "04 / THE INTELLIGENCE",
  headline: "INTELLIGENCE THAT WORKS ALONGSIDE YOU.",
  body: "AI shouldn't just answer questions. It should become part of how work gets done.",
};

export const workspace = {
  chapter: "05 / THE WORKSPACE",
  headline: "A SPACE WHERE KNOWLEDGE BECOMES EXECUTION.",
  intro: "The product is the place. Every surface here belongs to the same working environment.",
  items: [
    { key: "kt", title: "Knowledge Transfer", body: "Structured sessions that walk through the project, its domain and its codebase before work begins." },
    { key: "meetings", title: "Meetings", body: "Ticket planning, evaluation, daily standups and kickoffs — including voice." },
    { key: "workspace", title: "Code workspace", body: "An in-browser editor to write, run and refine code without leaving the environment." },
    { key: "repository", title: "Repository", body: "Branches, commits and pull requests, reviewed as part of the workflow." },
    { key: "board", title: "Project management", body: "Sprints and tickets on The Board, organised the way real teams plan." },
    { key: "sandbox", title: "Task execution", body: "Acceptance checks run in a sandbox, so finished means verified." },
  ] as { key: ProductShotKey; title: string; body: string }[],
};

export const audience = {
  chapter: "06 / THE AUDIENCE",
  headline: "BUILT FOR THOSE WHO BUILD WHAT'S NEXT.",
  items: [
    {
      n: "01",
      title: "EMERGING TALENT",
      body: "Experience practical project environments and develop industry-relevant working capabilities.",
      image: "audience-talent",
      alt: "A small cube at the threshold of a vast, brightly lit doorway.",
    },
    {
      n: "02",
      title: "ORGANIZATIONS",
      body: "Create structured environments for talent development and collaborative project execution.",
      image: "audience-org",
      alt: "An ordered tower of cubes, brightening toward the top.",
    },
  ],
};

export const finale = {
  line1: "DON'T JUST LEARN THE FUTURE.",
  line2: "EXPERIENCE IT.",
  cta: "ENTER SIMULACRUM",
  alt: "A single luminous cube resting on a vast horizon.",
};
