# Story 1 - API Reference Generation
Story: story-1 | Revision: 3 | Status: Approved

## Scope

Generate `docs/generated/api-reference.md` solely from `src/main/resources/openapi.yml`. Include every path starting with `/owners` (including nested paths) and every method on each path. This design does not modify `src/main`.

Repository inspection found the configured OpenAPI source, but no existing `.sdlc/tools/` or `.sdlc/tests/` directory or implementation to reuse. The requested generator and check script are therefore implementation artifacts for Step 5, not existing files. The `secret-redact` skill and the three configured hooks are reusable.

## Components and Responsibilities

| Component | Responsibility | Interface or output |
|---|---|---|
| Generator | A Node.js script at `.sdlc/tools/generate-api-reference.cjs`, implemented as functions to validate input, select `/owners` paths, normalize values, render Markdown, screen secrets, and atomically write on success. Validate that the source exists, is non-empty and valid YAML, and contains at least one `/owners` path. Sort paths and methods deterministically; use exactly `Not Found` for missing values. On any failure, report a clear error and preserve existing output. | Reads `src/main/resources/openapi.yml`; writes `docs/generated/api-reference.md` only after all checks pass. |
| Check Script with fixtures | `.sdlc/tests/run-checks.cjs` exercises the generator with fixtures in `.sdlc/tests/fixtures/`. Cover successful generation and overwrite, missing/empty/malformed inputs, no `/owners` paths, deterministic output, missing-value normalization, screening behavior, and preservation of existing output on failure. | Executable checks with real pass/fail output for the verifier. |
| Verification Report | The Verifier agent runs the check script and records its actual output and result in `reports/story-1-verification.md`. | Verification report; do not claim results that were not produced by running the script. |

## Technology Choices

| Choice | Reason and constraint |
|---|---|
| Node.js CommonJS generator (`.sdlc/tools/generate-api-reference.cjs`) | This is the specified implementation runtime and location. Keep validation, selection, normalization, rendering, screening, and writing as separable functions. The implementation design uses a declared supported Node.js major version; the exact supported version and install command are recorded in `.sdlc/tools/package.json` and this directory's setup instructions. |
| `yaml` npm package installed in `.sdlc/tools` | Parse the only source as YAML rather than interpreting it as text. `.sdlc/tools/package.json` declares an exact `yaml` version and `.sdlc/tools/package-lock.json` pins the transitive dependency tree. The implementation installs from the lockfile locally and does not commit `node_modules`. |
| Markdown output | Matches the required `docs/generated/api-reference.md` deliverable. Render endpoint count and `Not Found` count as required by AC-1. |
| Stable sorting and atomic replacement | Sort path strings and method names before rendering for deterministic output. Create a temporary file in `docs/generated/`, write and close it only after validation, rendering, and screening pass, then replace the target. Clean the temporary file on every failure. Use an overwrite/replacement primitive that preserves the existing target until replacement succeeds on the implementation platform. |

### Secret-screening contract

Screen the parsed source values and the final rendered Markdown before any write. Fail the generation if it contains:

- A credential-like assignment or field (`password`, `passwd`, `secret`, `token`, `bearer`, `authorization`, `api-key`/`api_key`, `client_secret`, `access_key`, or `cookie`) with a non-placeholder, non-empty value.
- A known token prefix detected by the repository hook patterns: `ATATT`, `gh[pousr]_`, `AKIA`, or `sk-`.
- A private-key block beginning with a `-----BEGIN ... PRIVATE KEY-----` marker.

Do not fail merely because a description contains a word such as `password` without an assigned credential value. Screening may normalize only for detection; it must not include or log the matched value or key in an error or report. A screening failure must produce a clear error and leave any existing generated file untouched. These matching rules define the generator screen; hook behavior is separately described below.

## Component Diagram

```mermaid
flowchart LR
    I[src/main/resources/openapi.yml] --> G[Generator functions]
    G -->|success after screening| O[docs/generated/api-reference.md]
    G -->|validation or screening failure| E[Clear error; no output write]
    F[Fixtures in .sdlc/tests/fixtures/] --> C[Check Script]
    C --> G
    G --> C
    C -->|real check output| V[Verifier agent writes reports/story-1-verification.md]
```

## Data Flow

```mermaid
flowchart TD
    S[Start] --> V{Input exists and is non-empty?}
    V -->|No| F[Fail clearly; do not write]
    V -->|Yes| P{YAML parses and has paths?}
    P -->|No| F
    P -->|Yes| O{Any path starts with /owners?}
    O -->|No| F
    O -->|Yes| X[Select all /owners paths and their methods]
    X --> T[Sort paths, then methods]
    T --> N[Normalize summary, parameters, request body, responses; missing values = Not Found]
    N --> R[Render Markdown and required counts]
    R --> Q{Secret screen passes?}
    Q -->|No| F
    Q -->|Yes| A[Atomically replace generated output]
    A --> D[Return success]
    F --> U[Existing output remains untouched]
    C[Check Script with fixtures] --> G[Exercise Generator]
    G --> C
    C --> W[Verifier records actual results in verification report]
```

## Endpoint and Count Normalization

