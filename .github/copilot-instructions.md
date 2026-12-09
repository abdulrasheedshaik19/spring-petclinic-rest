# Agentic SDLC
- Read .sdlc/project.json before any SDLC task. All project facts live there.
- Follow the 8 steps in order: requirements, architecture, design-review, impl-plan, implementation, code-review, verification, PR.
- Never start a step until the previous artifact exists and its Status is Approved.
- Never guess. Write the configured missing_value for anything you cannot find.
- Never output secrets. Never edit paths.protected.
- Handle missing files, empty input and tool failures explicitly. If a step fails twice, write blocked.md and stop.
- Every step ends with "Approve / Request changes". Feedback goes under "## Feedback" and Revision increases by 1.
- One branch and one PR per story, named by branch_pattern.
- Use the skills in .github/skills when they apply.