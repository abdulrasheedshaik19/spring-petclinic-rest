---
name: publish-summary
description: Publishes or updates the Confluence overview page for one story after its PR step. Use after Step 8.
---
1. Read publish_target, publish_title and project.name from .sdlc/project.json. If publish_target is empty, stop and say so.
2. Page title: publish_title with {project} = project.name and {Story-N} = the story id with a capital S (story-1 becomes Story-1). Example: "Documentation Summary - spring-petclinic-rest_Story-1".
3. Content: what was built (2-3 sentences), the PR link, a table of generated documents (path and counts), the acceptance criteria results from the verification report, links to the artifacts in docs/sdlc/<story>/ and reports/, and known limitations.
4. Run the secret-redact skill on the content first. Any hit stops the run.
5. Search the space for a page with exactly that title. If found, update it. If not, create it. Never create a duplicate.
6. If the Confluence call fails, retry once, then write blocked.md (story, reason) and stop.