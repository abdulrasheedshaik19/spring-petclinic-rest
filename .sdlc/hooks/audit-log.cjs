const fs = require('fs');
const path = require('path');
const { ROOT, readPayload, toolName, toolInput, targetPaths, isEditTool, loadConfig } = require('./lib.cjs');

const { data } = readPayload();
const name = toolName(data);
if (!isEditTool(name)) process.exit(0);
const targets = targetPaths(toolInput(data));
if (!targets.length) process.exit(0);

const cfg = loadConfig() || {};
const reports = (cfg.paths && cfg.paths.reports) || 'reports/';
const file = path.join(ROOT, reports, 'audit-log.jsonl');
try {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, JSON.stringify({ time: new Date().toISOString(), tool: name, files: targets }) + '\n');
} catch {}