# SIMULACRUM — Landing Site

A cinematic, editorial landing site for SIMULACRUM. It's a standalone Next.js 16 app and is separate from the product (`../SIM`), which it does not touch.

> DON'T JUST LEARN THE FUTURE. EXPERIENCE IT.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run start      # serve the production build
npm run lint
npm run art        # regenerate the abstract artwork in public/images
npm run pillars    # re-render the Learn / Collaborate / Execute illustrations (needs Chrome/Edge)
npm run mockups    # re-render the demo product screens into public/product (needs Chrome/Edge)
npm run variants   # write responsive size variants (400–2560px) for every image — run after art/mockups
```

Requires Node 20+ (tested on Node 24).

## Configuration

Copy `.env.example` to `.env.local` and adjust:

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_CONTACT_URL` | Footer "Contact" link (`mailto:` or `https:`). Empty hides it. | empty |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for Open Graph URLs | `http://localhost:3000` |

Legal and social links live in `src/config/site.ts` (`legal`, `social`). They're empty and render nothing until filled in.

> Every "ENTER SIMULACRUM" / "Enter" button goes to `https://app.simulacrum.in/login`, and Privacy to `https://app.simulacrum.in/privacy`. Both are set in `src/config/site.ts`, not by environment variables.

## Structure

```
src/
  app/            layout (fonts, no-flash theme script), page, globals.css, robots, OG image
  config/site.ts  every outward-facing URL and brand string
  content/        copy.ts (all page copy), product.ts (screenshot manifest)
  lib/            gsap.ts (plugin registration), animations.ts (motion primitives),
                  motion-config.ts (eases, durations, breakpoints), scroll.ts (Lenis bridge)
  hooks/          useTheme, useReducedMotion
  components/
    navigation/   Nav (blend-mode bar, hide on scroll), MobileMenu (focus-trapped), ThemeToggle
    sections/     Hero, Idea, Pillars, Gallery, Intelligence, Workspace, Audience, Finale(+footer)
    gallery/      PillarSlider (chapter slider with thumbnails)
    ui/           Logo, ChapterLabel, Art, ScreenshotFrame, EnterCta
    providers/    SmoothScroll (Lenis on GSAP's ticker)
scripts/generate-art.mjs   seeded generator for the monochrome art
public/images     generated art (ink + ivory variants), public/product (screenshots), public/logo
```

## Sections

| # | Section | What it does |
| --- | --- | --- |
| — | Definition hero | CSS wordmark and definition reveal; Enter / Explore the environment calls to action; "A Protocol Analytica product" |
| 01 | The Idea | Pinned; headline fills in; knowledge → the gap → execution in three short steps |
| 02 | The Experience | Learn → Collaborate → Execute slider: points, linked product modules, one continuous progress line |
| 03 | The Environment | Six modules (The Board, Knowledge Transfer, Meetings, Repository, Sandbox Runner, Chat Center), each linking to its stage in the Journey |
| 04 | The Intelligence | An intelligence map: the project at the centre, six capabilities around it, with context flowing along the active link |
| 05 | The Journey | One ticket, seven stages, from onboarding to delivery, with annotated product screens |
| 06 | The Audience | Emerging talent and Organizations, each with its own call to action; Organizations panel (`#organizations`) |
| 07 | One project, end to end | The seeded Kirana Kart project: brief, 3 sprints, 15 tickets, 15 Knowledge Transfer modules |
| — | Finale + footer | Enter SIMULACRUM / For organizations; footer with navigation, product access, privacy and attribution |

Product claims are limited to what the SIMULACRUM app implements (see the comment at the top of `src/content/copy.ts`).
The product screens are illustrative demo renders (`scripts/mockups/`), not live captures.

## Motion architecture

- **Everything is scoped.** Each section uses `useGSAP({ scope })`, so tweens, ScrollTriggers and SplitText splits are reverted on unmount. This makes React Strict Mode and hot reload safe.
- **Breakpoints in `gsap.matchMedia`** (`lib/motion-config.ts`):
  - Desktop (≥1024px) gets pinning and scrubbing.
  - Tablet and mobile get natural flow with simple one-shot reveals and no pins.
  - Reduced motion gets no GSAP motion at all.
- **Lenis** smooth scrolling runs on GSAP's ticker and drives `ScrollTrigger.update`. It's disabled for touch devices and reduced motion. Native scrolling, keyboard and find-in-page keep working.
- **Animated properties:** only `transform`, `opacity` and `clip-path`. `ScrollTrigger.refresh()` runs after fonts and the window load.
- **Slider sync:** the chapter sliders keep scroll position and state in sync. On desktop, clicking a thumbnail scrolls to that chapter's position.

