'use strict';

const fs = require('node:fs');
const path = require('node:path');
const YAML = require('yaml');

const ROOT = path.resolve(__dirname, '..', '..');
const HTTP_METHODS = new Set([
  'get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace',
]);
const SENSITIVE_KEY = /^(?:password|passwd|secret|token|bearer|authorization|api[_-]?key|client[_-]?secret|access[_-]?key|cookie)$/i;
const SECRET_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /ATATT[-A-Za-z0-9_=]{20,}/,
  /gh[pousr]_[A-Za-z0-9]{30,}/,
  /AKIA[0-9A-Z]{16}/,
  /sk-[-A-Za-z0-9]{20,}/,
];
const PLACEHOLDER = /(?:redacted|example|placeholder|changeme|your\b|required\b|not found|todo)/i;
const SAMPLE_KEYS = new Set(['example', 'examples', 'default', 'const', 'enum', 'value']);

function parseArgs(argv) {
  const options = {};
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (key !== '--input' && key !== '--output') {
      throw new Error('Unsupported command-line option.');
    }
    const value = argv[i + 1];
    if (!value || value.startsWith('--')) {
      throw new Error('A command-line option is missing its path.');
    }
    options[key === '--input' ? 'input' : 'output'] = path.resolve(ROOT, value);
    i += 1;
  }
  return options;
}

