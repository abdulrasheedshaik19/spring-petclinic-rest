const fs = require('fs');
const path = require('path');
const { ROOT, readPayload, toolName, toolInput, targetPaths, isEditTool, loadConfig, deny } = require('./lib.cjs');

const cfg = loadConfig();
if (!cfg) process.exit(0);
const { data } = readPayload();
if (!isEditTool(toolName(data))) process.exit(0);
const targets = targetPaths(toolInput(data));
if (!targets.length) process.exit(0);

const P = cfg.paths || {};
const slash = (s) => String(s).replace(/\\/g, '/');
const withSlash = (s) => (slash(s).endsWith('/') ? slash(s) : slash(s) + '/');
const A = withSlash(P.artifacts || 'docs/sdlc/{story}/');
const R = withSlash(P.reports || 'reports/');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const tpl = (t) => new RegExp('^' + esc(t).replace('\\{story\\}', '([^/]+)') + '$');
const fill = (t, story) => path.join(ROOT, t.replace('{story}', story));
const exists = (f) => fs.existsSync(f);
const read = (f) => (exists(f) ? fs.readFileSync(f, 'utf8') : '');
const approved = (f) => /Status:\s*\**\s*Approved/i.test(read(f));
const under = (t, dir) => {
  const d = slash(dir).replace(/\/$/, '');
  return t === d || t.startsWith(d + '/');
};

// Step gates: [where the file lives, file name, check, message]
const gates = [
  { re: tpl(A + 'architecture.md'), need: (s) => approved(fill(A + 'requirements.md', s)), msg: 'requirements.md must exist and be Approved before architecture.md.' },
  { re: tpl(A + 'design-review.md'), need: (s) => exists(fill(A + 'architecture.md', s)), msg: 'architecture.md must exist before design-review.md.' },
  { re: tpl(A + 'impl-plan.md'), need: (s) => exists(fill(A + 'design-review.md', s)), msg: 'design-review.md must exist before impl-plan.md.' },
  { re: tpl(R + '{story}-code-review.md'), need: (s) => { const f = fill(A + 'impl-plan.md', s); return exists(f) && !/\bTodo\b/i.test(read(f)); }, msg: 'All tasks in impl-plan.md must be Done before the code review.' },
  { re: tpl(R + '{story}-verification.md'), need: (s) => exists(fill(R + '{story}-code-review.md', s)), msg: 'The code review report must exist before verification.' },
  { re: tpl(A + 'pr-description.md'), need: (s) => exists(fill(R + '{story}-verification.md', s)), msg: 'The verification report must exist before pr-description.md.' },
];

function anyPlanApproved() {
  const base = path.join(ROOT, A.split('{story}')[0]);
  if (!exists(base)) return false;
  return fs.readdirSync(base).some((s) => approved(path.join(base, s, 'impl-plan.md')));
}

for (const t of targets) {
  for (const p of P.protected || []) {
    if (under(t, p)) deny('Blocked: "' + t + '" is a protected path (paths.protected in .sdlc/project.json).');
  }
  for (const g of gates) {
    const m = t.match(g.re);
    if (m && !g.need(m[1])) deny('Blocked by SDLC gate: ' + g.msg);
  }
  if (P.output && under(t, P.output) && !anyPlanApproved()) {
    deny('Blocked by SDLC gate: impl-plan.md must be Approved before writing to ' + P.output);
  }
}