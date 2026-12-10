# Changelog

## Unreleased

- Added the generated `/owners` API reference and its generator, dependency lock, fixture-based checks, and SDLC evidence. Verification records 9 operations and 39 `Not Found` values.
- Documented known limitations: NFR-2 secret screening is limited to selected `/owners` operations and the real output scan found 0 findings; the Confluence summary is not yet verified; Maven dependency assessment was not completed; a real write or rename failure was not injected; and hooks were disabled because of a Windows process issue.
