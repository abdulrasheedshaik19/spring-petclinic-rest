---
name: secret-redact
description: Scans text or files for secrets and replaces them with [REDACTED]. Use before writing any output, report or published page.
---
1. Scan the given text or files for: passwords, tokens, API keys, secrets, private key blocks, connection strings with credentials, Bearer values, and long random strings assigned to key-like names.
2. Replace each value with [REDACTED].
3. Report: the count and each location (file and line). Never print the secret value itself; at most show its first 2 characters.
4. If the count is above 0 in final output or a report, fail the step and tell the human.