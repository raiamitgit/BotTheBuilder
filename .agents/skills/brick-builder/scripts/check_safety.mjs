import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO_ROOT = path.resolve(SKILL_DIR, '..', '..', '..');
const SKIP_DIRS = new Set(['node_modules', '.git', '.build-tmp']);
const TEXT_EXT = new Set([
  '.js', '.jsx', '.mjs', '.cjs', '.json', '.css', '.html', '.md', '.py', '.yml', '.yaml', '.txt',
]);

const CHECKS = [
  { name: 'Google API key', re: new RegExp('AIza[0-9A-Za-z\\-_]{30,}') },
  { name: 'Generic sk- key', re: new RegExp('\\bsk-[A-Za-z0-9]{20,}\\b') },
  { name: 'GitHub token', re: new RegExp('\\bgh[pousr]_[A-Za-z0-9]{20,}\\b') },
  { name: 'Private key block', re: new RegExp('BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY') },
  { name: 'Local home path', re: new RegExp('/(Users|home)/[a-zA-Z0-9._-]+/') },
  { name: 'Email address', re: new RegExp('[a-zA-Z0-9._%+-]+@(gmail|yahoo|hotmail|outlook|icloud)\\.com\\b', 'i') },
  { name: 'Internal repo name', re: new RegExp('world-of-' + 'wonders', 'i') },
  { name: 'Internal env ref', re: new RegExp('\\.firebase' + 'rc|FIREBASE_' + 'TOKEN|GOOGLE_AI_' + 'STUDIO') },
];

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const files = walk(REPO_ROOT);
const findings = [];

for (const file of files) {
  const rel = path.relative(REPO_ROOT, file);
  const ext = path.extname(file).toLowerCase();
  if (!TEXT_EXT.has(ext)) continue;
  const content = fs.readFileSync(file, 'utf8');
  for (const check of CHECKS) {
    if (check.re.test(content)) findings.push(`${rel}: matched ${check.name}`);
  }
}

if (findings.length > 0) {
  console.error('Safety scan FAILED:');
  for (const f of findings) console.error('  -', f);
  process.exit(1);
}

console.log(`Safety scan PASSED (${files.length} files scanned, 0 leaks found).`);
