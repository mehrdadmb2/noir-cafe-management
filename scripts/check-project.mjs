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
  'assets/css/styles.css','assets/css/floorplan.css','assets/css/workspace.css','assets/css/visual-effects.css','assets/css/premium-overrides.css','assets/css/holo-mosaic.css','assets/css/final-interactions.css','assets/css/layout-polish.css',
  'assets/js/config.js','assets/js/menu.js','assets/js/app.js','assets/js/floorplan-data.js','assets/js/floorplan.js','assets/js/reservation-page.js','assets/js/workspace.js','assets/js/visual-effects.js','assets/js/holo-mosaic.js','assets/js/final-interactions.js',
  'assets/images/logo.svg','assets/images/cafe-interior.webp','assets/images/cafe-atmosphere.webp','assets/images/social-preview.jpg','assets/images/social-preview-v1.7.0.jpg',
  'worker/src/index.js','worker/wrangler.toml',
  'worker/migrations/0001_init.sql','worker/migrations/0002_experience_upgrade.sql','worker/migrations/0003_delivery_contact.sql','worker/migrations/0004_order_idempotency.sql','worker/migrations/0005_reservation_idempotency.sql','worker/migrations/0006_order_service_window.sql',
  'scripts/behavior-tests.mjs','scripts/check-database.py',
  '.github/workflows/quality-checks.yml','.github/workflows/api-monitor.yml','.nojekyll','assets/css/readability.css'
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
for(const page of ['menu.html','reserve.html','track.html']) {
  if(homeHtml.includes(`href="${page}"`) || homeHtml.includes(`href="./${page}"`)) pass(`Customer homepage route: ${page}`);
  else fail(`Customer homepage missing route to ${page}`);
}
const staffDetails = homeHtml.match(/<details[^>]*class=["'][^"']*\bstaff-access\b[^"']*["'][\s\S]*?<\/details>/i)?.[0] || '';
if (!staffDetails) fail('Employee routes must be inside collapsed staff-access details');
for(const page of ['admin.html','cashier.html','bar.html','kitchen.html','waiter.html','host.html']) {
  if(staffDetails.includes(`href="${page}"`)) pass(`Hidden employee route: ${page}`); else fail(`Employee route missing from collapsed staff menu: ${page}`);
}
const homepageWithoutStaff = homeHtml.replace(staffDetails,'');
if(/href=["'](?:admin|cashier|bar|kitchen|waiter|host)\.html["']/.test(homepageWithoutStaff)) fail('An employee page is exposed outside the collapsed staff menu');
else pass('Employee routes are hidden from customer navigation');
if(!/id=["']workspaces["']|class=["'][^"']*workspaces-section/.test(homeHtml)) pass('Prominent staff hub removed from customer homepage');
else fail('Prominent staff hub is still present on customer homepage');

const menu=fs.readFileSync(path.join(root,'assets/js/menu.js'),'utf8');
const images=[...menu.matchAll(/image:'([^']+)'/g)].map(m=>m[1]);
const productIds=[...menu.matchAll(/\{id:'([^']+)'/g)].map(m=>m[1]);
if(productIds.length!==52||new Set(productIds).size!==52) fail(`Expected 52 unique customer products, found ${productIds.length}/${new Set(productIds).size}`); else pass('Customer catalogue: 52 unique products');
for(const image of images){const file=path.join(root,'assets/images',image.startsWith('menu/')?image:`menu/${image}`);if(!fs.existsSync(file))fail(`Missing menu image: ${image}`);}
if(images.length===52)pass(`Menu image references checked (${images.length})`);

const jsFiles=[];
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const target=path.join(dir,entry.name);if(entry.isDirectory())walk(target);else if(/\.(?:js|mjs)$/.test(entry.name))jsFiles.push(target);}}
walk(path.join(root,'assets/js'));walk(path.join(root,'worker/src'));walk(path.join(root,'scripts'));
for(const file of jsFiles){const result=spawnSync(process.execPath,['--check',file],{cwd:root,encoding:'utf8'});if(result.status===0)pass(`Syntax: ${path.relative(root,file)}`);else fail(`Syntax failed: ${path.relative(root,file)}\n${result.stderr||result.stdout}`);}

const config=fs.readFileSync(path.join(root,'assets/js/config.js'),'utf8');
if(config.includes('https://noir-cafe-api.game-developer-mb.workers.dev'))pass('Production Worker URL configured');else fail('Production Worker URL missing');
if(/DEMO_MODE:\s*true/.test(config))pass('Password-free public demo mode enabled');else fail('DEMO_MODE should be enabled for the requested demo');
const appSource=fs.readFileSync(path.join(root,'assets/js/app.js'),'utf8');
if(homeHtml.includes('id="toastRegion"') && /function ensureToastRegion\(\)/.test(appSource) && appSource.includes('const region = ensureToastRegion();')) pass('Checkout notification mount exists and is created defensively when missing'); else fail('Checkout toast mount/fallback is missing');
const reserveJs=fs.readFileSync(path.join(root,'assets/js/reservation-page.js'),'utf8');
if(/if\(!region && document.body\)/.test(reserveJs) && reserveJs.includes('region.appendChild(node)')) pass('Reservation notifications are guarded against a missing toast mount'); else fail('Reservation toast fallback is missing');
const layoutCss=fs.readFileSync(path.join(root,'assets/css/layout-polish.css'),'utf8');
if(appSource.includes('product-detail-panel') && appSource.includes('role=\"region\" aria-label=\"گزینه‌های شخصی‌سازی محصول\"')) pass('Product customizer has a dedicated options scroll region and pinned footer'); else fail('Product customizer scroll/footer structure is missing');
for(const token of ['.product-detail-content {','overflow-y: auto;','grid-template-rows: minmax(0, 1fr) auto;','.product-modal .detail-bottom {','touch-action: manipulation;']) { if(layoutCss.includes(token)) pass(`Product modal accessibility/layout: ${token}`); else fail(`Product modal rule missing: ${token}`); }
for(const token of ['apiRequestRetry','buildLocalTickets',"payload.fulfillment==='dinein'?"]){if(appSource.includes(token))pass(`Checkout resilience: ${token}`);else fail(`Checkout resilience missing: ${token}`);}
const workerSource=fs.readFileSync(path.join(root,'worker/src/index.js'),'utf8');
for(const token of ['formatOrderTelegram','formatReservationTelegram','client_request_id','consumeRateLimit',"parse_mode: 'HTML'",'let tableRecord = null;','const tableMeta = tableRecord',"julianday(created_at) >= julianday('now','-10 minutes')",'مهلت نگهداری این میز پایان یافته']){if(workerSource.includes(token))pass(`Worker capability: ${token}`);else fail(`Worker capability missing: ${token}`);}
if(/const tableMeta\s*=\s*tableRecord/.test(workerSource) && /let tableRecord\s*=\s*null/.test(workerSource)) pass('Takeaway-safe table metadata handling'); else fail('tableRecord is not initialized for takeaway orders');
const wrangler=fs.readFileSync(path.join(root,'worker/wrangler.toml'),'utf8');
if(/DEMO_MODE\s*=\s*"true"/.test(wrangler))pass('Worker demo access enabled');else fail('Worker DEMO_MODE is not enabled');
if(wrangler.includes('REPLACE_WITH_D1_DATABASE_ID'))console.warn('⚠ Keep the real existing Cloudflare D1 database_id when replacing worker/wrangler.toml.');

const perfCss=fs.readFileSync(path.join(root,'assets/css/premium-overrides.css'),'utf8');
if(/body::after\s*\{[^}]*display\s*:\s*none/i.test(perfCss)) pass('Animated multi-layer body background disabled'); else fail('Animated body::after background is not disabled');
if(/\.closing-banner\s*\{[^}]*background-image\s*:\s*none/i.test(perfCss)) pass('Photo background removed from closing banner'); else fail('A secondary photo background remains on the homepage');

const holoCss=fs.readFileSync(path.join(root,'assets/css/holo-mosaic.css'),'utf8');
const holoScript=fs.readFileSync(path.join(root,'assets/js/holo-mosaic.js'),'utf8');
if(homeHtml.includes('class="public-page"') && homeHtml.includes('assets/js/holo-mosaic.js')) pass('HoloMosaic is attached to the customer homepage'); else fail('HoloMosaic customer background is not attached');
for(const page of ['reserve.html','track.html']){
  const html=fs.readFileSync(path.join(root,page),'utf8');
  if(html.includes('public-page') && html.includes('assets/js/holo-mosaic.js')) pass(`HoloMosaic customer background: ${page}`); else fail(`HoloMosaic not attached to ${page}`);
}
for(const page of ['admin.html','cashier.html','bar.html','kitchen.html','waiter.html','host.html']){
  const html=fs.readFileSync(path.join(root,page),'utf8');
  if(html.includes('workspace-page') && html.includes('assets/css/holo-mosaic.css') && html.includes('assets/js/holo-mosaic.js')) pass(`HoloMosaic staff background: ${page}`); else fail(`HoloMosaic staff background missing: ${page}`);
}
if(holoCss.includes('body.workspace-page::before') && holoCss.includes('body.experience-page::before') && holoCss.includes('content: none')) pass('HoloMosaic is the only page/staff background layer'); else fail('A competing photo/animated background remains');
for(const token of ['const MAX_RENDER_DIM = 1100','const targetFps = isStaffPage ? 6 : (isCoarsePointer ? 10 : 16)','const baseDpr = isStaffPage ? (isCoarsePointer ? 0.20 : 0.26)','frameTimer','document.hidden','prefersReducedMotion','webgl2']){
  if(holoScript.includes(token)) pass(`HoloMosaic performance guard: ${token}`); else fail(`HoloMosaic performance guard missing: ${token}`);
}
if(holoScript.includes('isStaffPage ? 0.14') && holoScript.includes('mouseInteraction: !isStaffPage')) pass('Staff HoloMosaic uses the low-motion profile without pointer effects'); else fail('Staff HoloMosaic profile is not constrained');
if(workerSource.includes('TELEGRAM_CHAT_IDS') && workerSource.includes('getTelegramChatIds') && workerSource.includes('Promise.allSettled')) pass('Worker supports independent multi-chat Telegram delivery'); else fail('Worker multi-chat Telegram support missing');
const visuals=fs.readFileSync(path.join(root,'assets/js/visual-effects.js'),'utf8');
if(!/getContext\(['"](?:webgl|webgl2)|requestAnimationFrame\s*\(\s*frame/.test(visuals)) pass('No WebGL/continuous canvas loop in lightweight visual layer'); else fail('Heavy graphics loop found in visual-effects.js');

const homeMeta = homeHtml;
for(const token of ['og:title','og:description','og:image','og:url','og:type','og:image:width','twitter:card','twitter:title','twitter:description','twitter:image','social-preview-v1.7.0.jpg']){
  if(homeMeta.includes(token))pass(`Social preview metadata: ${token}`);else fail(`Social preview metadata missing: ${token}`);
}

const readme=fs.readFileSync(path.join(root,'README.md'),'utf8');
for(const token of ['github.com/mehrdadmb2/noir-cafe-management','noir-cafe-api.game-developer-mb.workers.dev','quality-checks.yml','api-monitor.yml','0003_delivery_contact.sql','0004_order_idempotency.sql','0005_reservation_idempotency.sql','0006_order_service_window.sql','DEMO_MODE','social-preview-v1.7.0.jpg','TELEGRAM_CHAT_IDS','HoloMosaic','holo-mosaic.js','TELEGRAM_CHAT_IDS']){
  if(readme.includes(token))pass(`README integration: ${token}`);else fail(`README missing integration: ${token}`);
}
const polishSource=fs.readFileSync(path.join(root,'assets/js/final-interactions.js'),'utf8');
for(const token of ['Asia/Tehran','fa-IR-u-ca-persian','IntersectionObserver','setSendState','setupCounters','data-noir-clock']){if(polishSource.includes(token))pass(`Final UI interaction: ${token}`);else fail(`Final UI interaction missing: ${token}`);}
if(fs.existsSync(path.join(root,'assets/js/final-interactions.js')) && fs.existsSync(path.join(root,'assets/css/final-interactions.css')))pass('Final interaction layer is linked and present');
for(const page of ['index.html','reserve.html','track.html','admin.html','cashier.html','bar.html','kitchen.html','waiter.html','host.html']){const html=fs.readFileSync(path.join(root,page),'utf8');if(html.includes('data-noir-clock')&&html.includes('assets/js/final-interactions.js'))pass(`Jalali clock and interactions: ${page}`);else fail(`Jalali clock or interactions missing: ${page}`);}
if(homeHtml.includes('social-preview-v1.7.0.jpg')&&homeHtml.includes('og:title')&&homeHtml.includes('og:description'))pass('Final social preview metadata is versioned');else fail('Final social preview metadata is incomplete');
const packageJson=JSON.parse(fs.readFileSync(path.join(root,'worker/package.json'),'utf8'));
if(packageJson.type==='module')pass('Worker package uses ES modules');else fail('worker/package.json must declare type=module');
if(workerSource.includes("const API_VERSION = '1.7.3'"))pass('Worker API release metadata aligned at v1.7.3');else fail('Worker API release metadata is not aligned at v1.7.3');
const rootPackage=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
if(rootPackage.version==='1.7.3' && packageJson.version==='1.7.3')pass('Project and Worker package versions aligned at v1.7.3');else fail('Project and Worker package versions must both be v1.7.3');
const floorplanSource=fs.readFileSync(path.join(root,'assets/js/floorplan.js'),'utf8');
if(/selector\.startsWith\('#'\)/.test(floorplanSource) && /resolveRoot\(target\)/.test(floorplanSource))pass('Floorplan accepts both #id and element targets');else fail('Floorplan selector normalization is missing');
if(workerSource.includes('dispatchTelegram(env, formatOrderTelegram(order), context)') && workerSource.includes('context.waitUntil(task)'))pass('Order notifications run in the background without delaying checkout');else fail('Order notifications are blocking the checkout response');
if(homeHtml.includes('readability.css?v=1.7.0') && homeHtml.includes('layout-polish.css?v=1.7.2') && homeHtml.includes('og:image') && homeHtml.includes('twitter:description'))pass('Readable glass layers, final layout polish and rich social metadata are linked');else fail('Readability/layout/social metadata setup is incomplete');
for(const page of publicPages){const html=fs.readFileSync(path.join(root,page),'utf8');if(html.includes('layout-polish.css?v=1.7.2'))pass(`Responsive layout polish: ${page}`);else fail(`Layout polish stylesheet missing from ${page}`);}
if(workerSource.includes("schema: 'ready'") && workerSource.includes('SELECT service_date, service_time, occupancy_minutes, client_request_id FROM orders LIMIT 0'))pass('Worker health validates the schema needed by checkout');else fail('Worker health does not validate the live order schema');
if(appSource.includes('schemaOutOfDate') && appSource.includes('no such (?:table|column)'))pass('Demo checkout can recover from an outdated D1 schema');else fail('Demo checkout schema fallback is missing');
if(fs.existsSync(path.join(root,'assets/images/social-preview-v1.7.0.jpg')))pass('Versioned share-preview image exists');else fail('Versioned share-preview image is missing');
if(process.exitCode)process.exit(process.exitCode);
console.log('\nNOIR Café v1.7.3 project checks passed.');
