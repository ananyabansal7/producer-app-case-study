Paste this into Claude Code after `cd renegade-prototype` and `claude`:

Read CLAUDE.md and everything in data/ and reference/. Build the prototype it describes as a
Vite + React + TypeScript app in this folder. Port reference/app-logic.js to typed modules without
changing any rules, thresholds or numbers, and match reference/screens-markup.html for layout and copy.
Use real routes for each tab and detail screen. Make it look right at 390px wide and still usable on desktop
(centre a phone-width column). Then run it locally, click through the full flow
(lead → submit → verify quote → share → customer accepts → record bind → renewal appears;
renewal → contact → re-market → verify → share → record outcome) and fix anything that breaks.
When it works, add the noindex meta tag and robots.txt, commit, and tell me how to deploy it to Vercel.
