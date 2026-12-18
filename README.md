# Renegade producer app · clickable prototype

Case-study prototype. Vite + React + TypeScript, no backend. Every action is simulated in the browser
(state is kept in sessionStorage; "Reset the walk-through" is on the activity page, via the "Prototype · case study" badge).

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

## Routes (deep-linkable)

| Path | Screen |
| --- | --- |
| `/` | Today |
| `/leads`, `/leads/:id` | Leads list and lead detail (e.g. `/leads/L0331`) |
| `/quotes`, `/quotes/:id` | Quotes list and quote detail |
| `/renewals`, `/renewals/:id` | Renewals list and renewal detail (e.g. `/renewals/R0003`) |
| `/appetite` | Appetite review inbox |
| `/activity` | What the assistant did (with undo) |
| `/customer/:id` | Customer "finish your quote" screen |

## Where things live

- `src/logic/rules.ts` – appetite rules, eligibility, critical fields (ported 1:1 from `reference/app-logic.js`).
- `src/logic/views.ts` – lead / quote / renewal status and "needs attention" flags (ported 1:1).
- `src/screens/*` – one file per screen. `src/styles.css` – brand styles.

Prototype-only addition: on a lead submitted during the walk-through, "Simulate market replies" returns two
illustrative quotes so the verify → share → accept → bind steps can be shown. It is labelled as illustrative.

## Deploy (Vercel)

`vercel.json` rewrites every path to `index.html` (so deep links work) and sends `X-Robots-Tag: noindex`.
`public/robots.txt` disallows all crawlers and `index.html` carries `<meta name="robots" content="noindex">`.
