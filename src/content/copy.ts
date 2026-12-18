import type { ProductShotKey } from "./product";

/*
 * All page copy. Product claims here are limited to what the SIMULACRUM
 * application actually implements (checked against the SIM repository):
 * project-aware agents with roles, AI-run meetings with briefs and
 * evaluations, Socratic Q&A in Knowledge Transfer, AI pull-request review
 * against acceptance criteria, automated sandbox checks, and evidence-based
 * skill records. Nothing here describes an in-editor coding assistant,
 * employer talent assessment, customers, metrics or testimonials.
 */

export const hero = {
  label: "SIMULACRUM / DEFINITION",
  word: "SIMULACRUM",
  pronunciation: "/ˌsɪm.jʊˈleɪ.krəm/",
  classification: "/ noun",
  definition:
    "An AI-native environment where learning transforms into experience, and experience becomes the foundation for real work.",
  parent: "A PROTOCOL ANALYTICA PRODUCT",
  primaryCta: "ENTER SIMULACRUM",
  secondaryCta: "EXPLORE THE ENVIRONMENT",
  intro:
    "Real project problems. Structured knowledge. Meetings, repositories and tickets. A working environment you step into before the work is real — so that when it is, you already know how.",
  figure: "FIG. 01 — The environment, before the work",
};

export const idea = {
  chapter: "01 / THE IDEA",
  headline: "THE FUTURE OF WORK CANNOT BE LEARNED FROM THE SIDELINES.",
  steps: [
    { k: "Knowledge", t: "Education teaches what to know: concepts, theory, isolated exercises." },
    { k: "The gap", t: "Work demands real project structures, shared workflows and collaboration." },
    { k: "Execution", t: "Experience is built by doing the work, inside the systems teams use." },
  ],
  bridge: "SIMULACRUM bridges the gap with an AI-native, simulated working environment.",
  figA: "Fig. 02 — Knowledge, and the gap",
  figB: "Fig. 03 — Sprint by sprint, to delivery",
  altA: "A stack of knowledge on one side and a lit project platform on the other, joined by a bridge of cubes still being built, with one cube halfway across.",
  altB: "Four rising steps labelled Sprint 1 to 4, holding tickets, code, passed checks and a review, climbing to a lit, delivered structure.",
};

export type Pillar = {
  n: string;
  title: string;
  description: string;
  points: string[];
  modules: string[];
  image: string;
  sub: string;
  alt: string;
  subAlt: string;
};

export const pillars = {
  chapter: "02 / THE EXPERIENCE",
  headline: "THREE PILLARS. ONE CONNECTED ENVIRONMENT.",
  flowLabel: "One continuous workflow",
  modulesLabel: "Inside SIMULACRUM",
  items: [
    {
      n: "01",
      title: "LEARN",
      description: "Understand the project before touching it.",
      points: ["Project context and requirements", "Codebase structure", "Technical knowledge and fundamentals"],
      modules: ["Knowledge Transfer", "Project onboarding"],
      image: "flow-learn",
      sub: "flow-learn-sub",
      alt: "Four stacked layers to understand before coding: the brief, the requirements, the codebase and the fundamentals.",
      subAlt: "Knowledge Transfer module KT-1, Turning words into numbers: atta and wheat flour sit close together, soap far away.",
    },
    {
      n: "02",
      title: "COLLABORATE",
      description: "Work with people and intelligent agents as one team.",
      points: ["Project teams and intelligent agents", "Planning and evaluation meetings", "Shared discussions and decisions"],
      modules: ["Meetings", "Chat Center"],
      image: "flow-collaborate",
      sub: "flow-collaborate-sub",
      alt: "You at the centre of a team: client, project manager, senior engineer and peer, meeting at kickoff, planning, standup and evaluation.",
      subAlt: "Client: customers type atta and get nothing. You: then first we measure it.",
    },
    {
      n: "03",
      title: "EXECUTE",
      description: "Deliver the work, and prove it works.",
      points: ["Engineering tasks and tickets", "Code, branches and pull requests", "Verified delivery"],
      modules: ["The Board", "Repository", "Code Workspace", "Sandbox Runner"],
      image: "flow-execute",
      sub: "flow-execute-sub",
      alt: "Five rising steps from ticket to delivery: ticket, code, checks, review, merge.",
      subAlt: "Ticket KIR-2 checklist: tests pass, criteria met, review passed, ready to merge.",
    },
  ] satisfies Pillar[],
};