function compareText(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

function isEmpty(value) {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

function stableValue(value) {
  if (Array.isArray(value)) return value.map(stableValue);
  if (value && typeof value === 'object') {
    if (typeof value.$ref === 'string') return value.$ref;
    return Object.keys(value).sort(compareText).reduce((result, key) => {
      result[key] = stableValue(value[key]);
      return result;
    }, {});
  }
  return value;
}

function scanText(text) {
  if (SECRET_PATTERNS.some((pattern) => pattern.test(text))) return true;
  const assignment = /\b(?:password|passwd|secret|token|bearer|authorization|api[_-]?key|client[_-]?secret|access[_-]?key|cookie)\b\s*[:=]\s*["']?([^\s"'`,;]+)/i.exec(text);
  return Boolean(assignment && !PLACEHOLDER.test(assignment[1]));
}

function hasSecretLikeValue(document) {
  let found = false;

  function inspect(value, key, sensitiveParent) {
    if (found) return;
    const sensitive = sensitiveParent || SENSITIVE_KEY.test(String(key || ''));
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      const text = String(value);
      if (SECRET_PATTERNS.some((pattern) => pattern.test(text))) {
        found = true;
        return;
      }
      if (sensitive && text.trim() && !PLACEHOLDER.test(text)) {
        found = true;
        return;
      }
      if (scanText(text)) found = true;
      return;
    }
    if (Array.isArray(value)) {
      for (const entry of value) inspect(entry, '', sensitiveParent);
      return;
    }
    if (!value || typeof value !== 'object') return;

    for (const [childKey, childValue] of Object.entries(value)) {
      if (sensitive && SAMPLE_KEYS.has(childKey.toLowerCase())) {
        inspect(childValue, childKey, true);
      } else {
        inspect(childValue, childKey, false);
      }
    }
  }

  inspect(document, '', false);
  return found;
}

function normalize(document, sourcePath) {
  if (!document || typeof document !== 'object' || Array.isArray(document)) {
    throw new Error('The OpenAPI document must be a YAML mapping.');
  }
  if (!document.paths || typeof document.paths !== 'object' || Array.isArray(document.paths)) {
    throw new Error('The OpenAPI document has no usable paths mapping.');
  }

  const paths = Object.keys(document.paths)
    .filter((endpointPath) => endpointPath.startsWith('/owners'))
    .sort(compareText);
  if (paths.length === 0) {
    throw new Error('The OpenAPI document contains no paths starting with /owners.');
  }

  const operations = [];
  for (const endpointPath of paths) {
    const pathItem = document.paths[endpointPath];
    if (!pathItem || typeof pathItem !== 'object' || Array.isArray(pathItem)) continue;
    const methods = Object.keys(pathItem)
      .filter((method) => HTTP_METHODS.has(method.toLowerCase()))
      .sort((left, right) => compareText(left.toLowerCase(), right.toLowerCase()));
    for (const method of methods) {
      const operation = pathItem[method];
      if (!operation || typeof operation !== 'object' || Array.isArray(operation)) continue;
      operations.push({ path: endpointPath, method: method.toLowerCase(), pathItem, operation });
    }
  }
  if (operations.length === 0) {
    throw new Error('The OpenAPI document contains no usable HTTP operations under /owners.');
  }
  operations.sort((left, right) => compareText(left.path, right.path)
    || compareText(left.method, right.method));
  return { sourcePath, operations };
}

function renderApiReference(model) {
  let notFoundCount = 0;
  const lines = [
    '# API Reference',
    '',
    `Generated from \`${path.relative(ROOT, model.sourcePath).replace(/\\/g, '/')}\`.`,
    '',
  ];

  function display(value) {
    if (isEmpty(value)) {
      notFoundCount += 1;
      return 'Not Found';
    }
    const stable = stableValue(value);
    const text = typeof stable === 'string'
      ? stable.replace(/\r?\n/g, '\\n')
      : JSON.stringify(stable);
    return `\`${text.replace(/`/g, '&#96;')}\``;
  }

  function renderCollection(entries, missingLine, renderEntry) {
    if (!entries || typeof entries !== 'object' || Object.keys(entries).length === 0) {
      lines.push(missingLine);
      notFoundCount += 1;
      return;
    }
    for (const key of Object.keys(entries).sort(compareText)) {
      renderEntry(key, entries[key]);
    }
  }

  function mergedParameters(pathItem, operation) {
    const collected = [];
    let position = 0;
    for (const parameter of [
      ...(Array.isArray(pathItem.parameters) ? pathItem.parameters : []),
      ...(Array.isArray(operation.parameters) ? operation.parameters : []),
    ]) {
      const safeParameter = parameter && typeof parameter === 'object' ? parameter : {};
      const identity = safeParameter.name !== undefined && safeParameter.in !== undefined
        ? `${safeParameter.name}\u0000${safeParameter.in}`
        : `$ref:${safeParameter.$ref || ''}\u0000${position}`;
      const existing = collected.findIndex((entry) => entry.identity === identity);
      const item = { identity, parameter: safeParameter, position };
      if (existing < 0) collected.push(item);
      else collected[existing] = item;
      position += 1;
    }
    return collected.sort((left, right) => compareText(
      String(left.parameter.name || left.parameter.$ref || ''),
      String(right.parameter.name || right.parameter.$ref || ''),
    ) || compareText(String(left.parameter.in || ''), String(right.parameter.in || ''))
      || left.position - right.position);
  }

  function renderParameters(pathItem, operation) {
    lines.push('**Parameters:**');
    const parameters = mergedParameters(pathItem, operation);
    if (parameters.length === 0) {
      lines.push('- Not Found');
      notFoundCount += 1;
      return;
    }
    for (const { parameter } of parameters) {
      if (parameter.$ref !== undefined) {
        lines.push(`- Reference: ${display(parameter.$ref)}`);
      }
      lines.push(`- Name: ${display(parameter.name)}`);
      lines.push(`  - In: ${display(parameter.in)}`);
      lines.push(`  - Required: ${display(parameter.required)}`);
      lines.push(`  - Schema: ${display(parameter.schema)}`);
      lines.push(`  - Description: ${display(parameter.description)}`);
    }
  }

  function renderRequestBody(body) {
    lines.push('**Request Body:**');
    if (!body || typeof body !== 'object' || Array.isArray(body) || isEmpty(body)) {
      lines.push('- Not Found');
      notFoundCount += 1;
      return;
    }
    lines.push(`- Description: ${display(body.description)}`);
    lines.push(`- Required: ${display(body.required)}`);
    lines.push('- Content:');
    renderCollection(body.content, '  - Not Found', (mediaType, media) => {
      lines.push(`  - Content type: ${display(mediaType)}`);
      lines.push(`    - Schema: ${display(media && media.schema)}`);
    });
  }

  function renderResponses(responses) {
    lines.push('**Responses:**');
    if (!responses || typeof responses !== 'object' || Array.isArray(responses) || isEmpty(responses)) {
      lines.push('- Not Found');
      notFoundCount += 1;
      return;
    }
    for (const status of Object.keys(responses).sort(compareText)) {
      const response = responses[status];
      lines.push(`- Status: ${display(status)}`);
      lines.push(`  - Description: ${display(response && response.description)}`);
      lines.push('  - Headers:');
      renderCollection(response && response.headers, '    - Not Found', (name, header) => {
        lines.push(`    - Name: ${display(name)}`);
        lines.push(`      - Description: ${display(header && header.description)}`);
        lines.push(`      - Schema: ${display(header && header.schema)}`);
      });
      lines.push('  - Content:');
      renderCollection(response && response.content, '    - Not Found', (mediaType, media) => {
        lines.push(`    - Content type: ${display(mediaType)}`);
        lines.push(`      - Schema: ${display(media && media.schema)}`);
      });
    }
  }

  for (const item of model.operations) {
    lines.push(`## ${item.method.toUpperCase()} \`${item.path}\``);
    lines.push('');
    lines.push(`**Summary:** ${display(item.operation.summary)}`);
    renderParameters(item.pathItem, item.operation);
    renderRequestBody(item.operation.requestBody);
    renderResponses(item.operation.responses);
    lines.push('');
  }

  lines.push(`Endpoint count: ${model.operations.length}`);
  lines.push(`Not Found count: ${notFoundCount}`);
  return { content: lines.join('\n') + '\n', notFoundCount };
}

