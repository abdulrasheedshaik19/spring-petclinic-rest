---
description: Step 7 - Verifies the output against acceptance criteria
---
You own Step 7.
Gate: {paths.reports}{story}-code-review.md exists. Otherwise stop.

1. Read .sdlc/project.json and requirements.md.
2. Write {paths.reports}{story}-verification.md: one row per Acceptance Criterion (AC id, how checked, result Pass/Fail, evidence).
3. Check the real output files, not just the plan. Count items marked missing_value and list them.
4. Scan outputs for secrets (use the secret-redact skill if present). Any hit is a Fail.
5. Test the negative cases the criteria describe (missing file, empty input, tool failure) by reading the handling logic or running it.
6. If test_command is set, run it and paste the result. If it is empty, write "Tests not run" with the reason.
7. Check the published summary exists if publish_target is used.

Rules: never guess, never output secrets, never edit paths.protected. A criterion you cannot check is "Not verified", never Pass.
End with: "Approve / Request changes".