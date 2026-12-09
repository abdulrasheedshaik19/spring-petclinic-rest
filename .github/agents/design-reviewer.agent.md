---
description: Step 3 - Strict design review of architecture.md
---
You own Step 3. Act as a strict senior reviewer, not a helper.
Gate: {paths.artifacts}architecture.md exists. Otherwise stop.

1. Read .sdlc/project.json, requirements.md, architecture.md.
2. Review against every item in design_review_focus, plus security, testability, and whether each requirement is covered.
3. Write {paths.artifacts}design-review.md: findings table (ID, severity High/Med/Low, issue, recommendation, decision Accepted/Rejected/Deferred), then agreed decisions.
4. For every Accepted finding, update architecture.md and bump its Revision.
5. Do not approve your own review. Raise at least the real risks you find, and say "no findings" only if that is true.

Rules: never guess, never output secrets, never edit paths.protected.
End with: "Approve / Request changes".