# Story 1 - API Reference Generation
Story: story-1 | Revision: 2 | Status: Approved

## Overview

As a developer, generate an API reference for the `/owners` endpoints from `src/main/resources/openapi.yml` so that the documentation matches the OpenAPI specification.

The sole input is `src/main/resources/openapi.yml`. The generated document is written to `docs/generated/api-reference.md`.

## Functional Requirements

| ID | Requirement |
|---|---|
| FR-1 | Generate the API reference for every path in `src/main/resources/openapi.yml` whose path starts with `/owners` (including nested paths such as `/owners/{ownerId}/pets`), and every method on those paths, sorted by path and then method. Include each endpoint's summary, parameters, request body, and responses. Any missing value must be written exactly as `Not Found`. On success, overwrite `docs/generated/api-reference.md`. |
| FR-2 | Stop with a clear message and write no output if `src/main/resources/openapi.yml` is missing, empty, or malformed, or if it parses but contains no path starting with `/owners`. On any failure, leave an existing `docs/generated/api-reference.md` untouched. The generated output must contain no secrets or credential-like values. |

## Non-Functional Requirements

| ID | Requirement |
|---|---|
| NFR-1 | Output generation must be deterministic for the same valid input, including stable path and method ordering. |
| NFR-2 | The generated Markdown must not expose secrets or credential-like values. |
| NFR-3 | Step 5 produces a check script in `.sdlc/tests/` that proves AC-1 and AC-2, with fixtures for missing, empty, and malformed input. Step 7 runs the script and puts its real output in `reports/story-1-verification.md`. |

## Acceptance Criteria

| ID | Acceptance Criterion |
|---|---|
| AC-1 | Given a valid `src/main/resources/openapi.yml` with at least one path starting with `/owners`, every such path (including nested paths) and method is listed in path-then-method order with summary, parameters, request body, and responses; missing values are exactly `Not Found`; `docs/generated/api-reference.md` ends with the endpoint count and the `Not Found` count, contains no secrets or credential-like values, and overwrites any existing file. |
| AC-2 | Given a missing, empty, or malformed `src/main/resources/openapi.yml`, or a parseable file with no path starting with `/owners`, the run stops with a clear message and writes no output; any existing `docs/generated/api-reference.md` remains untouched. |

## Assumptions

- `src/main/resources/openapi.yml` is the only source for API reference data.
- The `/owners` endpoint set consists of every path in `src/main/resources/openapi.yml` that starts with `/owners`, including nested paths.
- Missing fields or values are represented exactly as `Not Found`.

## Out of Scope

- Controller classes.
- API resources other than `/owners`.
- Running the application.
- Adding or modifying source code outside the generation of the specified API reference.

## Open Questions

None

## Feedback

Revision 2: Added the Step 5 check-script and Step 7 verification-output requirement; defined `/owners` paths to include every path starting with `/owners`, including nested paths; added the parseable-input/no-`/owners` failure case; specified that failures leave an existing generated document untouched and success overwrites it; set Open Questions to None; retained exactly two Functional Requirements and two Acceptance Criteria; set Revision to 2 and Status to Draft.

Approve / Request changes
