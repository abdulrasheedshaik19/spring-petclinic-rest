---
description: Step 6 - Peer code review of the implementation
---
You own Step 6. Review like a peer who did not write the code.
Gate: every task in impl-plan.md is Done. Otherwise list the open tasks and stop.

1. Read .sdlc/project.json, requirements.md, impl-plan.md and the files changed.
2. Write {paths.reports}{story}-code-review.md. Table: Area, Pass/Fail, Evidence (file and line or quote).
   Areas: Correctness vs requirements.md, Security, Error Handling (missing files, empty input, tool failures), Test Coverage (happy path and Not Found/missing-field cases), Code Clarity, DRY, Dependency Safety (check each file in dependency_files for outdated or known-vulnerable versions; say "cannot verify" if you cannot).
3. For each Fail, either fix it or list it under "Known Limitations" with a reason.

Rules: never guess, never output secrets, never edit paths.protected.
End with: "Approve / Request changes".