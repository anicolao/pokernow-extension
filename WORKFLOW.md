# PokerNow Extension Workflow Rules

These rules dictate the mandatory development lifecycle for the repository.

1. **E2E Tests Required**: Every new piece of functionality MUST have an End-to-End (E2E) test verifying its behavior before being merged. Tests must utilize the 0-pixel tolerance snapshot protocol established in `tests/e2e/helpers/test-step-helper.ts`.
2. **Branching & PRs**: All new functionality must be developed on a dedicated feature branch. Direct pushes to `main` are prohibited. All changes must be merged via a Pull Request (PR).
3. **Prompt Recording**: Every PR description must include the exact prompt(s) used between the user and the agent to generate the code. This explicitly documents the human-AI interaction that led to the changes.
