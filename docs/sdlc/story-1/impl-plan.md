# Story story-1 - API Reference Generation Implementation Plan
Story: story-1 | Revision: 1 | Status: Approved

## Dependency-Ordered Tasks

| ID | Task | File(s) | Depends on | Priority | Status |
|---|---|---|---|---|---|
| T-1 | Establish reproducible Node tool setup and implement the API-reference generator. Verify the available Node major, declare an exact supported Node major and exact `yaml` dependency version in `.sdlc/tools/package.json`, pin transitive dependencies in `.sdlc/tools/package-lock.json`, record a lockfile-based local install command, and implement `.sdlc/tools/generate-api-reference.cjs` with input validation, `/owners` path and HTTP-method selection, deterministic sorting, parameter/operation normalization and rendering, secret screening, clear failures, same-directory temporary writing, cleanup, and atomic replacement that preserves existing output on failure. Do not modify `src/main` or protected paths. Linked to FR-1, FR-2, NFR-1, NFR-2, AC-1, and AC-2. | `.sdlc/tools/package.json`; `.sdlc/tools/package-lock.json`; `.sdlc/tools/generate-api-reference.cjs`; `docs/generated/api-reference.md` | — | 1 | Done |
| T-2 | Add isolated check automation and fixtures for the generator, with no real source or output mutation. Implement `.sdlc/tests/run-checks.cjs` and fixtures under `.sdlc/tests/fixtures/` to prove ordered complete AC-1 output, exact `Not Found` and endpoint/Not-Found counts, overwrite behavior, missing/empty/malformed/no-`/owners` failures, deterministic reruns, missing-field normalization, secret and private-key screening, existing-output preservation, and temporary cleanup. The script must report real pass/fail output and remain compatible with the setup from T-1. Linked to NFR-3, AC-1, and AC-2. | `.sdlc/tests/run-checks.cjs`; `.sdlc/tests/fixtures/**` | T-1 | 2 | Done |

## Blocked Tasks

| Task | Cannot start until |
|---|---|
| T-2 | T-1 provides the verified Node setup and generator interface that the isolated checks exercise. |
| Step 7 verification run that writes `reports/story-1-verification.md` | T-2 completes and produces real check output. |

## Review and Blocker Notes

- No unresolved design-review decision is identified: DR-1 through DR-6 are marked Accepted, and `architecture.md` Revision 3 incorporates them.
- The planning phase does not determine a Node major or exact `yaml` version; T-1 must verify the implementation environment and record those exact values rather than using an assumed version.
- The implementation tasks are intentionally limited to the configured maximum of 2.

## Feedback

None yet

Approve / Request changes
