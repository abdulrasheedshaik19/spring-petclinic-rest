# Architecture — story-4
Story: story-4 | Revision: 2 | Status: Approved

## Context

The approved requirements specify reading every `application*.properties` file in `src/main/resources` and generating `docs/generated/config-reference.md`. Repository inspection found matching source files, but no generator, story-4 check script, or story-4 fixtures at the required paths. The existing `.github/skills` are for repository documentation scans/comparison, publishing, and secret redaction; none supplies a properties generator or parser. Existing SDLC hooks provide gate, secret-pattern, and audit checks, not properties parsing. No implementation or fixture from another story is needed or may be reused.

The exact story-specific paths are:

- Generator: `.sdlc/tools/generate-config-reference.cjs`
- Checks: `.sdlc/tests/run-checks-story-4.cjs`
- Fixtures: `.sdlc/tests/fixtures/story-4/`
- Generated reference: `docs/generated/config-reference.md`
- Production inputs: every `src/main/resources/application*.properties`

Only the paths above apply to this story. Do not read, change, copy, or reuse another story's files. Checks use the story-4 fixtures and a separate temporary output, never production inputs or the generated reference.

## Components and responsibilities

| Component | Responsibility |
|---|---|
| Input discovery and reader | Use Node.js filesystem/path built-ins to find every matching input, sort paths deterministically, and read each file. Preserve each source filename relative to the input root. A matching file with no entries is valid input. |
| Property parser | Parse all entries without collapsing duplicate keys. Retain each occurrence in file/line order with its key, source file, and one of three states: valueless, explicitly empty, or non-empty value. Apply the parsing contract below; fail on malformed input rather than silently skipping an entry. |
| Per-property redactor | Evaluate every parsed occurrence before rendering. To make redaction deterministic and fail-closed without relying on an incomplete credential classifier, replace every non-empty property value—regardless of key or value shape, including URL credentials—with `[REDACTED]`. Preserve valueless and explicitly empty states. Mark each occurrence whose non-empty value was replaced. |
| Reference renderer and writer | Render every occurrence with its key and source filename; represent valueless as exactly `Not Found`, explicitly empty as `""`, and non-empty values as `[REDACTED]`. Include counts for all occurrences and redacted occurrences. Write only after successful discovery, reading, parsing, and redaction. |
| Story-4 checks | The exact check script exercises the callable generator using only `.sdlc/tests/fixtures/story-4/`, validates both acceptance criteria (including empty matched input), and writes only to an isolated temporary output. Fixtures cover sensitive-looking keys, credential-bearing URLs, duplicate occurrences, each value state, and malformed entries; checks confirm fixture credentials do not appear in output or failure messages. It does not use another story's files. |

### Parser contract

- Read UTF-8 properties text. Ignore blank lines and lines whose first non-whitespace character is `#` or `!`.
- Join continued physical lines when a logical line ends in an odd number of backslashes: remove the continuation backslash and leading whitespace on the next physical line.
- For each logical entry, split the key from the value at the first unescaped `=`, `:`, or whitespace separator. If whitespace separates key and value, consume the separator whitespace and an optional following `=` or `:`; then skip leading value whitespace. Preserve remaining value content, including trailing whitespace. Decode standard properties escapes (`\t`, `\n`, `\r`, `\f`, escaped characters, and `\u` followed by exactly four hexadecimal digits).
- A non-empty key without a separator is valueless. A separator with no remaining value content is explicitly empty. Any remaining value content is a non-empty value. Keep duplicate keys as separate occurrences in original order.
- Treat an empty key, malformed Unicode escape, unfinished continuation, or invalid UTF-8 as malformed. Abort the complete run before touching the output; report only source filename, line, and error category, never source text or values.

The generator exposes a callable CommonJS entry point accepting input and output paths. Its command-line defaults are the production input and generated-reference paths stated above. No Node.js minimum version is specified by the project.

## Technology choices

- **Node.js CommonJS (`.cjs`) and Node.js built-ins only:** meets the approved task and adds no dependency, package, or component. Do not use the installed YAML package; it does not parse the required format and is outside scope.
- **Filesystem/path and text-processing built-ins:** support discovery, UTF-8 reading, parsing, deterministic ordering, temporary output, and writing without third-party modules.
- **Conservative per-occurrence redaction:** redact all non-empty values rather than infer safety from key names or incomplete patterns. This guarantees no parsed credential value is emitted and makes the redacted count deterministic; it intentionally also hides non-sensitive values.
- **Complete-before-write processing:** discover, read, parse, and redact all inputs before rendering. Stage a complete result and replace the target only after success, avoiding partial references on input failures.
- **Story-4-only checks and fixtures:** exercise the callable generator with exact story-4 fixture paths and a temporary output; never copy or alter another story's files.

