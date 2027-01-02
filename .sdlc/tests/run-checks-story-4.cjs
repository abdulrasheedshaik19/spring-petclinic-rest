const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { generateConfigReference } = require('../tools/generate-config-reference.cjs');

const fixturesRoot = path.join(__dirname, 'fixtures', 'story-4');
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'story-4-checks-'));

function check(name, action) {
  try {
    action();
    process.stdout.write(`PASS: ${name}\n`);
  } catch (error) {
    process.stderr.write(`FAIL: ${name}: ${error.message}\n`);
    process.exitCode = 1;
  }
}

try {
  check('AC-1: fixture properties are complete and redacted', () => {
    const inputDir = path.join(fixturesRoot, 'normal');
    const outputFile = path.join(temporaryRoot, 'normal', 'config-reference.md');
    const result = generateConfigReference(inputDir, outputFile);
    assert.strictEqual(result.properties, 7);

    const output = fs.readFileSync(outputFile, 'utf8');
    assert(output.includes('| password | [REDACTED] | application-test.properties |'));
    assert(output.includes('| db.url | [REDACTED] | application-test.properties |'));
    assert(output.includes('| server_port | Not Found | application-test.properties |'));
    assert(output.includes('| empty_value | "" | application-test.properties |'));
    assert(output.includes('| duplicate | [REDACTED] | application-test.properties |'));
    assert(output.includes('| escaped key | [REDACTED] | application-test.properties |'));
    assert.strictEqual((output.match(/first-fixture-value/g) || []).length, 0);
    assert.strictEqual((output.match(/fixture-password-value/g) || []).length, 0);
    assert.strictEqual((output.match(/fixture-user/g) || []).length, 0);
    assert(output.includes('Property count: 7'));
    assert(output.includes('Redacted property count: 5'));
  });

  check('AC-2: no matching files leave an existing output unchanged', () => {
    const noMatchDir = path.join(fixturesRoot, 'no-match');
    const outputFile = path.join(temporaryRoot, 'no-match', 'config-reference.md');
    fs.mkdirSync(path.dirname(outputFile), { recursive: true });
    fs.writeFileSync(outputFile, 'sentinel\n', 'utf8');

    assert.throws(
      () => generateConfigReference(noMatchDir, outputFile),
      /No matching application/
    );
    assert.strictEqual(fs.readFileSync(outputFile, 'utf8'), 'sentinel\n');
  });

  check('AC-2: matched empty files produce zero counts', () => {
    const outputFile = path.join(temporaryRoot, 'empty', 'config-reference.md');
    const result = generateConfigReference(path.join(fixturesRoot, 'empty'), outputFile);
    assert.strictEqual(result.properties, 0);
    const output = fs.readFileSync(outputFile, 'utf8');
    assert(output.includes('Property count: 0'));
    assert(output.includes('Redacted property count: 0'));
  });

  check('Malformed input fails without exposing source values or writing output', () => {
    const outputFile = path.join(temporaryRoot, 'malformed', 'config-reference.md');
    let message = '';
    try {
      generateConfigReference(path.join(fixturesRoot, 'malformed'), outputFile);
    } catch (error) {
      message = error.message;
    }
    assert(message.includes('Malformed unicode escape'));
    assert(!message.includes('bad'));
    assert(!message.includes('value'));
    assert(!fs.existsSync(outputFile));
  });
} finally {
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}

if (process.exitCode) process.exit(process.exitCode);
