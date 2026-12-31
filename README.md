# Beacon Hacks website

Next.js 16 (App Router) + React 19 + Tailwind v4. Black slabs standing in
water with one lamp behind them. The name, the schedule, the tracks and the
date are live 3D scenes, drawn by one shader in plain WebGL2: no 3D library,
no component library, no animation library.

```
app/                 routes, the font, metadata, generated share card and icons
  code-of-conduct/   the code of conduct
  not-found.tsx      the 404, on a wall of its own
  api/notify/        stores an updates signup
  llms.txt/          /llms.txt, the facts for AI assistants, built from lib/
components/          one file per section, plus ui/ primitives and ui/icons.tsx
  beacon/            the scenes (below), the hero and About
  schedule.tsx, tracks.tsx, prizes.tsx, judges.tsx, sponsors.tsx, faq.tsx,
  closing.tsx, site-header.tsx, site-footer.tsx
  apply/             the Apply button, a link to the registration page on Luma
  notify/            the updates form at the end of the home page, and its hook
lib/event.ts         every fact about the event that appears twice
lib/content.ts       all page copy and data: schedule, venue sponsor,
                     partners, prizes, judges, packages, FAQ
lib/store.ts         where updates signups live (Upstash Redis, or a local file)
assets/og/           the picture and font for the generated share card
public/sponsors/     sponsor and partner logos
public/photos/judges the headshots judges sent
public/brand/        the mark (mark.svg, mark-512.png)
```

## Run it

```bash
npm install
npm run dev            # http://localhost:3000
npx next dev -p 3001   # or any other port
```

If `localhost` returns **HTTP 431**, another local app has left oversized cookies
on it. Use `http://127.0.0.1:<port>` instead. `next.config.ts` already allows that
origin for dev assets.

```bash
npm run lint
npx tsc --noEmit       # typecheck
npm run build && npm start
NEXT_DIST_DIR=.next-check npm run build   # build beside a running dev server
```

## Design

- **The letters** (`beacon/letters.ts`) are the site's own alphabet: solid
  slabs with thin cuts. It has the letters the page uses, not all 26; a
  missing one throws, so add it there. `beacon/slab.tsx` draws the same
  shapes as SVG for the flat headings.
- **The scenes** (`beacon/scene.ts`) trace light from a lamp through the cuts
  into fog and onto water. `beacon/walls.ts` says what each wall reads and how
  it is framed; `beacon/stage.tsx` puts one on the page. The lamp follows the
  pointer. They are built one at a time after the page loads, only the part on
  screen is drawn, and the resolution drops if a device cannot keep up.
  Without WebGL2 the flat letters stand in (the hero uses
  `public/beacon/*.jpg`). Under `prefers-reduced-motion` nothing moves.
- **About** (`beacon/floor.tsx`) is the same alphabet from above, with the
  shadows worked out from the pointer.
- **The schedule** holds still on a wide screen while the hours go by; on a
  phone the hour stays at the top and the list runs under it. The wall reads
  the time and the lamp crosses from morning to night.
- **The tracks** are three sealed slabs until the opening ceremony.
- **Colour.** Tokens at the top of `app/globals.css`: black, lamp yellow, and
  white for what has to be read as it is (logos, the waiver). Yellow is never
  text on white; `lamp-deep` is.
- **Type.** Barlow Semi Condensed through `next/font`.
- **The sponsor wall** (`components/sponsors.tsx`) shows the venue and fiscal
  sponsor, one row per cash tier, then the in-kind partners. The yellow place
  in each tier is open: it has the price and what comes with it, and opens an
  email. Logos are shown as the companies supply them.
- **Prizes and perks** name only who gives. What each one gives stays off the
  site and out of the code; participants get the details before the day.
- **Apply** buttons all open the registration page on Luma (`EVENT.applications.url`), in a new tab. `/apply` redirects there.
- **Donate** in the header and the footer goes to Beacon's HCB
  donation page (`EVENT.hcb.donate` in `lib/event.ts`).
- **The role picker** in the updates form is `components/ui/select.tsx`, a
  listbox styled for the night, with full keyboard support.
- **Icons** come from `components/ui/icons.tsx`: one line family on a 24
  unit grid, coloured by `currentColor`, always beside text that says the
  same thing.
- **Utilities.** `wrap` (the content column), `night` (the dark ground; flips
  focus rings to the lamp), `heading`, `link` (a lamp underline).

## Search and AI assistants

`/llms.txt` sums the event up in Markdown for AI assistants, generated at
build time from `lib/event.ts` and `lib/content.ts`. The home page carries
Organization, WebSite and FAQPage structured data (no Event until the date
is confirmed: schema.org has no "tentative"), the layout sets city-level geo
tags for the venue’s city, and `robots.txt` names the AI crawlers it
welcomes.

