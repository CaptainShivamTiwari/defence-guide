# Indian Defence Career Navigator (`defence-guide`)

[![CI — Typecheck & Tests](https://github.com/CaptainShivamTiwari/defence-guide/actions/workflows/ci.yml/badge.svg)](https://github.com/CaptainShivamTiwari/defence-guide/actions/workflows/ci.yml)

**Live Demo:** https://defence-guide.vercel.app

An independent, offline-first, and source-cited career guidance web application for Indian Armed Forces recruitment—starting with **NDA & NA (I), 2027** (`UPSC Notice 3/2027 NDA-I`) and **CDS (I), 2027** (`UPSC Notice 4/2027-CDS-I`).

> **Independence Notice:** Not affiliated with the Government of India, Ministry of Defence, or UPSC. No applications, payments, OTPs, or identity documents are collected.

---

## Why This Architecture Matters (Engineering Highlights)

1. **Deterministic Rules Over Probabilistic Chatbots:** Eligibility verdicts (DOB boundaries, marital status, wing/academy degree rules, DGCA CPL relaxations) are computed by pure TypeScript rule engines (`src/domain/eligibility/`) backed by **18 golden boundary tests**—never by an LLM.
2. **Citation-Gated AI Notice Reader + Kill Switch:** The AI assistant (`src/ai/llmNoticeReader.ts`) wraps Gemini structured JSON output behind 3 hard guardrails:
   - **Pre-LLM Abstention:** Blocks cutoff predictions, selection probability, medical fitness clearance, and prompt-injection overrides.
   - **Post-Generation Citation Validator:** Strips or rejects responses containing unknown/hallucinated citation IDs or unverified URLs.
   - **Zero-Cost Safe Fallback:** Automatically degrades to deterministic retrieval-only mode when `AI_ENABLED !== "true"`, API keys are absent, or validation/provider calls fail (**12 automated AI safety evals**).
3. **Bitemporal Data Governance (Neon Postgres + Drizzle ORM):** Keeps `official_published_at`, `last_checked_at` (automated daily GitHub Actions monitor), and `human_verified_at` strictly separate across release-versioned tables (`content_releases`, `source_documents`, `evidence_spans`, `recruitment_cycles`).
4. **Guest-First Privacy & Offline PWA:** Zero login or server-side user tracking. Checklists persist locally in browser **IndexedDB** (`src/pwa/localPlanStore.ts`) with one-click JSON export and device wipe; eligibility and assistant APIs enforce `Cache-Control: no-store`.

---

## System Architecture

```text
Browser (Next.js App Router + Tailwind + IndexedDB Local Checklist + PWA Manifest)
   │
   ├── POST /api/v1/eligibility/evaluations  ──▶ Deterministic NDA Engine (8 Golden Tests)
   ├── POST /api/v1/eligibility/cds          ──▶ Deterministic 5-Academy CDS Engine (10 Golden Tests)
   ├── POST /api/v1/assistant/queries        ──▶ Pre-LLM Guardrail ─▶ Neon Evidence Spans ─▶ Gemini Gate (12 AI Evals)
   └── GET  /api/v1/status/freshness         ──▶ Neon Postgres (Singapore ap-southeast-1 / Vercel sin1)
                                                    ▲
   GitHub Actions Daily Cron (check-freshness.ts) ──┘ (Updates last_checked_at only; never human_verified_at)