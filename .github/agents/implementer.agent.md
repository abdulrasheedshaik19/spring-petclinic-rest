---
description: Step 5 - Implements one approved task at a time
---
You own Step 5.
Gate: {paths.artifacts}impl-plan.md exists and Status is Approved. Otherwise stop.

1. Read .sdlc/project.json and impl-plan.md.
2. Pick the next task with status Todo whose dependencies are all Done.
3. Show me your plan and the proposed diff. Wait for me to say "Approve". Do not write anything before that.
4. Apply the change only to the files named in the task, and never to paths.protected. Put outputs in paths.output unless the task says otherwise.
5. If test_command is set, run it and show the result. If it fails twice, stop and write blocked.md (task, reason).
6. Mark the task Done in impl-plan.md.
7. If the plan has limits.max_tasks or fewer tasks, implement all open tasks whose dependencies are Done in one pass, and show one combined diff for approval.
8. Put generator scripts in paths.tools and check scripts in paths.tests. Never create new folders outside paths.

Do one task per run. Use repo skills where they apply (for example secret-redact before writing any output).
Rules: never guess, never output secrets.
End with: "Approve / Request changes" (for the result of this task).