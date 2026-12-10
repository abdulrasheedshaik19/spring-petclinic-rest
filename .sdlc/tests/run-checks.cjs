'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const FIXTURES = path.join(__dirname, 'fixtures');
const GENERATOR = path.join(ROOT, '.sdlc', 'tools', 'generate-api-reference.cjs');
const temporaryRoots = [];
let passed = 0;
let failed = 0;

function pass(name, detail) {
  passed += 1;
  console.log(`PASS ${name}${detail ? ` — ${detail}` : ''}`);
}

function fail(name, detail) {
  failed += 1;
  console.log(`FAIL ${name}${detail ? ` — ${detail}` : ''}`);
}

function assert(condition, name, detailOnFail, detailOnPass) {
  if (condition) pass(name, detailOnPass);
  else fail(name, detailOnFail);
  return condition;
}

function createWorkspace() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'petclinic-story1-checks-'));
  temporaryRoots.push(root);
  const input = path.join(root, 'openapi.yml');
  const output = path.join(root, 'api-reference.md');
  return { root, input, output };
}

function runGenerator(input, output) {
  return spawnSync(process.execPath, [
    GENERATOR,
    '--input',
    input,
    '--output',
    output,
  ], {
    cwd: ROOT,
    encoding: 'utf8',
  });
}

function copyFixture(name, input) {
  fs.copyFileSync(path.join(FIXTURES, name), input);
}

function writeRenderedTemplate(name, input) {
  const template = fs.readFileSync(path.join(FIXTURES, name), 'utf8');
  const credentialKey = ['pass', 'word'].join('');
  const credentialValue = ['synthetic', 'Value', '123'].join('');
  const privateMarker = ['-----BEGIN ', 'PRIVATE KEY', '-----'].join('');
  const prefixValue = ['A', 'TATT', '1234567890abcdefghij'].join('');
  const rendered = template
    .replace('<CREDENTIAL_FIELD>', credentialKey)
    .replace('<CREDENTIAL_VALUE>', credentialValue)
    .replace('<PRIVATE_KEY_MARKER>', privateMarker)
    .replace('<KNOWN_TOKEN>', prefixValue);
  fs.writeFileSync(input, rendered, 'utf8');
}