## The honesty rule

**Nothing on this site may state something that has not actually been secured.**

`lib/event.ts` and `lib/content.ts` are the only places facts live, and each
unconfirmed thing says so in its own data and on the page.

| Fact | State | Unlock by |
|---|---|---|
| Date | Confirmed, Saturday, January 30, 2027 (`EVENT.date.confirmed`, so no "target date" notes) | Add a schema.org `Event` block in `app/page.tsx`. |
| Venue | Confirmed: Cupertino Odd Fellows Lodge #70, Odd Fellows Hall, 20589 W. Homestead Road, Cupertino (named by the organizers Nov 10, 2026). Shown as the venue sponsor and named across the site. | — |
| Applications | Open early, nobody confirmed | The venue and budget are set. |
| Partners | In kind: CodeCrafters, YRI Fellowship, Art of Problem Solving, Browserbase, Tavus, .xyz, Scrimba, Rosebud AI, SunFounder, n8n, Simple Delights, OpenRubric, ElevenLabs, PCBWay. Partner: Typesense ($1,000). Community: Non-Trivial. Supporter: Origami Prep, Algoverse ($100, plus their discounts), San Carlos Elms ($250) (`PARTNERS`) | A written yes. |
| Prizes and perks | Prizes from CodeCrafters, YRI Fellowship, Origami Prep, AoPS, Scrimba and Algoverse; perks from Browserbase, Tavus, .xyz, Rosebud AI, SunFounder and Algoverse. Who gives, never what (`PRIZES_AND_PERKS`) | A written yes; `status: "pending"` shows "Being finalized". |
| Judges | Swosti Panda, Vasuki Uday Kiran Vudathala, Anna Zhang and Tiger Wang (Nessie, with their public YC bio and photo for now), Dan Shalev (Wilcox Business Experience, with a lockup made from their mark; role, photo and bio from his public LinkedIn) (`JUDGES`; cut to these five Nov 22, 2026) | Agreement in writing plus a bio and headshot; a judge without a photo shows initials. |
| Tracks | Three, sealed: the page shows them closed until the opening ceremony. Their names and briefs are kept out of this public repo on purpose. | Add them to `components/tracks.tsx` at the ceremony. |
| Food | Breakfast, pizza for lunch, dinner, dessert from Simple Delights (schedule notes and the FAQ) | Already free for every student; vendors are in the local `.plans/food.md`. |

No prize-pool total is ever shown, and no sponsor's prize on its own either.

## Sponsorship

Four packages in `PACKAGES` (`lib/content.ts`): Supporter $250, Community
$500, Partner $1,000, Presenting $2,500, each listing what is new at that
level. Nothing promises attendee contact data, recruiting access, merchandise,
judging seats or exclusivity. In kind is its own option and is not priced
against a package. Every open place on the wall opens an email to
`EVENT.email.sponsors` with the package in the subject; there is no payment
flow.

## Discord

`EVENT.social.discord` in `lib/event.ts` holds the invite
(`https://discord.gg/WUV8FtUkmB`, which does not expire). It puts Discord at
the right of the header, at the end of the phone menu, in the FAQ and in the
footer. An empty string hides every one of them.

## Brand

`public/brand/mark.svg` and `mark-512.png` are the mark (the lamp from above,
yellow on black); the favicon (`app/icon.svg`) and the Apple icon are the
same drawing. The share card (`app/opengraph-image.tsx`) uses a
screenshot of the hero's wall.

## Registration and the updates list

Registration is on Luma (`EVENT.applications.url` in `lib/event.ts`): every
Apply button opens it, and `/apply` redirects there. The site no longer takes
applications itself; the form, its API and the `/admin` page came out on
Oct 25, 2026. Applications taken before then are still rows in the store.

The form at the end of the home page takes an email from anyone who is not
registering, rate limited per IP. **Storage** is `lib/store.ts`. With
`KV_REST_API_URL` and `KV_REST_API_TOKEN` set it uses Upstash Redis (add
"Upstash Redis" from the Vercel Marketplace and those are set for you); every
entry is a field of the `beacon:entries` hash, which the Upstash data browser
shows. That browser is the only view of the list now. Locally it writes
`.data/entries.json` (gitignored). On Vercel without a database it keeps
entries in `/tmp`, which does not survive a redeploy.

Optionally set `NOTIFY_WEBHOOK_URL` and every signup is also POSTed there as
JSON. `.env.example` lists both.

## Still to fill in

- A separate sponsors address, if wanted. Everything routes to `team.beaconhacks@gmail.com`.
