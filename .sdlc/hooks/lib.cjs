const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');

function readPayload() {
  let raw = '';
  try { raw = fs.readFileSync(0, 'utf8'); } catch {}
  let data = {};
  try { data = JSON.parse(raw); } catch {}
  return { raw, data };
}

const toolName = (d) => String(d.tool_name || d.toolName || '');

function toolInput(d) {
  let t = d.tool_input ?? d.toolInput ?? d.toolArgs ?? {};
  if (typeof t === 'string') {
    try { t = JSON.parse(t); } catch { return { raw: t }; }
  }
  return t;
}

function norm(p) {
  let s = String(p);
  if (s.startsWith('file://')) {
    s = s.replace(/^file:\/\//, '');
    try { s = decodeURIComponent(s); } catch {}
    if (/^\/[a-zA-Z]:/.test(s)) s = s.slice(1);
  }
  s = s.replace(/\\/g, '/');
  const root = ROOT.replace(/\\/g, '/').replace(/\/$/, '');
  if (s.toLowerCase().startsWith(root.toLowerCase() + '/')) s = s.slice(root.length + 1);
  return s.replace(/^\.\//, '');
}

function targetPaths(input) {
  const out = [];
  (function walk(v, key) {
    if (typeof v === 'string') { if (/path|file|uri/i.test(key || '')) out.push(norm(v)); }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === 'object') Object.keys(v).forEach((k) => walk(v[k], k));
  })(input, '');
  return out;
}

const isEditTool = (name) => /edit|write|create|replace|patch|apply|insert/i.test(name);

function loadConfig() {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, '.sdlc', 'project.json'), 'utf8')); }
  catch { return null; }
}

function deny(msg) {
  console.error(msg);
  console.log(JSON.stringify({ permissionDecision: 'deny', permissionDecisionReason: msg }));
  process.exit(2);
}

module.exports = { ROOT, readPayload, toolName, toolInput, targetPaths, isEditTool, loadConfig, deny };