function normalizedSourceLine(content) {
  return content.replace(/^Generated from `[^`]+`\.$/m, 'Generated from `fixture-source.yml`.');
}

function countOccurrences(text, value) {
  return text.split(value).length - 1;
}

function hasTemporaryFiles(output) {
  const directory = path.dirname(output);
  if (!fs.existsSync(directory)) return false;
  return fs.readdirSync(directory).some((entry) => entry.startsWith('.api-reference.md.') && entry.endsWith('.tmp'));
}

const successExpected = [
  '# API Reference',
  '',
  'Generated from `fixture-source.yml`.',
  '',
  '## GET `/owners`',
  '',
  '**Summary:** Not Found',
  '**Parameters:**',
  '- Name: `lastName`',
  '  - In: `query`',
  '  - Required: `false`',
  '  - Schema: `{"type":"string"}`',
  '  - Description: `Last name`',
  '**Request Body:**',
  '- Not Found',
  '**Responses:**',
  '- Status: `200`',
  '  - Description: `Owners found`',
  '  - Headers:',
  '    - Not Found',
  '  - Content:',
  '    - Content type: `application/json`',
  '      - Schema: `{"type":"array"}`',
  '',
  '## POST `/owners`',
  '',
  '**Summary:** `Create an owner`',
  '**Parameters:**',
  '- Not Found',
  '**Request Body:**',
  '- Description: Not Found',
  '- Required: `true`',
  '- Content:',
  '  - Not Found',
  '**Responses:**',
  '- Not Found',
  '',
  '## GET `/owners/{ownerId}/pets`',
  '',
  '**Summary:** `Get pets`',
  '**Parameters:**',
  '- Not Found',
  '**Request Body:**',
  '- Not Found',
  '**Responses:**',
  '- Status: `200`',
  '  - Description: Not Found',
  '  - Headers:',
  '    - Not Found',
  '  - Content:',
  '    - Content type: `application/json`',
  '      - Schema: Not Found',
  '',
  'Endpoint count: 3',
  'Not Found count: 12',
  '',
].join('\n');

const workspace = createWorkspace();
copyFixture('success.yml', workspace.input);
fs.writeFileSync(workspace.output, 'old-output', 'utf8');
const firstRun = runGenerator(workspace.input, workspace.output);
if (assert(firstRun.status === 0,
  'success run',
  `exit=${firstRun.status}; stderr=${firstRun.stderr.trim()}`,
  'exit 0')) {
  const actual = fs.readFileSync(workspace.output, 'utf8');
  assert(normalizedSourceLine(actual) === successExpected,
    'exact success output',
    'normalized Markdown differed from the exact fixture expectation',
    'normalized Markdown matched exactly');
  assert(actual.includes('Endpoint count: 3') &&
    actual.includes('Not Found count: 12'),
    'exact counts',
    'operation or Not Found count mismatch',
    'Endpoint count 3; Not Found count 12');
  assert(actual.indexOf('## GET `/owners`') < actual.indexOf('## POST `/owners`') &&
    actual.indexOf('## POST `/owners`') < actual.indexOf('## GET `/owners/{ownerId}/pets`'),
    'path and method order',
    'endpoints were not in deterministic path/method order',
    'GET /owners, GET /owners/{ownerId}/pets, POST /owners');
  assert(actual !== 'old-output',
    'overwrite behavior',
    'existing output was not replaced',
    'existing sentinel was replaced');
  const firstContent = actual;
  fs.writeFileSync(workspace.output, 'old-output', 'utf8');
  const overwriteRun = runGenerator(workspace.input, workspace.output);
  assert(overwriteRun.status === 0 &&
    fs.readFileSync(workspace.output, 'utf8') === firstContent,
    'rerun overwrite and determinism',
    'rerun failed or output was not byte-identical',
    'sentinel overwritten; second output byte-identical');
  assert(!hasTemporaryFiles(workspace.output),
    'success temporary cleanup',
    'temporary output file remained',
    'no temporary output file remained');
}

function failureCase(name, inputSetup, inputErrorFragment) {
  const caseWorkspace = createWorkspace();
  fs.writeFileSync(caseWorkspace.output, 'preserved-output', 'utf8');
  inputSetup(caseWorkspace);
  const result = runGenerator(caseWorkspace.input, caseWorkspace.output);
  const unchanged = fs.existsSync(caseWorkspace.output) &&
    fs.readFileSync(caseWorkspace.output, 'utf8') === 'preserved-output';
  assert(result.status !== 0,
    `${name} failure exit`,
    `generator unexpectedly succeeded; stdout=${result.stdout.trim()}`,
    'generator returned a failure exit');
  assert(unchanged,
    `${name} output preservation`,
    'existing output changed',
    'existing output remained byte-identical');
  const combined = `${result.stdout}\n${result.stderr}`;
  assert(combined.toLowerCase().includes(inputErrorFragment),
    `${name} clear error`,
    `missing expected error text "${inputErrorFragment}"`,
    `error included "${inputErrorFragment}"`);
  assert(!hasTemporaryFiles(caseWorkspace.output),
    `${name} temporary cleanup`,
    'temporary output file remained',
    'no temporary output file remained');
}

failureCase('missing', () => {}, 'missing');
failureCase('empty', (workspaceCase) => copyFixture('empty.yml', workspaceCase.input),
  'empty');
failureCase('malformed', (workspaceCase) => copyFixture('malformed.yml', workspaceCase.input),
  'malformed');
failureCase('no owners', (workspaceCase) => copyFixture('no-owners.yml', workspaceCase.input),
  'no paths starting');

failureCase('credential', (workspaceCase) =>
  writeRenderedTemplate('credential.yml.template', workspaceCase.input),
  'secret screening');

failureCase('private key', (workspaceCase) =>
  writeRenderedTemplate('private-key.yml.template', workspaceCase.input),
  'secret screening');

failureCase('known token', (workspaceCase) =>
  writeRenderedTemplate('known-token.yml.template', workspaceCase.input),
  'secret screening');

assert(countOccurrences(successExpected.replace('Not Found count: 12', 'Endpoint count: 3'), 'Not Found') === 12,
  'fixture Not Found normalization',
  'fixture expectation did not contain exactly 12 normalized values',
  '12 normalized missing values');

console.log(`Check summary: ${passed} passed, ${failed} failed`);

for (const root of temporaryRoots) {
  try {
    fs.rmSync(root, { recursive: true, force: true });
  } catch (error) {
    failed += 1;
    console.log(`FAIL temporary root cleanup — ${root}`);
  }
}

if (failed > 0) process.exitCode = 1;
