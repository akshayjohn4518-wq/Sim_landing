/**
 * Registration flow: details → pricing → Razorpay payment → confirmation.
 *
 * PRICES: `price` is display only (in rupees). The amount actually charged is
 * decided by the SIMULACRUM backend from the plan id (see
 * docs/registration-api.md), so the two must be kept in step. While a price is
 * null the plan shows "Price to be announced" and can't be paid for.
 */
export type Plan = {
  id: "gear-recall" | "programme";
  name: string;
  duration: string;
  blurb: string;
  /** Rupees, display only. null = not announced yet. */
  price: number | null;
  includes: string[];
  recommended?: boolean;
};

export const plans: Plan[] = [
  {
    id: "gear-recall",
    name: "Gear Recall",
    duration: "3 weeks · Project 1",
    blurb: "Build the search engine that teaches a machine to remember.",
    price: null, // TODO: set before launch, matching the backend
    includes: [
      "The full Gear Recall project, from raw data to final report",
      "Lessons, labs and checks for every ticket",
      "AI teammates, code reviews and voice meetings",
      "Your own search engine and benchmark report",
    ],
  },
  {
    id: "programme",
    name: "Full programme",
    duration: "6 weeks · Projects 1 and 2",
    blurb: "Gear Recall, then the project that builds on it.",
    price: null, // TODO: set before launch, matching the backend
    includes: [
      "Everything in Gear Recall",
      "Project 2, the second three weeks",
      "A verified certificate when you deliver both projects",
    ],
    recommended: true,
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
  taxes: "Inclusive of all taxes",
  closed: "Registration opens soon",
  closedText: "Registration for this cohort isn't open yet. Check back soon.",
  secure: "Payments are processed securely by Razorpay. We never see your card or bank details.",
  doneTitle: "YOU'RE IN.",
  doneText: "Your payment went through and your place is confirmed.",
  doneEmail: "We'll send the confirmation and joining details to",
};
