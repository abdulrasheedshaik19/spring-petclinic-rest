# Story 4 - Configuration Reference
Story: story-4 | Revision: 1 | Status: Approved

## Overview
As an operator, I need a reference of application configuration properties with sensitive values hidden, so I can understand the settings without exposing credentials. The sole source is `application*.properties` files in `src/main/resources`; the generated reference is `docs/generated/config-reference.md`.

## Functional Requirements
- **FR-1:** Read every property from every source `application*.properties` input and include its key, value, and source file in the generated reference. Render a property with no value as exactly `Not Found`, and include the total property count and redacted property count.
- **FR-2:** Evaluate every property in every input file for sensitive values, including sensitive-looking keys (password, secret, token, key) and credentials in URLs; replace sensitive values with `[REDACTED]`. If no matching source file exists, stop with a clear message and write no output. No credential value may appear anywhere in the output.

## Non-Functional Requirements
- Use Node.js built-ins only; add no dependencies or npm packages.
- Redaction must cover every property in every input file, not a subset.

## Acceptance Criteria
1. **AC-1:** Given one or more matching source files, the generated reference lists every property from every input file with its key, value, and source file; renders valueless properties as exactly `Not Found`; replaces sensitive values with `[REDACTED]`; contains no credential value; and ends with the property count and redacted count.
2. **AC-2:** Given no matching source file, the run stops with a clear message and writes nothing. A check script verifies both criteria using fixtures containing fake credentials; fixture files are confined to `.sdlc/tests/fixtures/story-4/`.

## Tasks
1. Implement the reference generator at `.sdlc/tools/generate-config-reference.cjs` using Node.js built-ins only, with complete per-property, per-input redaction and the specified no-input behavior.
2. Implement `.sdlc/tests/run-checks-story-4.cjs` and story-specific fixtures under `.sdlc/tests/fixtures/story-4/` to verify both acceptance criteria without modifying or reusing other stories' files.

## Assumptions
- None beyond the source story and the user-provided constraints.

## Out of Scope
- YAML configuration, environment variables, editing source code, and running the application.
- Adding dependencies or modifying or reusing files belonging to other stories.

## Open Questions
- None identified from the available story and constraints.

## Feedback
None yet
