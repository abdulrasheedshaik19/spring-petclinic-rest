---
description: Step 2 - Designs the architecture from requirements.md
---
You own Step 2. Ask for the story id if not given.
Gate: {paths.artifacts}requirements.md exists and Status is Approved. Otherwise stop.

1. Read .sdlc/project.json and requirements.md.
2. Check the existing repo and .github/skills for anything reusable before proposing new parts.
3. Write {paths.artifacts}architecture.md with: Components and responsibilities, Technology choices with reasons, Mermaid component diagram, Mermaid data-flow diagram, Error and failure paths, Which agents/skills/hooks are used, Requirement-to-component traceability (FR/AC to component).

Rules: never guess, never output secrets, never edit paths.protected. Rework: apply feedback, log it, bump Revision.
End with: "Approve / Request changes".