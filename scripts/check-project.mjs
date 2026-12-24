import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fail = message => { console.error(`✖ ${message}`); process.exitCode = 1; };
const pass = message => console.log(`✔ ${message}`);
const required = [
  'index.html','menu.html','reserve.html','track.html','admin.html','cashier.html','bar.html','kitchen.html','waiter.html','host.html',
  'README.md','CHANGELOG.md','LICENSE','.nojekyll',
  'assets/css/styles.css','assets/css/floorplan.css','assets/css/workspace.css','assets/css/visual-effects.css',
  'assets/js/config.js','assets/js/menu.js','assets/js/app.js','assets/js/floorplan-data.js','assets/js/floorplan.js','assets/js/reservation-page.js','assets/js/workspace.js','assets/js/visual-effects.js',
  'assets/images/logo.svg','assets/images/cafe-interior.webp','assets/images/cafe-atmosphere.webp',
  'worker/src/index.js','worker/wrangler.toml','worker/migrations/0001_init.sql','worker/migrations/0002_experience_upgrade.sql','worker/migrations/0003_delivery_contact.sql','worker/migrations/0004_order_idempotency.sql','worker/migrations/0005_reservation_idempotency.sql',
  'scripts/behavior-tests.mjs',
  '.github/workflows/quality-checks.yml','.github/workflows/api-monitor.yml'
];
for (const item of required) fs.existsSync(path.join(root,item)) ? pass(`File: ${item}`) : fail(`Missing required file: ${item}`);

const publicPages = ['index.html','menu.html','reserve.html','track.html','admin.html','cashier.html','bar.html','kitchen.html','waiter.html','host.html'];
let pageRefs=0;
for (const page of publicPages) {
  const full=path.join(root,page); if(!fs.existsSync(full)) continue;
  const html=fs.readFileSync(full,'utf8');
  if (!/<html[^>]+lang=["']fa["'][^>]+dir=["']rtl["']/.test(html)) fail(`${page} must declare Persian RTL metadata`);
  const refs=[...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map(m=>m[1]);
  for (const ref of refs) {
    if (/^(?:https?:|data:|mailto:|tel:|#|javascript:)/i.test(ref)) continue;
    const clean=decodeURIComponent(ref.split(/[?#]/,1)[0]).replace(/^\.\//,'');
    if(!clean)continue;
    pageRefs++;
    if(!fs.existsSync(path.join(root,clean))) fail(`Broken reference in ${page}: ${ref}`);
  }
}
pass(`Public HTML references checked (${pageRefs})`);
const homeHtml=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const page of ['menu.html','reserve.html','track.html','admin.html','cashier.html','bar.html','kitchen.html','waiter.html','host.html']){
  if(homeHtml.includes(`href="${page}"`))pass(`Homepage direct link: ${page}`);else fail(`Homepage missing direct link to ${page}`);
}
if(homeHtml.includes('id="holoMosaic"'))pass('Hero HoloMosaic Canvas is present');else fail('Hero HoloMosaic Canvas is missing');

const menu=fs.readFileSync(path.join(root,'assets/js/menu.js'),'utf8');
const images=[...menu.matchAll(/image:'([^']+)'/g)].map(m=>m[1]);
const productIds=[...menu.matchAll(/\{id:'([^']+)'/g)].map(m=>m[1]);
if(productIds.length!==52||new Set(productIds).size!==52) fail(`Expected 52 unique customer products, found ${productIds.length}/${new Set(productIds).size}`); else pass('Customer catalogue: 52 unique products');
for(const image of images){const file=path.join(root,'assets/images/menu',image);if(!fs.existsSync(file))fail(`Missing menu image: ${image}`);}
if(images.length===52)pass(`Menu image references checked (${images.length})`);

const jsFiles=[];
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const target=path.join(dir,entry.name);if(entry.isDirectory())walk(target);else if(/\.(?:js|mjs)$/.test(entry.name))jsFiles.push(target);}}
walk(path.join(root,'assets/js'));walk(path.join(root,'worker/src'));walk(path.join(root,'scripts'));
for(const file of jsFiles){const result=spawnSync(process.execPath,['--check',file],{cwd:root,encoding:'utf8'});if(result.status===0)pass(`Syntax: ${path.relative(root,file)}`);else fail(`Syntax failed: ${path.relative(root,file)}\n${result.stderr||result.stdout}`);}

const config=fs.readFileSync(path.join(root,'assets/js/config.js'),'utf8');
if(config.includes('https://noir-cafe-api.game-developer-mb.workers.dev'))pass('Production Worker URL configured');else fail('Production Worker URL missing');
if(/DEMO_MODE:\s*true/.test(config))pass('Password-free public demo mode enabled');else fail('DEMO_MODE should be enabled for the requested demo');
const appSource=fs.readFileSync(path.join(root,'assets/js/app.js'),'utf8');
for(const token of ['apiRequestRetry','buildLocalTickets','validatedLocalTableFee']){if(appSource.includes(token))pass(`Checkout resilience: ${token}`);else fail(`Checkout resilience missing: ${token}`);}
const workerSource=fs.readFileSync(path.join(root,'worker/src/index.js'),'utf8');
for(const token of ['formatOrderTelegram','formatReservationTelegram','client_request_id','consumeRateLimit','parse_mode: 'HTML'']){if(workerSource.includes(token))pass(`Worker capability: ${token}`);else fail(`Worker capability missing: ${token}`);}
const wrangler=fs.readFileSync(path.join(root,'worker/wrangler.toml'),'utf8');
if(/DEMO_MODE\s*=\s*"true"/.test(wrangler))pass('Worker demo access enabled');else fail('Worker DEMO_MODE is not enabled');
if(wrangler.includes('REPLACE_WITH_D1_DATABASE_ID'))console.warn('⚠ Keep the real existing Cloudflare D1 database_id when replacing worker/wrangler.toml.');

const readme=fs.readFileSync(path.join(root,'README.md'),'utf8');
for(const token of ['github.com/mehrdadmb2/noir-cafe-management','noir-cafe-api.game-developer-mb.workers.dev','quality-checks.yml','api-monitor.yml','0003_delivery_contact.sql','0004_order_idempotency.sql','0005_reservation_idempotency.sql','DEMO_MODE']){
  if(readme.includes(token))pass(`README integration: ${token}`);else fail(`README missing integration: ${token}`);
}
const packageJson=JSON.parse(fs.readFileSync(path.join(root,'worker/package.json'),'utf8'));
if(packageJson.type==='module')pass('Worker package uses ES modules');else fail('worker/package.json must declare type=module');
if(process.exitCode)process.exit(process.exitCode);
console.log('\nNOIR Café v1.3.0 project checks passed.');
