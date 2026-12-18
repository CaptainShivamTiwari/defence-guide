<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.



# Project & AI Assistant Rules

These rules apply to both human developers and any AI assistant working on this repo.

1. **No Fake Facts:** Never invent exam dates, age limits, fees, or eligibility rules. Every recruitment fact must link to an official government document.
2. **Human Approves Everything:** AI can draft code or extract text, but a human must review and merge every Pull Request and content update.
3. **Deterministic Eligibility Only:** Eligibility checks must be calculated by pure TypeScript code—never by an LLM/chatbot.
4. **Strict Citations for AI:** Any AI answer must cite verified database records from the active `release_id`. If the database does not have the answer, the AI must say it does not know.
5. **Privacy First:** Never commit `.env` files, API keys, or real user personal data (like DOB or Aadhaar). Never log user personal details or put them in URLs.
6. **Keep Scope Small:** Finish the complete NDA vertical slice before adding CDS, Agniveer, or any other entry.

<!-- END:nextjs-agent-upgrade -->
