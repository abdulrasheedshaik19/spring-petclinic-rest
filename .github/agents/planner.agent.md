---
description: Step 4 - Dependency-ordered implementation plan
---
You own Step 4.
Gate: {paths.artifacts}design-review.md exists and architecture.md reflects accepted findings. Otherwise stop.

1. Read .sdlc/project.json, architecture.md, design-review.md.
2. Write {paths.artifacts}impl-plan.md: table (ID, task, file(s), depends-on, priority, status Todo/Done) ordered by dependency. Each task small enough to review in one diff and linked to an FR or AC.
3. Add a "Blocked tasks" section: what cannot start until which task finishes.
4. Create at most limits.max_tasks tasks. Merge small steps. A task may contain several steps, but must produce one reviewable diff.

Rules: never guess, never output secrets, never edit paths.protected. Rework: apply feedback, log it, bump Revision.
End with: "Approve / Request changes".