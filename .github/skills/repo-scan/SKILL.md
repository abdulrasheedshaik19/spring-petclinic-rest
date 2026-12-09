---
name: repo-scan
description: Lists the documentable items (for example API endpoints) found in the doc_sync.source_roots of .sdlc/project.json. Use before generating or comparing docs.
---
1. Read doc_sync.source_roots from .sdlc/project.json. If the block is missing, stop and say "doc_sync not configured".
2. Find the files. If none exist or all are empty, STOP and report "No sources found". Never produce a blank document.
3. Return a table: item, location (file and line), description, parameters, responses. Use missing_value for anything missing.
4. Read only. Never edit the source files.