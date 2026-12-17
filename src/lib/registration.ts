"use client";

/**
 * Client for the registration flow. The SIMULACRUM backend does the real work
 * (see docs/registration-api.md); this file only calls it and remembers the
 * visitor's progress for the browser tab (sessionStorage, cleared on close).
 *
 * NEXT_PUBLIC_REGISTRATION_API
 *   unset   → registration closed: buttons read "Registration opens soon"
 *   "mock"  → preview: every step works, but nothing is sent anywhere and no
 *             payment is taken. Every page says so. Default for production
 *             builds (.env.production) until the backend is ready.
 *   https://… → live: calls the backend and opens Razorpay Checkout
 */
const API = (process.env.NEXT_PUBLIC_REGISTRATION_API ?? "").trim().replace(/\/+$/, "");
export const registrationMode: "closed" | "mock" | "live" = !API ? "closed" : API === "mock" ? "mock" : "live";
export const registrationOpen = registrationMode !== "closed";

export type Details = {
  eventId: string;
  name: string;
  email: string;
  countryCode: string;
  phone: string;
  college: string;
  degree: string;
  year: string;
  github: string;
  linkedin: string;
  consentPrivacy: boolean;
  consentUpdates: boolean;
};

export type Progress = {
  details?: Details;
  registrationId?: string;
  planId?: string;
  payment?: { paymentId: string; planId: string; amount: number };
};

const KEY = "simulacrum.registration";
export const loadProgress = (): Progress => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
};
export const saveProgress = (p: Progress) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* private mode: the flow still works within this page */
  }
};

export class ApiError extends Error {
  constructor(
    message: string,
    public field?: string,
  ) {
    super(message);
  }
}

async function call<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError("We couldn't reach the server. Check your connection and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data?.error?.message ?? "Something went wrong. Please try again.", data?.error?.field);
  }
  return data as T;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Step 1: save the details, get a registration id. */
export async function createRegistration(d: Details): Promise<string> {
  if (registrationMode === "mock") {
    await wait(500);
    return `demo_${Date.now().toString(36)}`;
  }
  const { registrationId } = await call<{ registrationId: string }>("/registrations", {
    eventId: d.eventId,
    name: d.name.trim(),
    email: d.email.trim().toLowerCase(),
    phone: `${d.countryCode}${d.phone}`,
    college: d.college.trim(),
    degree: d.degree.trim(),
    year: d.year,
    github: d.github.trim() || null,
    linkedin: d.linkedin.trim() || null,
    consent: { privacy: d.consentPrivacy, updates: d.consentUpdates },
  });
  return registrationId;
}

export type Order = { orderId: string; amount: number; currency: string; keyId: string; description: string };

/** Step 3a: the backend creates a Razorpay order for the chosen plan (it sets the amount). */
export async function createOrder(registrationId: string, planId: string): Promise<Order> {
  if (registrationMode === "mock") {
    await wait(400);
    return { orderId: `order_demo_${planId}`, amount: 0, currency: "INR", keyId: "demo", description: planId };
  }
  return call<Order>(`/registrations/${encodeURIComponent(registrationId)}/order`, { planId });
}

export type RazorpayResult = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

/** Step 3c: the backend checks Razorpay's signature before we show success. */
export async function verifyPayment(registrationId: string, r: RazorpayResult): Promise<{ status: "paid" }> {
  if (registrationMode === "mock") {
    await wait(400);
    return { status: "paid" };
  }
  return call(`/registrations/${encodeURIComponent(registrationId)}/verify`, r);
}

/* ---------- Razorpay Checkout ---------- */
type RazorpayOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (r: RazorpayResult) => void;
  modal: { ondismiss: () => void };
};
type RazorpayCtor = new (o: RazorpayOptions) => { open: () => void; on: (ev: string, cb: (e: { error?: { description?: string } }) => void) => void };

let loader: Promise<RazorpayCtor> | null = null;
function loadRazorpay(): Promise<RazorpayCtor> {
  const w = window as unknown as { Razorpay?: RazorpayCtor };
  if (w.Razorpay) return Promise.resolve(w.Razorpay);
  loader ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => (w.Razorpay ? resolve(w.Razorpay) : reject(new Error("Razorpay failed to load")));
    s.onerror = () => {
      loader = null;
      reject(new ApiError("The payment window couldn't load. Check your connection and try again."));
    };
    document.head.appendChild(s);
  });
  return loader;
}

/**
 * Opens Razorpay Checkout and resolves with its result, or rejects if the
 * visitor closes it or the payment fails. In mock mode a short pause stands
 * in for the payment window.
 */
export async function pay(order: Order, d: Details): Promise<RazorpayResult> {
  if (registrationMode === "mock") {
    await wait(700);
    return { razorpay_order_id: order.orderId, razorpay_payment_id: `pay_demo_${Date.now().toString(36)}`, razorpay_signature: "demo" };
  }
  const Razorpay = await loadRazorpay();
  return new Promise((resolve, reject) => {
    const rz = new Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: "SIMULACRUM",
      description: order.description,
      prefill: { name: d.name, email: d.email, contact: `${d.countryCode}${d.phone}` },
      theme: { color: "#A8441F" },
      handler: resolve,
      modal: { ondismiss: () => reject(new ApiError("Payment wasn't completed. You can try again whenever you're ready.")) },
    });
    rz.on("payment.failed", (e) => reject(new ApiError(e.error?.description ?? "The payment failed. You haven't been charged; try again.")));
    rz.open();
  });
}
