const fs = require('fs');
const path = require('path');

const DEFAULT_INPUT_DIR = path.join(__dirname, '..', '..', 'src', 'main', 'resources');
const DEFAULT_OUTPUT_FILE = path.join(__dirname, '..', '..', 'docs', 'generated', 'config-reference.md');

function trailingBackslashCount(text) {
  let count = 0;
  for (let index = text.length - 1; index >= 0 && text[index] === '\\'; index -= 1) {
    count += 1;
  }
  return count;
}

function decodeEscapes(text, sourceName, lineNumber) {
  let result = '';
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] !== '\\') {
      result += text[index];
      continue;
    }

    index += 1;
    if (index >= text.length) {
      throw new Error(`Malformed escape in ${sourceName} at line ${lineNumber}`);
    }

    const escaped = text[index];
    if (escaped === 't') result += '\t';
    else if (escaped === 'n') result += '\n';
    else if (escaped === 'r') result += '\r';
    else if (escaped === 'f') result += '\f';
    else if (escaped === 'u') {
      if (!/^[0-9a-fA-F]{4}$/.test(text.slice(index + 1, index + 5))) {
        throw new Error(`Malformed unicode escape in ${sourceName} at line ${lineNumber}`);
      }
      result += String.fromCharCode(parseInt(text.slice(index + 1, index + 5), 16));
      index += 4;
    } else {
      result += escaped;
    }
  }
  return result;
}

function logicalLines(text, sourceName) {
  const physicalLines = text.split(/\r\n|\n|\r/);
  const lines = [];

  for (let index = 0; index < physicalLines.length;) {
    const startLine = index + 1;
    let logical = physicalLines[index];
    index += 1;

    while (trailingBackslashCount(logical) % 2 === 1) {
      logical = logical.slice(0, -1);
      if (index >= physicalLines.length) {
        throw new Error(`Unfinished continuation in ${sourceName} at line ${startLine}`);
      }
      logical += physicalLines[index].replace(/^\s+/, '');
      index += 1;
    }

    lines.push({ text: logical, line: startLine });
  }

  return lines;
}

function splitEntry(logical, sourceName, lineNumber) {
  let separatorIndex = -1;
  let separatorType = null;
  let escaped = false;

  for (let index = 0; index < logical.length; index += 1) {
    const char = logical[index];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (char === '\\') {
      escaped = true;
      continue;
    }
    if (char === '=' || char === ':') {
      separatorIndex = index;
      separatorType = char;
      break;
    }
    if (/\s/.test(char)) {
      separatorIndex = index;
      separatorType = 'whitespace';
      break;
    }
  }

  if (separatorIndex === -1) {
    return { keyText: logical, valueText: null };
  }

  const keyText = logical.slice(0, separatorIndex);
  let valueStart = separatorIndex + 1;

  if (separatorType === 'whitespace') {
    while (valueStart < logical.length && /\s/.test(logical[valueStart])) valueStart += 1;
    if (valueStart < logical.length && (logical[valueStart] === '=' || logical[valueStart] === ':')) {
      valueStart += 1;
    }
  }

  while (valueStart < logical.length && /\s/.test(logical[valueStart])) valueStart += 1;
  const valueText = logical.slice(valueStart);
  return { keyText, valueText };
}

function parseProperties(text, sourceName) {
  let decoded;
  try {
    decoded = new TextDecoder('utf-8', { fatal: true }).decode(
      Buffer.isBuffer(text) ? text : Buffer.from(text)
    );
  } catch (error) {
    throw new Error(`Invalid UTF-8 in ${sourceName}`);
  }

  const records = [];
  for (const logical of logicalLines(decoded, sourceName)) {
    if (/^\s*$/.test(logical.text)) continue;
    if (/^\s*[#!]/.test(logical.text)) continue;

    const entry = splitEntry(logical.text, sourceName, logical.line);
    const key = decodeEscapes(entry.keyText, sourceName, logical.line);
    if (!key) {
      throw new Error(`Empty key in ${sourceName} at line ${logical.line}`);
    }

    let state = 'valueless';
    let value = null;
    if (entry.valueText !== null) {
      value = decodeEscapes(entry.valueText, sourceName, logical.line);
      state = value.length === 0 ? 'empty' : 'non-empty';
    }

    records.push({ key, value, state, sourceName });
  }
  return records;
}

function discoverInputFiles(inputDir) {
  if (!fs.existsSync(inputDir)) {
    throw new Error('No matching application*.properties source files');
  }

  let names;
  try {
    names = fs.readdirSync(inputDir, { withFileTypes: true });
  } catch (error) {
    throw new Error(`Input discovery failure: ${path.basename(inputDir)}`);
  }

  return names
    .filter((entry) => entry.isFile() && /^application.*\.properties$/.test(entry.name))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right));
}

function escapeTableCell(text) {
  return text.replace(/\|/g, '\\|').replace(/\r?\n|\r/g, '<br>');
}

function renderReference(records) {
  const redactedRecords = records.map((record) => {
    if (record.state === 'non-empty') {
      return { ...record, value: '[REDACTED]', redacted: true };
    }
    return { ...record, redacted: false };
  });

  const lines = [
    '# Configuration Reference',
    '',
    '| Key | Value | Source file |',
    '|---|---|---|'
  ];

  for (const record of redactedRecords) {
    const renderedValue = record.state === 'valueless'
      ? 'Not Found'
      : record.state === 'empty'
        ? '""'
        : '[REDACTED]';
    lines.push(`| ${escapeTableCell(record.key)} | ${renderedValue} | ${escapeTableCell(record.sourceName)} |`);
  }

  if (redactedRecords.length === 0) {
    lines.push('| _No properties found_ | - | - |');
  }

  const redactedCount = redactedRecords.filter((record) => record.redacted).length;
  lines.push('');
  lines.push(`Property count: ${redactedRecords.length}`);
  lines.push(`Redacted property count: ${redactedCount}`);
  return `${lines.join('\n')}\n`;
}

function generateConfigReference(inputDir, outputFile) {
  const files = discoverInputFiles(inputDir);
  if (files.length === 0) {
    throw new Error('No matching application*.properties source files');
  }

  const records = [];
  for (const fileName of files) {
    const filePath = path.join(inputDir, fileName);
    let buffer;
    try {
      buffer = fs.readFileSync(filePath);
    } catch (error) {
      throw new Error(`Read failure in ${fileName}`);
    }
    records.push(...parseProperties(buffer, fileName));
  }

  const reference = renderReference(records);
  const outputDir = path.dirname(outputFile);
  fs.mkdirSync(outputDir, { recursive: true });

  const temporaryFile = `${outputFile}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(temporaryFile, reference, { encoding: 'utf8', flag: 'wx' });
    fs.renameSync(temporaryFile, outputFile);
  } catch (error) {
    if (fs.existsSync(temporaryFile)) fs.unlinkSync(temporaryFile);
    throw new Error(`Output write failure: ${path.basename(outputFile)}`);
  }

  return { files: files.length, properties: records.length };
}

module.exports = {
  generateConfigReference,
  parseProperties,
  renderReference
};

if (require.main === module) {
  const inputDir = path.resolve(process.argv[2] || DEFAULT_INPUT_DIR);
  const outputFile = path.resolve(process.argv[3] || DEFAULT_OUTPUT_FILE);
  try {
    const result = generateConfigReference(inputDir, outputFile);
    process.stdout.write(`Generated configuration reference: ${result.properties} properties\n`);
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}
