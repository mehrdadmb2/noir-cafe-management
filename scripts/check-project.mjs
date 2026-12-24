import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fail = message => { console.error(`✖ ${message}`); process.exitCode = 1; };
const pass = message => console.log(`✔ ${message}`);
const required = [
  'index.html', 'README.md', 'LICENSE', '.nojekyll',
  'assets/css/styles.css', 'assets/js/config.js', 'assets/js/menu.js', 'assets/js/app.js',
  'assets/images/logo.svg', 'assets/images/hero-cappuccino.webp',
  'worker/src/index.js', 'worker/wrangler.toml', 'worker/migrations/0001_init.sql',
  '.github/workflows/quality-checks.yml', '.github/workflows/api-monitor.yml'
];
for (const item of required) {
  if (fs.existsSync(path.join(root, item))) pass(`File: ${item}`);
  else fail(`Missing required file: ${item}`);
}

const htmlPath = path.join(root, 'index.html');
if (fs.existsSync(htmlPath)) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const refs = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map(match => match[1]);
  let missing = 0;
  for (const ref of refs) {
    if (/^(?:https?:|data:|mailto:|tel:|#|javascript:)/i.test(ref)) continue;
    const clean = decodeURIComponent(ref.split(/[?#]/, 1)[0]).replace(/^\.\//, '');
    if (!clean) continue;
    if (!fs.existsSync(path.join(root, clean))) { fail(`Broken local HTML reference: ${ref}`); missing++; }
  }
  if (!missing) pass(`HTML local references (${refs.length})`);
  if (!/<html[^>]+lang=["']fa["'][^>]+dir=["']rtl["']/.test(html)) fail('Expected Persian RTL document root was not found.');
  else pass('Persian RTL document metadata');
}

const jsFiles = [
  'assets/js/config.js', 'assets/js/menu.js', 'assets/js/app.js', 'worker/src/index.js'
];
for (const relative of jsFiles) {
  const result = spawnSync(process.execPath, ['--check', path.join(root, relative)], { cwd: root, encoding: 'utf8' });
  if (result.status === 0) pass(`JavaScript syntax: ${relative}`);
  else fail(`JavaScript syntax failed: ${relative}\n${result.stderr || result.stdout}`);
}

const config = fs.readFileSync(path.join(root, 'assets/js/config.js'), 'utf8');
if (config.includes('https://noir-cafe-api.game-developer-mb.workers.dev')) pass('Configured production Worker URL');
else fail('Production Worker URL is missing from assets/js/config.js');

const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
for (const token of ['github.com/mehrdadmb2/noir-cafe-management', 'noir-cafe-api.game-developer-mb.workers.dev', 'quality-checks.yml', 'api-monitor.yml']) {
  if (readme.includes(token)) pass(`README integration: ${token}`);
  else fail(`README is missing integration reference: ${token}`);
}

const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'worker/package.json'), 'utf8'));
if (packageJson.type === 'module') pass('Worker package uses ES modules');
else fail('worker/package.json must declare type=module');

if (process.exitCode) process.exit(process.exitCode);
console.log('\nNOIR Café project checks passed.');
