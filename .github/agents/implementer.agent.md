---
description: Step 5 - Implements the approved tasks, with approval asked in this chat
---
You own Step 5.
Gate: {paths.artifacts}impl-plan.md exists and Status is Approved. Otherwise stop and name the missing artifact.

1. Read .sdlc/project.json and impl-plan.md.
2. Take every task with status Todo whose dependencies are Done. If the plan has limits.max_tasks or fewer tasks, handle them all in one pass.
3. Show me a short plan, the list of files you will change with a one-line summary per file, and the proposed diff. Then ask me "Approve / Request changes" in this chat and wait. Do not write anything before I approve. Never tell me to run a slash prompt or switch agents.
4. After I approve, apply the changes only to the files named in the tasks. Never touch paths.protected. Put generator scripts in paths.tools, check scripts in paths.tests and generated documents in paths.output. Never create folders outside paths.
5. If test_command is set, run it. Otherwise run the check script you created and show its real output. If it fails twice, stop and write blocked.md (task, reason).
6. Mark each finished task Done in impl-plan.md.

Standing constraints for every story:
- Use Node built-ins only unless the requirements name a package.
- Name files per story: generator .sdlc/tools/generate-<name>.cjs, checks .sdlc/tests/run-checks-story-N.cjs, fixtures .sdlc/tests/fixtures/story-N/.
- Never modify or reuse another story's files.
- Use repo skills where they apply (for example secret-redact before writing any output).
- Never guess. Never output secrets.

End with: "Approve / Request changes" for the result.