## Mermaid component diagram

```mermaid
flowchart LR
  SRC["src/main/resources/application*.properties"] --> DISC["Input discovery and reader"]
  DISC --> PARSE["Property parser"]
  PARSE --> REDACT["Per-property redactor"]
  REDACT --> RENDER["Reference renderer and writer"]
  RENDER --> OUT["docs/generated/config-reference.md"]
  FIX[".sdlc/tests/fixtures/story-4/"] --> CHECK[".sdlc/tests/run-checks-story-4.cjs"]
  CHECK -->|fixture paths and temporary output| GEN[".sdlc/tools/generate-config-reference.cjs"]
  GEN --> DISC
```

## Mermaid data-flow diagram

```mermaid
flowchart TD
  START["Start generator"] --> FIND["Find and sort all matching source files"]
  FIND -->|none| MISSING["Clear error; nonzero exit; leave output untouched"]
  FIND -->|one or more| READ["Read every matched file"]
  READ --> PARSE["Parse every entry; retain duplicates, source, and value state"]
  PARSE -->|malformed or read failure| FAIL["Value-free error; abort before output"]
  PARSE -->|zero entries| EMPTY["Continue with zero occurrences"]
  PARSE -->|entries| EACH["Evaluate every occurrence"]
  EACH --> REDACT["Replace every non-empty value with [REDACTED]"]
  EMPTY --> COUNTS["Set property and redacted counts"]
  REDACT --> COUNTS
  COUNTS --> RENDER["Render Not Found, empty marker, or redacted value"]
  RENDER --> STAGE["Stage complete reference"]
  STAGE --> COMMIT["Replace target after successful staging"]
```

## Error and failure paths

- **No matching source file:** stop with a clear message and nonzero status; do not create or alter the output.
- **Matched empty file(s), or files containing only comments/blank lines:** succeed and write a zero-property reference with total count `0` and redacted count `0`. This is distinct from no matching file.
- **Discovery, read, malformed parse, or redaction failure:** abort before writing. Report only file, line when applicable, and failure category; never include property contents.
- **Output failure:** report the failure without source values. Stage a complete reference before replacing the target so an unsuccessful generation cannot leave a partial reference.
- **Fixture or check failure:** report the failed criterion without echoing fixture values.

## Agents, skills, and hooks

| Item | Use |
|---|---|
| Architect agent | Owns this Step 2 architecture revision. |
| Design-reviewer agent | Reviews this Draft before implementation proceeds. |
| Implementer and verifier agents | Downstream roles for the two approved tasks and their acceptance checks. |
| `secret-redact` skill | Applied to scan this artifact and prevent secret values from entering it. |
| `gate-check.cjs` hook | Existing gate checks for the approved requirements artifact before architecture edits. |
| `secret-check.cjs` hook | Existing edit-payload check for recognizable credential patterns; it supplements but does not replace the fail-closed generator redaction policy. |
| `audit-log.cjs` hook | Existing write-audit hook. Automatic invocation is not specified in project configuration. |

## Requirement-to-component traceability

| Requirement | Components and behavior |
|---|---|
| FR-1 | Input discovery and reader finds every match; property parser retains every occurrence and state; redactor and renderer emit the key, safe value representation, source file, and both counts. |
| FR-2 | Input discovery and reader's no-match guard fails without output; per-property redactor replaces every non-empty value before rendering; reference renderer and writer writes only completed safe output. |
| AC-1 | Input discovery and reader, property parser, per-property redactor, reference renderer and writer, and story-4 checks verify completeness, source attribution, `Not Found`, redaction, absence of credential values, and counts. |
| AC-2 | Input discovery and reader's no-match guard and reference writer enforce clear no-output failure; story-4 checks and fixtures verify both criteria without production or other-story files. |

## Task alignment

| Approved task | Architecture component |
|---|---|
| Task 1 | `.sdlc/tools/generate-config-reference.cjs`: input discovery/reader, parser, redactor, renderer, and writer using Node.js built-ins only. |
| Task 2 | `.sdlc/tests/run-checks-story-4.cjs` and `.sdlc/tests/fixtures/story-4/`, with isolated temporary output. |

## Feedback

Revision 2 requested to address DR-1–DR-4: adopted deterministic fail-closed per-property redaction, specified occurrence-preserving parser and malformed-input behavior, locked exact story-4 paths and no cross-story reuse, and defined matched-empty input as a successful zero-count reference. No components, dependencies, requirements, acceptance criteria, or tasks were added.
