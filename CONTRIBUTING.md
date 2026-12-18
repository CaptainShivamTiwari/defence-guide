# How We Collaborate (Track A & Track B)

We work in one shared repository with clear ownership so we do not overwrite each other's files.

## Ownership
- **Track A (Data, Database & Rules):** Owns `src/db/`, `src/domain/eligibility/`, `src/ingestion/`, `tests/golden-rules/`, and `docs/nda-source-pack.md`.
- **Track B (UI, PWA, AI & Evals):** Owns `src/app/`, `src/ai/`, `src/pwa/`, `tests/ai-evals/`, `tests/e2e/`, and `docs/prd.md`.
- **Shared Contract:** `src/domain/contracts.ts` is agreed upon by both tracks before changing.

## Git Workflow (Always Follow This)
1. Never push directly to `main`.
2. Always pull the latest `main` before starting new work:
   `git checkout main && git pull origin main`
3. Create a short branch name: `feat/your-task-name` or `fix/bug-name`.
4. Before opening a Pull Request, run `npx tsc --noEmit` to make sure there are zero TypeScript errors.
5. The other teammate reviews and merges the PR.