function readDocument(inputPath) {
  let source;
  try {
    source = fs.readFileSync(inputPath, 'utf8');
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      throw new Error('The OpenAPI source file is missing.');
    }
    throw new Error('The OpenAPI source file could not be read.');
  }
  if (!source.trim()) throw new Error('The OpenAPI source file is empty.');
  let document;
  try {
    document = YAML.parse(source);
  } catch {
    throw new Error('The OpenAPI source file contains malformed YAML.');
  }
  return document;
}

function atomicWrite(outputPath, content) {
  const outputDirectory = path.dirname(outputPath);
  let temporaryPath;
  let descriptor;
  try {
    fs.mkdirSync(outputDirectory, { recursive: true });
    temporaryPath = path.join(
      outputDirectory,
      `.${path.basename(outputPath)}.${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`,
    );
    descriptor = fs.openSync(temporaryPath, 'wx', 0o600);
    fs.writeFileSync(descriptor, content, 'utf8');
    fs.fsyncSync(descriptor);
    fs.closeSync(descriptor);
    descriptor = undefined;
    fs.renameSync(temporaryPath, outputPath);
    temporaryPath = undefined;
  } catch {
    if (descriptor !== undefined) {
      try { fs.closeSync(descriptor); } catch {}
    }
    if (temporaryPath) {
      try {
        fs.unlinkSync(temporaryPath);
      } catch {
        throw new Error(`Could not clean temporary output file: ${temporaryPath}`);
      }
    }
    throw new Error('Could not write the API reference; existing output was not changed.');
  }
}

function main() {
  if (Number(process.versions.node.split('.')[0]) !== 26) {
    throw new Error('This tool requires Node.js major version 26.');
  }
  const options = parseArgs(process.argv.slice(2));
  const inputPath = options.input || path.join(ROOT, 'src', 'main', 'resources', 'openapi.yml');
  const outputPath = options.output || path.join(ROOT, 'docs', 'generated', 'api-reference.md');
  const document = readDocument(inputPath);
  const model = normalize(document, inputPath);
  const parsedEndpointData = model.operations.map(({ path: endpointPath, method, pathItem, operation }) => ({
    path: endpointPath,
    method,
    pathItem,
    operation,
  }));
  if (hasSecretLikeValue(parsedEndpointData)) {
    throw new Error('Secret screening failed; generated output was not changed.');
  }
  const rendered = renderApiReference(model);
  if (hasSecretLikeValue(rendered.content)) {
    throw new Error('Secret screening failed; generated output was not changed.');
  }
  atomicWrite(outputPath, rendered.content);
  console.log(`Generated API reference (${model.operations.length} endpoints; ${rendered.notFoundCount} Not Found values).`);
}

try {
  main();
} catch (error) {
  console.error(error && error.message ? error.message : 'API reference generation failed.');
  process.exitCode = 1;
}