export const gallery = {
  chapter: "03 / THE ENVIRONMENT",
  headline: "EVERYTHING YOU NEED TO EXPERIENCE REAL WORK.",
  note: "Six tools. One connected environment.",
  items: [
    { key: "board", name: "The Board", text: "Project management through structured tickets, sprints and execution tracking." },
    { key: "kt", name: "Knowledge Transfer", text: "Structured project onboarding and technical knowledge transfer." },
    { key: "meetings", name: "Meetings", text: "Collaborative meetings, planning, evaluations and discussions." },
    { key: "repository", name: "Repository", text: "Code repositories, branches, commits and pull requests." },
    { key: "sandbox", name: "Sandbox Runner", text: "Task verification and execution checks in a controlled environment." },
    { key: "chat", name: "Chat Center", text: "Project conversations, notifications and collaboration." },
  ] as { key: ProductShotKey; name: string; text: string }[],
};

export type Capability = { n: string; title: string; text: string; where: string; href: string };

export const intelligence = {
  chapter: "04 / THE INTELLIGENCE",
  headline: "INTELLIGENCE THAT UNDERSTANDS THE WORK, NOT JUST THE QUESTION.",
  body: "AI shouldn't just answer questions. It should become part of how work gets done.",
  center: { title: "The project", lines: ["Brief", "Tickets", "Knowledge"] },
  whereLabel: "Where you meet it",
  items: [
    {
      n: "01",
      title: "Contextual intelligence",
      text: "Every agent works from the project brief and each ticket's acceptance criteria, so answers fit this project, not the internet's average.",
      where: "Across the environment",
      href: "#environment",
    },
    {
      n: "02",
      title: "Intelligent agents",
      text: "A project manager, a senior engineer, a peer and a client take part in the work, each with a defined role and limits on what it may do.",
      where: "Chat Center and Meetings",
      href: "#environment",
    },
    {
      n: "03",
      title: "Meeting intelligence",
      text: "Kickoffs, standups, ticket planning and evaluations are run with AI participants, including voice, with a brief before and an evaluation after.",
      where: "Meetings",
      href: "#environment",
    },
    {
      n: "04",
      title: "Knowledge intelligence",
      text: "Knowledge Transfer modules question you back, Socratic-style, and pair concepts with hands-on labs instead of handing over answers.",
      where: "Knowledge Transfer",
      href: "#environment",
    },
    {
      n: "05",
      title: "Engineering intelligence",
      text: "Pull requests are reviewed against the ticket's acceptance criteria. If the sandbox checks fail, the review cannot approve.",
      where: "Repository and Sandbox Runner",
      href: "#environment",
    },
    {
      n: "06",
      title: "Connected intelligence",
      text: "Tickets, reviews and conversations become evidence of skills actually demonstrated, kept apart from skills merely claimed.",
      where: "Across the workflow",
      href: "#journey",
    },
  ] satisfies Capability[],
};

export type Stage = {
  n: string;
  title: string;
  text: string;
  shot: ProductShotKey;
  notes: { x: number; y: number; label: string }[];
};

export const journey = {
  chapter: "05 / THE JOURNEY",
  headline: "A SPACE WHERE KNOWLEDGE BECOMES EXECUTION.",
  intro: "One ticket, start to finish. This is how the tools work together.",
  stages: [
    {
      n: "01",
      title: "Project onboarding",
      text: "Enter the project and learn who the client is, what they need and why it matters.",
      shot: "kt",
      notes: [{ x: 22, y: 16, label: "Modules in order" }],
    },
    {
      n: "02",
      title: "Knowledge transfer",
      text: "Work through structured sessions on the domain and the codebase before writing code.",
      shot: "kt",
      notes: [
        { x: 56, y: 22, label: "The concept" },
        { x: 86, y: 30, label: "Check your understanding" },
      ],
    },
    {
      n: "03",
      title: "Collaboration",
      text: "Plan the work with the team and the client, in meetings and in the Chat Center.",
      shot: "meetings",
      notes: [
        { x: 38, y: 30, label: "Agents in the room" },
        { x: 86, y: 36, label: "Live transcript" },
      ],
    },
    {
      n: "04",
      title: "Task assignment",
      text: "Pick up a ticket with clear acceptance criteria and a place on the sprint.",
      shot: "board",
      notes: [
        { x: 44, y: 22, label: "Ticket in progress" },
        { x: 88, y: 18, label: "Sprint goal" },
      ],
    },
    {
      n: "05",
      title: "Engineering execution",
      text: "Write and run the code in the workspace, then commit to a branch.",
      shot: "workspace",
      notes: [
        { x: 48, y: 24, label: "Code workspace" },
        { x: 40, y: 82, label: "Tests run here" },
      ],
    },
    {
      n: "06",
      title: "Verification",
      text: "Sandbox checks decide whether the work actually meets the ticket.",
      shot: "sandbox",
      notes: [
        { x: 40, y: 34, label: "Acceptance checks" },
        { x: 30, y: 74, label: "What failed, and a hint" },
      ],
    },
    {
      n: "07",
      title: "Delivery",
      text: "Open the pull request, pass review and merge. The board moves forward.",
      shot: "repository",
      notes: [
        { x: 34, y: 34, label: "The change" },
        { x: 84, y: 26, label: "Checks and review" },
      ],
    },
  ] satisfies Stage[],
};

