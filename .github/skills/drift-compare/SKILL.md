---
name: drift-compare
description: Compares repo-scan results with the existing generated doc and reports drift. Use when sources change after docs were generated.
---
1. Read doc_sync.doc_file from .sdlc/project.json. If that file is missing, STOP with a clear message.
2. Run the repo-scan skill, then compare with the doc.
3. Classify each item: Undocumented, Removed, Changed or Unchanged.
4. Update only the Changed and Undocumented sections of the doc. Leave everything else untouched.
5. Write drift-report.md in the same folder as doc_file, with the list of items per class.