- Select only keys on a selected `/owners` path item that are standard HTTP methods: `get`, `put`, `post`, `delete`, `options`, `head`, `patch`, and `trace`. Ignore path metadata keys such as `parameters`, `summary`, `description`, `servers`, and `$ref`.
- Merge path-item parameters with operation parameters. Operation parameters replace path-item parameters when both use the same `name` and `in` pair; otherwise retain both. Preserve deterministic parameter order by sorted `name`, then `in`, then original position only as a tie-breaker.
- Render every selected operation with: method, summary, parameters, request body, and responses. For a parameter, render name, location, required flag, schema, and description. For a request body, render description, required flag, content types, and schemas. For a response, render status code, description, headers, and content. Use `Not Found` for a required display field whose value is absent, null, an empty string, or an empty collection. If a reference such as `$ref` is present, render the reference value rather than treating it as missing.
- Endpoint count means the count of selected operation objects: one count unit for every selected path/method pair. `/owners` with `get` and `post` contributes two endpoints. `Not Found` count means the number of normalized required display fields or collection entries rendered as the exact text `Not Found`; a missing whole parameter/request-body/response section contributes one normalized missing-section value rather than one count per unrendered subfield.
- Use an explicit Markdown template and stable line/order rules. The check script verifies the template and counts rather than accepting an unspecified human-readable format.

## Check Fixture Isolation

The check script must not mutate or rename the repository's real `src/main/resources/openapi.yml` or `docs/generated/api-reference.md`. It either injects temporary source/output paths into the generator or creates a temporary repository-shaped workspace and copies fixture inputs and configuration there. It records and restores any real file used; in all cases it removes temporary directories and temporary output files after the run. Fixtures cover success/overwrite, missing, empty, malformed, no-`/owners`, deterministic rerun, missing-value normalization, screening, and existing-output preservation.

## Error and Failure Paths

| Failure or condition | Behavior | Existing generated output |
|---|---|---|
| OpenAPI input is missing | Stop with a clear missing-input error; do not render or write. | Untouched |
| Input is empty or whitespace-only | Stop with a clear empty-input error; do not render or write. | Untouched |
| YAML is malformed or has no usable `paths` map | Stop with a clear parse/input error; do not write. | Untouched |
| Parsed input has no path starting with `/owners` | Stop with a clear no-matching-path error; do not write. | Untouched |
| An endpoint field/value is absent | Render the exact text `Not Found`; this alone is not a failure. | Replaced only if the full run succeeds |
| Screen detects a credential-like assignment or field, a known token prefix, or a private-key block | Stop with a clear screening error; do not include the matched value or key in the error or log. | Untouched |
| Description contains only a word such as `password`, without a credential assignment | Do not fail on that word alone. | Normal success/failure rules apply |
| Rendering, temporary write, or replacement fails | Stop with a clear write error; do not treat a partial temporary file as successful output. | Untouched unless final replacement already committed |
| Temporary file cleanup fails | Stop with a clear cleanup error and report only the temporary path; the existing generated document remains unchanged. | Untouched |

## Agents, Skills, and Hooks

| Agent, skill, or hook | Use and verified behavior |
|---|---|
| Architect agent | Owns this architecture document and its traceability. |
| Implementer agent (Step 5) | Implements the Node generator and check script with fixtures; must not modify protected `src/main`. |
| Verifier agent (Step 7) | Runs `.sdlc/tests/run-checks.cjs` and writes the actual result to `reports/story-1-verification.md`. |
| `secret-redact` skill | Scans text/files for secret categories, replaces detected values with `[REDACTED]`, reports counts/locations without exposing values, and fails if findings remain in final output or a report. |
| `secret-check` hook | Configured as `preToolUse`. For edit-like tool input it blocks private-key blocks and the configured token patterns (`ATATT`, `gh[pousr]_`, `AKIA`, `sk-`), and blocks selected credential assignments under its implemented conditions. |
| `gate-check` hook | Configured as `preToolUse`. For edit-like calls it blocks targets under `paths.protected`, enforces the requirements-approved gate for `architecture.md`, enforces later artifact/report gates, and gates writes under configured output until an implementation plan is approved. |
| `audit-log` hook | Configured as `postToolUse`. For edit-like calls with target paths, it appends a timestamp, tool name, and target paths to the configured reports audit log. |

`repo-scan` is not used: Story 1 reads only `src/main/resources/openapi.yml` as the API-reference source.

## Requirement-to-Component Traceability

| Requirement or criterion | Components |
|---|---|
| FR-1: Generate all `/owners` paths and methods in path/method order; include summaries, parameters, request bodies, responses; use exact `Not Found`; overwrite on success | Generator; Check Script with fixtures |
| FR-2: Fail clearly for missing, empty, malformed, or no-`/owners` input; write no output on failure; preserve existing output; exclude secrets | Generator; Check Script with fixtures |
| NFR-1: Deterministic output for the same valid input | Generator; Check Script with fixtures |
| NFR-2: Generated Markdown contains no secrets or credential-like values | Generator; Check Script with fixtures |
| NFR-3: Check script proves AC-1 and AC-2 with missing, empty, and malformed fixtures; verifier records its real output | Check Script with fixtures; Verification Report |
| AC-1: Complete, ordered endpoint Markdown with required fields/counts, no secrets, and overwrite behavior | Generator; Check Script with fixtures |
| AC-2: Clear failure for invalid/no-match input, no output write, and preservation of existing output | Generator; Check Script with fixtures |

## Feedback

Revision 3 records design-review decisions DR-1 through DR-6: reproducible Node dependency setup; broader secret-screening rules; explicit endpoint, parameter, request-body, response, and count normalization; isolated fixtures; and temporary-write/replacement cleanup. The document remains Draft pending human approval.

None yet
