/**
 * Registration flow: details → pricing → Razorpay payment → confirmation.
 *
 * PRICES are display only (rupees). The amount actually charged is decided by
 * the SIMULACRUM backend from the plan id (docs/registration-api.md), so keep
 * the two in step: the backend charges exactly `price`, with no GST added.
 *   price          the discounted price, the amount charged
 *   originalPrice  shown struck out; null hides it
 */
export type Plan = {
  id: "programme-6" | "programme-12";
  name: string;
  duration: string;
  blurb: string;
  /** Rupees, the amount charged. null = not announced yet (can't be paid for). */
  price: number | null;
  /** Rupees before discount, shown struck out. null hides it. */
  originalPrice: number | null;
  includes: string[];
  recommended?: boolean;
};

export const plans: Plan[] = [
  {
    id: "programme-6",
    name: "6-week programme",
    duration: "6 weeks · 2 projects",
    blurb: "Gear Recall, then the project that builds on it.",
    price: 2999,
    originalPrice: null, // optional: set to show a struck-out pre-discount price
    includes: [
      "Gear Recall: build a search engine that teaches a machine to remember",
      "Project 2, the three weeks that build on it",
      "Lessons, labs, code reviews and voice meetings with AI teammates",
      "A verified certificate when you deliver both projects",
    ],
  },
  {
    id: "programme-12",
    name: "12-week programme",
    duration: "12 weeks · 4 projects",
    blurb: "Two programmes back to back: four projects, start to finish.",
    price: 5999,
    originalPrice: null, // optional: set to show a struck-out pre-discount price
    includes: [
      "Everything in the 6-week programme",
      "Projects 3 and 4, the next six weeks",
      "Four projects you built yourself and can explain",
    ],
  },
];

export const yearOptions = ["1st year", "2nd year", "3rd year", "4th year", "5th year", "Graduated", "Other"];

export const countryCodes = [
  { code: "+91", label: "India (+91)", digits: 10 },
  { code: "+1", label: "US / Canada (+1)", digits: 10 },
  { code: "+44", label: "UK (+44)", digits: 10 },
  { code: "+971", label: "UAE (+971)", digits: 9 },
  { code: "+65", label: "Singapore (+65)", digits: 8 },
];

export const regCopy = {
  steps: ["Your details", "Choose a plan", "Payment"],
  detailsTitle: "REGISTER FOR GEAR RECALL.",
  detailsIntro: "Tell us who you are. It takes about a minute.",
  planTitle: "CHOOSE YOUR PLAN.",
  planIntro: "Pick how far you want to go. You can pay securely by UPI, card or netbanking.",
  continue: "Continue to plans",
  pay: "Continue to payment",
  priceTba: "Price to be announced",
  launch: "Launch price",
  closed: "Registration opens soon",
  closedText: "Registration for this cohort isn't open yet. Check back soon.",
  secure: "Payments are processed securely by Razorpay. We never see your card or bank details.",
  doneTitle: "YOU'RE IN.",
  doneText: "Your payment went through and your place is confirmed.",
  doneEmail: "We'll send the confirmation and joining details to",
  previewBanner:
    "Preview: registration isn't open yet. You can try every step, but no payment is taken and nothing you enter is saved.",
  previewDoneTitle: "PREVIEW COMPLETE.",
  previewDoneText:
    "That's the whole registration. This was only a preview: no payment was taken and your details weren't saved. Registration opens soon.",
};
