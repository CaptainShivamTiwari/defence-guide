# PRD v1 — Indian Defence Career Navigator (Milestone 1: NDA Only)

## Goal
Build a trustworthy, free, mobile-friendly web app that gives aspirants clear, source-cited guidance for the **NDA (National Defence Academy)** entry—from eligibility check to preparation roadmap and official application handoff.

## Must-Have for Milestone 1 (NDA Vertical Slice)
- **DATA-01:** Official UPSC NDA notification stored with URL, publication date, human-review date, and exact page excerpts.
- **EXAM-01:** Versioned exam timeline (application window, exam date, admit card) that supports corrections without erasing history.
- **ELIG-01:** Pure TypeScript eligibility pre-checker showing rule-by-rule results (Meets / Does not meet / More info needed / Needs official check) with exact citations.
- **ROAD-01:** Accessible NDA entry page and step-by-step stage roadmap that works 100% without AI.
- **PWA-01:** Offline-readable NDA pack with a clear warning banner ("Saved version; check official site for updates") and local-only checklist storage (IndexedDB) with a "Clear my data" button.
- **PRIV-01:** No login required; no personal data stored on servers or placed in URLs.
- **AI-01:** Contextual AI helper (Notice Reader & Eligibility Explainer) with database-only citations and a kill switch (kept OFF until evaluation tests pass).

## Explicit Non-Goals (Do Not Build)
- No login/accounts, application form submission, fee collection, or document uploads.
- No "chance of selection" percentages, predicted cutoffs, or medical fitness approval.
- No other entries (CDS, Agniveer, Navy, CAPF) until the NDA slice is 100% complete and tested.