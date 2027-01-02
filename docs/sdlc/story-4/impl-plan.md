# Implementation Plan — story-4
Story: story-4 | Revision: 1 | Status: Approved

## Plan

| ID | Task | File(s) | Depends-on | Priority | Status |
|---|---|---|---|---|---|
| T1 | Implement the configuration reference generator (**FR-1, FR-2; AC-1, AC-2**) using Node.js built-ins only. Discover and process every matching input deterministically; preserve every property occurrence and its source, including duplicates and valueless/empty/non-empty states. Redact every non-empty value before rendering. Distinguish no matching files (clear failure, no output) from matched empty files (successful zero-count output); do not write until all processing succeeds, and keep errors free of source values. | `.sdlc/tools/generate-config-reference.cjs`; generated output: `docs/generated/config-reference.md` | — | Required | Done |
| T2 | Implement story-specific checks and fixtures (**AC-1, AC-2**) to verify complete property coverage, source attribution, value-state rendering, fail-closed redaction, counts, no-match/no-output behavior, and successful matched-empty input. Cover sensitive-looking keys, credential-bearing URLs, duplicates, and malformed input; verify fixture credentials do not appear in output or failure messages. Use only story-4 fixtures and an isolated temporary output; do not modify or reuse another story's files. | `.sdlc/tests/run-checks-story-4.cjs`; `.sdlc/tests/fixtures/story-4/` | — | Required | Done |

## Blocked tasks

None. No inter-task dependencies are declared, so neither task is blocked from starting. Run the complete checks after both tasks are implemented.

## Compatibility risk

The minimum Node.js version is **Not Found** in the approved architecture and design review. This remains a compatibility risk; no version is assumed here.

## Feedback

None yet.
