# Story story-1 - Design Review
Story: story-1 | Revision: 1 | Status: Approved

## Findings

| ID | Severity | Issue | Recommendation | Decision |
|---|---|---|---|---|
| DR-1 | Med | The Node tool runtime and `yaml` dependency are named, but the design does not define a package manifest, lockfile, compatible Node version, or installation step. A clean environment could therefore fail nondeterministically or with an incompatible package. | Add `.sdlc/tools/package.json`, a lockfile, a supported Node.js version, an exact `yaml` version, and a deterministic local install command to the architecture. | Accepted |
| DR-2 | High | The secret-screening contract is narrower and less precise than the requirement to contain no secrets or credential-like values. For example, keys such as `authorization`, `bearer`, `client_secret`, or `access_key` and short credential values may not be detected by the listed rules. | Extend the contract to screen credential-like keys and values across the parsed document and final Markdown, while retaining known token prefixes and private-key blocks. Fail before write and never echo the matched value or key into output or logs. | Accepted |
| DR-3 | High | Parameter and field handling is underspecified. It does not say whether path-level and operation-level parameters are merged, whether HTTP-method filtering is explicit, or how request-body and response collections are rendered. This can produce incomplete AC-1 output despite a successful run. | Define path-level plus operation-level parameter merging, standard HTTP-method filtering, and Markdown normalization/rendering for parameter name/location/required/schema/description, request-body description/content/schema/required, and response status/description/headers/content. | Accepted |
| DR-4 | Med | "Endpoint count" and "Not Found count" are not defined. Implementations may count paths instead of operations or make inconsistent choices for empty arrays, null values, and absent sections. | Define endpoint count as the number of documented selected HTTP operation objects. Define Not Found count as the number of normalized required display fields or collection entries whose value is missing, null, empty, or otherwise unusable, and document the exact Markdown format and field rules. | Accepted |
| DR-5 | Med | The check-script design does not establish isolation or a safe fixture execution model. Replacing the real source or output directory could alter repository files or leave a partial fixture run. | Require tests to use temporary source/output paths or preserve and restore the real source and existing generated document. Add fixture cleanup and verification that no fixture artifacts remain after each run. | Accepted |
| DR-6 | Med | The architecture claims atomic replacement but does not define cleanup or cross-platform replacement behavior. A temporary-write failure or target replacement failure could leave temporary or partial artifacts and makes failure behavior less testable. | Specify same-directory temporary-file creation, cleanup on every failure, and a replacement implementation that works on the target platform while preserving the existing generated document until the replacement is committed. | Accepted |

## Configured-Focus Assessment

| Area | Assessment |
|---|---|
| Missing files | The real `src/main/resources/openapi.yml` exists. `.sdlc/tools/` and `.sdlc/tests/` are not present and are intentionally implementation targets. A dependency manifest and lockfile are Not Found and are covered by DR-1. |
| Empty input | Covered by the architecture's missing/empty validation failure path. |
| Rate limits | Not Found / Not Applicable: the design is a local file transformation and specifies no remote API or throttled integration. |
| Secret leakage | Covered by DR-2; implementation and test fixtures must prove that secrets are not written or echoed. |
| Missing fields | Covered by DR-3 and DR-4, including the exact `Not Found` normalization rule. |
| Integration failure | Covered by DR-1 and DR-6 for dependency setup and filesystem replacement failures. |
| Partial runs | Covered by DR-5 and DR-6 for fixture isolation and temporary-write/replace cleanup. |

## Agreed Decisions

1. Make tool dependency setup reproducible by defining a tool package manifest, lockfile, Node.js compatibility, exact dependency version, and install command.
2. Broaden and make explicit the secret-screening contract so generated Markdown and logs cannot expose credential-like values.
3. Specify parameter merging and Markdown field rendering for complete endpoint documentation.
4. Define operation-count and `Not Found`-count semantics.
5. Isolate check-script fixtures from real source and output files and clean all temporary artifacts.
6. Define same-directory temporary writing, cleanup, and cross-platform replacement semantics.

## Requirement Coverage

| Requirement | Coverage |
|---|---|
| FR-1 | Covered by generator selection, sorting, normalization, rendering, success overwrite, and check-script tests. DR-3 and DR-4 close two specification gaps. |
| FR-2 | Covered by validation, no-match and secret-failure paths, existing-output preservation, and negative tests. DR-2 and DR-6 strengthen the failure contract. |
| NFR-1 | Covered by stable path/method sorting and deterministic rendering; test coverage is required. |
| NFR-2 | Covered by the secret-screening contract and screening tests. |
| NFR-3 | Covered by the check-script and verifier report components. DR-5 makes fixture execution and report evidence more testable. |
| AC-1 | Covered by end-to-end success fixtures, ordered rendering, required counts, secret screening, and overwrite behavior. |
| AC-2 | Covered by missing, empty, malformed, no-match, and existing-output-preservation fixtures. |

## Security and Testability

The design is blocked at review only by the accepted ambiguities above. Security tests must include known token prefixes, private-key markers, credential assignments, and short or unkeyed suspicious values as judged by the documented contract. Testability must include assertions for exact Markdown, counts, clear errors, output preservation, temporary cleanup, determinism, and all four AC-2 input failures.

## Feedback

None yet
