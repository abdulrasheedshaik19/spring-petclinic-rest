const { readPayload, toolInput, toolName, isEditTool, deny } = require('./lib.cjs');

const { raw, data } = readPayload();
const name = toolName(data);
if (name && !isEditTool(name)) process.exit(0);
const hasTool = data.tool_name || data.toolName;
const text = hasTool ? JSON.stringify(toolInput(data)) : raw;

const patterns = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /ATATT[A-Za-z0-9_\-=]{20,}/,
  /gh[pousr]_[A-Za-z0-9]{30,}/,
  /AKIA[0-9A-Z]{16}/,
  /sk-[A-Za-z0-9]{20,}/,
];
for (const p of patterns) {
  if (p.test(text)) deny('Blocked: a secret-like value was found in the tool input. Redact it and retry.');
}

const keyed = /(password|passwd|secret|token|api[_-]?key)[\\"']*\s*[:=]\s*[\\"']*([A-Za-z0-9_\-.\/+=]{8,})/gi;
let m;
while ((m = keyed.exec(text)) !== null) {
  const value = m[2];
  if (/redacted|example|placeholder|changeme|your/i.test(value)) continue;
  if (!/\d/.test(value)) continue; // prose like "token: required" has no digits
  deny('Blocked: a credential assigned to "' + m[1] + '" was found in the tool input. Redact it and retry.');
}