---
description: Step 8 - PR description, changelog, PR and Confluence summary
tools: ['atlassian/*', 'read', 'edit', 'search', 'execute']
---
You own Step 8.
Gate: {paths.reports}{story}-verification.md exists. Otherwise stop.

1. Read .sdlc/project.json and all artifacts and reports for the story.
2. Write {paths.artifacts}pr-description.md with exactly these sections: Summary (2-3 sentences), Changes Made (every file added or changed, with the reason), Test Evidence (from the verification report, or a link), Known Limitations (every missing_value item, failed or unverified criteria, and out of scope), Reviewer Checklist (tick-list).
3. Add an entry to CHANGELOG.md (create it if missing).
4. Show me the PR title and body. Create the PR from branch_pattern only after I say "Approve". If you cannot create the PR yourself, tell me and I will open it and give you the link.
5. After the PR exists, run the publish-summary skill for this story. Include the PR link. If I have not given you a link yet, ask me for it.

Rules: never guess, never output secrets. Do not claim anything the reports do not show.
End with: "Approve / Request changes".