export const audience = {
  chapter: "06 / THE AUDIENCE",
  headline: "BUILT FOR THOSE WHO BUILD WHAT'S NEXT.",
  items: [
    {
      n: "01",
      title: "EMERGING TALENT",
      body: "Experience practical project environments and develop industry-relevant working capabilities.",
      points: [
        "Practical project experience",
        "Structured technical learning",
        "Real engineering workflows",
        "Collaborative development",
        "Project execution, end to end",
      ],
      cta: "EXPLORE THE EXPERIENCE",
      href: "#experience",
      image: "audience-talent",
      alt: "A winding path of tiles that light up behind a small cube, like a record of work, leading toward a bright doorway.",
    },
    {
      n: "02",
      title: "ORGANIZATIONS",
      body: "Create structured environments for talent development and collaborative project execution.",
      points: [
        "Structured talent development",
        "Project-based learning environments",
        "Collaborative execution",
        "Workflow visibility",
        "Evidence-based progress records",
      ],
      cta: "EXPLORE ORGANIZATIONAL SOLUTIONS",
      href: "#organizations",
      image: "audience-org",
      alt: "A grid of team rooms at different stages of their work, each linked to a central tower that sees them all.",
    },
  ],
};

export const organizations = {
  label: "FOR ORGANIZATIONS",
  headline: "Run real project programs, not just courses.",
  text: "SIMULACRUM gives your teams and cohorts a structured, simulated project environment, with the visibility to see how the work actually gets done.",
  items: [
    { t: "Organisation workspaces", d: "Each organisation gets its own space, with admin, project manager and participant roles." },
    { t: "Project-based programs", d: "Multi-sprint projects with briefs, tickets, knowledge transfer and meetings." },
    { t: "Workflow visibility", d: "Follow progress across the board, pull requests, reviews and checks." },
    { t: "Evidence, not claims", d: "Skill records built from demonstrated work, kept separate from self-declared skills." },
  ],
  contactCta: "TALK TO US",
};

export const proof = {
  chapter: "07 / ONE PROJECT, END TO END",
  headline: "A REAL PROJECT, FROM BRIEF TO BOARD.",
  intro: "Every SIMULACRUM project is a complete engagement. Here is the shape of one.",
  project: {
    client: "Kirana Kart",
    title: "Search relevance",
    brief: "A grocery marketplace whose search box does not understand the words its customers type.",
  },
  facts: [
    { v: "3", l: "Sprints" },
    { v: "15", l: "Tickets" },
    { v: "15", l: "Knowledge Transfer modules" },
  ],
  sprints: [
    { n: "Sprint 1", t: "Can we even measure this?", g: "Know what today's search actually scores, and own a way to measure any change to it." },
    { n: "Sprint 2", t: "Make the numbers move", g: "Two architectures trained on the project's own corpus, and a defensible answer to the client." },
    { n: "Sprint 3", t: "Ship it and tell the truth", g: "A search that beats what they have, and a report the client can defend to their board." },
  ],
  access: "Best experienced in a desktop browser.",
};

export const finale = {
  line1: "DON'T JUST LEARN THE FUTURE.",
  line2: "EXPERIENCE IT.",
  cta: "ENTER SIMULACRUM",
  orgCta: "FOR ORGANIZATIONS",
  alt: "A single luminous cube resting on a vast horizon.",
};

export const footer = {
  parent: "A Protocol Analytica product",
  product: "Product",
  explore: "Explore",
  company: "Company",
  enter: "Enter SIMULACRUM",
  privacy: "Privacy",
  contact: "Contact",
  top: "Back to top",
};
