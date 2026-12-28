# Indian Defence Career Navigator (`defence-guide`)

[![CI — Typecheck & Tests](https://github.com/CaptainShivamTiwari/defence-guide/actions/workflows/ci.yml/badge.svg)](https://github.com/CaptainShivamTiwari/defence-guide/actions/workflows/ci.yml)

**Live Demo:** https://defence-guide.vercel.app

An independent, offline-capable, source-cited career guidance web application for Indian Armed Forces officer entries—covering **NDA & NA (I), 2027**, **CDS (I), 2027**, **AFCAT 01/2027**, and **Indian Navy SSC Officer Jan 2028 (ST 28)** with a unified multi-entry eligibility finder.

> **Independence Notice:** Not affiliated with the Government of India, Ministry of Defence, UPSC, Indian Air Force, or Indian Navy. No applications, payments, OTPs, or identity documents are collected.

---

## Core Engineering Highlights

1. **Deterministic Rules Over Probabilistic Chatbots:** Eligibility verdicts (DOB cutoffs, marital rules, wing/academy degree streams, DGCA CPL relaxations) run inside pure TypeScript engines (`src/domain/`) verified by golden boundary tests—never guessed by an LLM.
2. **Citation-Gated AI Notice Reader + Kill Switch:** `src/ai/llmNoticeReader.ts` wraps Gemini structured JSON output behind three hard guardrails:
   - **Pre-LLM Abstention (English + Hinglish):** Blocks cutoff predictions, safe scores, medical clearance, and prompt-injection attempts before calling the model.
   - **Post-Generation Citation Validator:** Rejects responses containing hallucinated citation IDs, empty bodies, medical/cutoff leaks, or non-allowlisted URLs.
   - **Zero-Cost Safe Fallback:** Gracefully degrades to hybrid Hinglish/synonym retrieval when `AI_ENABLED !== "true"`, API keys are missing, or provider checks fail.
3. **Bitemporal Data Governance & Honest WAF Auditing:** Keeps `official_published_at`, `last_checked_at`, and `human_verified_at` strictly separate in Neon PostgreSQL. Automated daily GitHub Actions checks detect `HTTP 403` WAF blocks (`BLOCKED_BY_WAF`) and preserve verified timestamps rather than hashing error pages.
4. **Zero-PII Production Telemetry (`/status`):** Records aggregate `engineMode`, `fallbackReason`, `citationCount`, and `latencyMs`—never question text, DOBs, names, IPs, or cookies.
5. **Dynamic IST Cycle Lifecycle & Offline PWA:** Computes `upcoming` → `open` → `closing_soon` → `closed_exam_upcoming` → `exam_day` → `exam_complete` in `Asia/Kolkata` time so closed notices stop showing stale "Apply" buttons. Includes `sw.js`, PNG manifest icons, offline banner, and device-only checklists with JSON export and one-click wipe.

---

## Architecture Diagram

```mermaid
flowchart TD
  User[Browser / Installable PWA] --> SW[Service Worker sw.js\nApp Shell Offline Cache]
  User --> UI[Next.js 16 App Router\n/ , /finder , /nda , /cds , /status]
  UI --> LF[IST Cycle Lifecycle Engine\nsrc/domain/lifecycle.ts]
  UI --> ENG[Deterministic Rule Engines\nNDA · CDS · AFCAT · Navy SSC]
  UI --> AI_API[POST /api/v1/assistant/queries]
  AI_API --> GUARD[Pre-LLM Guardrail\nEnglish + Hinglish]
  GUARD -->|Blocked| ABST[guardrail_abstention]
  GUARD -->|Allowed| HYB[Hybrid Weighted Retrieval\nSynonyms + Hinglish]
  HYB --> GATE[Citation-Gated Gemini API\n+ Post-Gen Validator]
  GATE --> TEL[(Neon Postgres\nnotice_query_events)]
  HYB --> DB[(Neon Postgres ap-southeast-1\nBitemporal Spans & Releases)]
  GHA[GitHub Actions Daily Cron\ncheck-freshness.ts] -->|Logs REACHABLE / BLOCKED_BY_WAF| DB
  UI --> STAT[GET /api/v1/status/freshness & /telemetry]
  STAT --> DB
  