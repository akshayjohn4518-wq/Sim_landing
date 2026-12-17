# Registration API: what the SIMULACRUM backend needs to provide

The landing site (static, on Render) runs the registration pages:

1. `/register/`: details form
2. `/register/plan/`: pricing
3. The Razorpay Checkout window
4. `/register/done/`: confirmation

The site has no server. It calls three endpoints on the SIMULACRUM app backend, and the backend talks to Razorpay. **The Razorpay key secret must only ever live on the backend.**

The site reads the base URL from `NEXT_PUBLIC_REGISTRATION_API` (set in Render, then redeploy). For example:

```
NEXT_PUBLIC_REGISTRATION_API=https://app.simulacrum.in/api/public
```

While that variable is empty, every Register button reads "Registration opens soon", and the pages say registration isn't open.

## Common rules

- All requests are `POST` with a JSON body. All responses are JSON.
- **CORS:** allow the landing site's origin (your custom domain, plus the `.onrender.com` address), method `POST`, header `Content-Type`. No cookies are sent.
- **Errors:** return a 4xx/5xx status with this body:

  ```json
  { "error": { "code": "already_registered", "field": "email", "message": "This email is already registered for this cohort." } }
  ```

  - `message` is shown to the visitor as written, so keep it short and human.
  - `field` is optional. When it names a form field (`name`, `email`, `phone`, `college`, `degree`, `year`, `github`, `linkedin`), the message appears under that field. Otherwise it appears above the button.
- **Validation:** validate everything again on the server. The site's own checks only exist to help the visitor.
- **Rate limiting:** rate-limit by IP. These endpoints are public.

## 1. Create a registration

`POST /registrations`

```json
{
  "eventId": "gear-recall-1",
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "+919876543210",
  "college": "VIT Vellore",
  "degree": "B.Tech CSE",
  "year": "3rd year",
  "github": "https://github.com/aarav-s",
  "linkedin": null,
  "consent": { "privacy": true, "updates": false }
}
```

| Field | Rule |
| --- | --- |
| `eventId` | Must be an event the backend knows and has open |
| `phone` | E.164 format (`+` country code, then the number) |
| `year` | One of: 1st year … 5th year, Graduated, Other |
| `github`, `linkedin` | Optional, so may be `null` |
| `consent.privacy` | Must be `true` |

Response `201`:

```json
{ "registrationId": "reg_123" }
```

`registrationId` must be unguessable, for example a UUID. Store it with status `pending_payment`. If the same email registers again while still unpaid, return the existing registration instead of creating a duplicate. If that email has already paid, return `409` with `field: "email"`.

## 2. Create a payment order

`POST /registrations/{registrationId}/order`

```json
{ "planId": "programme-6" }
```

`planId` is one of the two plans:

| `planId` | Plan | Price | + 18% GST | Charge (`amount` in paise) |
| --- | --- | --- | --- | --- |
| `programme-6` | 6-week programme, 2 projects | ₹2,999 | ₹539.82 | **353882** (₹3,538.82) |
| `programme-12` | 12-week programme, 4 projects | ₹5,999 | ₹1,079.82 | **707882** (₹7,078.82) |

GST is added on top of the listed price, and the site shows these totals. If your accountant wants whole-rupee totals, change both the backend and `withGst` in `src/content/registration.ts`.

**The backend decides the amount from `planId`.** Never accept an amount from the browser. The prices shown on the site live in `src/content/registration.ts` and must match yours.

Create a Razorpay order (`POST https://api.razorpay.com/v1/orders`) with:
- `amount` in paise
- `currency: "INR"`
- `receipt`: the registrationId
- `notes`: `{ registrationId, planId }`

Save the `order_id` on the registration.

Response `200`:

```json
{
  "orderId": "order_Nx...",
  "amount": 353882,
  "currency": "INR",
  "keyId": "rzp_live_...",
  "description": "6-week programme (incl. GST)"
}
```

`keyId` is the **public** key ID only.

## 3. Verify the payment

`POST /registrations/{registrationId}/verify`

The body is exactly what Razorpay Checkout returns:

```json
{
  "razorpay_order_id": "order_Nx...",
  "razorpay_payment_id": "pay_Nx...",
  "razorpay_signature": "..."
}
```

To verify:
1. Compute `HMAC_SHA256(order_id + "|" + payment_id, key_secret)` and compare it with `razorpay_signature`. Use a constant-time comparison.
2. Check that `order_id` is the order saved on this registration.

If both pass, mark the registration `paid`, store `payment_id`, `plan` and `amount`, and send the confirmation email. The page tells the visitor it's on its way.

Response `200`:

```json
{ "status": "paid" }
```

On a mismatch, return `400`. The visitor then sees your message and can retry.

## 4. Webhook (strongly recommended)

A visitor can pay and then close the tab before step 3 runs. Add a Razorpay webhook for `payment.captured` (and `order.paid`), verified with the webhook secret. It should mark the registration `paid` by `notes.registrationId` and send the email if that hasn't happened yet. Make steps 3 and 4 idempotent, since both may arrive.

## Data and privacy

- These are personal details, so store them only in the backend database. The site keeps the visitor's own answers in `sessionStorage` for the current tab only.
- Honour `consent.updates`: only send marketing email if it's `true`.
- The privacy policy linked from the form is `https://app.simulacrum.in/privacy`. Make sure it covers registrations and payments.

## Going live checklist

1. Razorpay account with KYC complete. Live keys go on the backend only.
2. Endpoints 1–3 deployed, with CORS for the landing domains, plus the webhook.
3. Plan prices on the backend (the table above), matching `src/content/registration.ts`. Issue GST invoices as required.
4. Test the whole flow with Razorpay **test** keys first, using a test-mode build of the site.
5. Set `NEXT_PUBLIC_REGISTRATION_API` in Render and redeploy. The Register buttons then switch on by themselves.
