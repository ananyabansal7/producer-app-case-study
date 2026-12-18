# Renegade producer app — clickable prototype

## What this is
An interview prototype for the Renegade Insurance PM case study. A mobile-first web app for producers
(often over 50, working on phones). It is NOT a production system: no real customer data, no sign-in,
no real sends. Every action is simulated in the browser.

## Stack
- Vite + React + TypeScript, plain CSS (no UI library needed).
- No backend. Load the JSON in `data/` at build time.
- Deploy as a static site (Vercel or Netlify).

## Source material in this folder
- `data/leads-quotes-renewals.json` — real rows from the data pack, replayed as of 30 Nov 2026.
  `leads` = new leads not yet submitted; `quotes` = leads with market submissions (`subs` per market);
  `ren` = renewals (dates moved forward one year); `mn` = market names; `qr` = quotes/submissions by market × business type.
  Customer and company names are made up.
- `data/appetite-evidence.json` — the 23 appetite sources (type, from, date, excerpt), keyed A001–A023.
- `reference/app-logic.js` — the working logic from the current prototype: appetite rules (RULES),
  eligibility (eligible / needs review / ineligible), critical fields, risk flags with why/evidence/next,
  and the full lead → quote → bind → renewal flow. Port this to TypeScript modules; keep the rules and numbers exactly.
- `reference/screens-markup.html` — the current screen markup (Today, Leads, Quotes, Renewals, details).
  Use it as the visual and copy reference. `{{...}}` holes map to values built in app-logic.js renderVals().
- `public/renegade-logo.svg` — logo.

## Brand
Navy #242B3E (primary), tan #B08D5E (accent), text tan #7A5A2E, light tan #F3ECE2, background #FBFBF9,
slate #5A6577, lines #E4E0D8. Headings: Plus Jakarta Sans 700–800. Body: Inter. Min body text 15px,
tap targets ≥ 44px. Status colours: red #9B1C1C on #FDE8E7, amber #7A4E0B on #FDF3DC, green #1E5E34 on #E3F4E8.

## Rules the product must keep (from the case study)
- Only a licensed producer recommends coverage, shares quotes, or records a bind. The AI drafts and suggests.
- Quotes stay "verification pending" until the producer verifies them. Sharing needs explicit approval.
  Customer acceptance is not binding; a renewal record is created only when a bind (with policy number) is recorded.
- Markets show Eligible / Needs review / Ineligible under recorded rules, with reason, source excerpt, date and next action.
  Declines and producer chat are review signals, never an automatic "closed".
- Every "needs attention" flag shows: why, evidence, next action.

## Screens
Bottom tabs: Today, Leads, Quotes, Renewals. Plus: appetite review inbox (entry on Today),
"What the assistant did" log with undo, customer "finish your quote" screen.
Routes should be real URLs (e.g. /leads/L0331) so the interviewer can deep-link.

## Hosting rules
- Show a small "Prototype · case study" label on every screen.
- Add `<meta name="robots" content="noindex">` and a robots.txt that disallows all.
- Don't use a domain that looks like Renegade's own.

## Design rules for producers 50+ on phones (added after first build)
- Body text 17–18px, headings 22–26px, buttons 48–56px tall. No dense tables.
- Plain English: "insurer" not "market", "Waiting for insurer response", "Needs confirmation", "Record the policy number" (bind).
- Lists, Home and summaries never show insurer names. Lead the card with the contact person’s name, then the lead/policy ID (both bold), then "Business: …". Insurer names appear only after a tap (detail steps, expandable sections, confirm dialogs).
- Status always icon + words: green "Eligible under recorded rules", amber "Needs confirmation", red "Ineligible under recorded rules".
- Detail screens: name, ID, status and next step first; then numbered steps; sources and history in expandable sections.
- Confirm before submitting, sharing, re-marketing and recording a policy. Success message after each action, with Undo where it can be undone. Drafts and typed answers are saved, never discarded.
- Help button on every screen, "How does this work?" next to unfamiliar features, a support phone number on /help.
- When the assistant fills application details, list each one with its source and an "AI" tag, before and after filling, with undo.
- Ineligible insurers can be chosen anyway, with a warning on the card and in the submit confirmation.
