---
applyTo: "docs/sdlc/**,reports/**"
---
Every SDLC artifact and report follows this layout:
- Line 1: a title with the story id.
- Line 2: "Story: <id> | Revision: <n> | Status: Draft or Approved".
- Last section: "## Feedback", with "None yet" until feedback arrives.
Only the agent that owns an artifact may edit it. Set Status to Approved only after the human says "Approve".
Tables are preferred for findings, tasks and criteria.