## Mobile performance

- **Responsive images:** every image has 400/640/1080/1600/2560px variants, and a custom `next/image` loader (`src/lib/image-loader.ts`) serves the smallest one that fits the screen. Phones download roughly a third of what desktops do.
- **Lighter setup on phones:**
  - Lenis smooth scroll is only loaded on mouse/trackpad devices.
  - Text reveals are a single fade instead of SplitText.
  - Orbs drop blur filters.
  - Orb loops pause off-screen.
  - The Workspace accordion only renders the open item's screen.
- **Deferred animation setup:** below-the-fold sections build their GSAP timelines in idle time (`useDeferredGSAP`). The first screen becomes interactive sooner.
- **Fast first screen:** the hero animates in pure CSS, so it doesn't wait for JavaScript.

## Events

The Events page (`/events/`, linked from the menu and footer) is separate from the landing-page scroll. It has a small month calendar, and an **Ongoing** and an **Upcoming** list. Each card's "Explore the project" opens that project's own page; Gear Recall's is `/events/gear-recall/`.

Edit `src/content/events.ts` and push:
- **No dates yet:** leave out `start` and set `dateNote`. The event shows under Upcoming.
- **Dates set:** add `start` and `end` (`YYYY-MM-DD`). The event moves to Ongoing automatically on its start date, shows "Live now", is marked on the calendar, and disappears after its end date.
- **Registration:** set `register: { href: "https://your-form" }`. Without a link the button reads "Registration opens soon" and can't be clicked.

If the list is empty, the page shows a "Loading now" placeholder.

## Registration and payment

`/register/` (details) → `/register/plan/` (pricing) → Razorpay Checkout → `/register/done/`. The SIMULACRUM backend saves registrations and creates and verifies payments. See [docs/registration-api.md](docs/registration-api.md) for the endpoints it must provide.

`NEXT_PUBLIC_REGISTRATION_API` controls it:
- **empty:** closed. Register buttons read "Registration opens soon".
- **`mock`:** preview. Every step works, but nothing is sent anywhere and no payment is taken; a banner on every step and the final page say so.
- **the backend's URL:** live.

The live site currently runs the **preview**: `.env.production` sets `mock` for production builds. When the backend is ready, set the real URL in Render (it overrides the file) and redeploy.

Plans are in `src/content/registration.ts`: the 6-week (₹2,999) and 12-week (₹5,999) programmes. No GST is added: visitors pay exactly the listed price. Set `originalPrice` to show the pre-discount price struck out. A plan with `price: null` shows "Price to be announced" and can't be paid for.

## Theme

- **Bone + Oxide** palette: light (bone `#E9E3D8` / espresso ink `#15110E`) and dark (espresso `#110E0C` / bone `#EDE6DA`), with one oxide accent (`#C2502E` light, `#D9653F` dark) used sparingly: chapter numbers, indicators, CTA hover, focus and selection. The art and orb cores carry the same warmth. The product screens keep the app's own palette on purpose.
- An inline `<head>` script applies the stored or system theme before first paint, so there's no flash.
- The toggle saves to `localStorage` (`simulacrum-theme`). Until you choose, the site follows the OS.
- The Intelligence and Finale sections are always dark by design.
- Theme-aware art renders both variants, and CSS hides the unused one. Hidden lazy images are never downloaded.

## Accessibility

- Semantic landmarks, a skip link, one `h1`, and visible `:focus-visible` rings.
- Sliders are ARIA tablists with ←/→/Home/End.
- The mobile menu is a focus-trapped dialog that closes on Esc.
- Reduced motion keeps all content visible and static.

## Assets

- **Artwork** is original and generated by code (`npm run art`): isometric volumes taken from the cube mark, light shafts and perspective floors. There is no stock imagery.
- **Product screens are illustrative demo images for now.** They're rendered from `scripts/mockups/mockups.html`, styled like the app and filled with the seeded Kirana Kart project. Replace them with real captures before launch; see `public/product/README.md`.

## Deploy (Render)

The site is a **static export**: `npm run build` writes the whole site to `out/`.

1. Push this repo to GitHub.
2. In Render: **New → Blueprint**, pick the repo, then **Apply**. `render.yaml` sets up a free static site (`simulacrum-landing`) that never sleeps.
3. Every push to `main` redeploys automatically.

To change where "ENTER SIMULACRUM" points, edit `APP_ORIGIN` / `appUrl` in `src/config/site.ts` and push.

To preview the static build locally, run `npm run build`, then `python -m http.server 4173 --directory out`.
