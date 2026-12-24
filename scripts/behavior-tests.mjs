import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import worker, { __test } from '../worker/src/index.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const say = (name) => console.log(`✔ ${name}`);

// Floorplan browser-module test with a deliberately offline Worker.
const store = new Map();
const windowStub = {
  NOIR_CONFIG: { API_BASE_URL: 'https://noir-cafe-api.invalid', API_TIMEOUT_MS: 40 },
  matchMedia: () => ({ matches: false })
};
const documentStub = { getElementById: () => null };
const context = vm.createContext({
  window: windowStub,
  document: documentStub,
  localStorage: {
    getItem: key => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: key => store.delete(key)
  },
  fetch: async () => { throw new TypeError('offline test'); },
  AbortController,
  URLSearchParams,
  setTimeout,
  clearTimeout,
  console,
  Date,
  Intl,
  JSON,
  Math,
  String,
  Number,
  Array,
  Map,
  Promise
});
vm.runInContext(fs.readFileSync(path.join(root, 'assets/js/floorplan-data.js'), 'utf8'), context, { filename: 'floorplan-data.js' });
vm.runInContext(fs.readFileSync(path.join(root, 'assets/js/floorplan.js'), 'utf8'), context, { filename: 'floorplan.js' });
const rootNode = { innerHTML: '', querySelectorAll: () => [], querySelector: () => null };
const tables = await windowStub.NOIRFloorplan.refresh(rootNode, { date: '2026-12-31', time: '18:00', party: 2, duration: 90 });
assert.equal(tables.length, 20, 'offline floorplan should return all 20 local tables');
assert.equal((rootNode.innerHTML.match(/class="table-node/g) || []).length, 20, 'offline map should render all tables immediately');
say('Offline floorplan renders all 20 tables without waiting for API');

const selected = tables.find(table => table.id === 'AQ01');
windowStub.NOIRFloorplan.setSelection(selected.id, 1);
assert.equal(windowStub.NOIRFloorplan.getSelection().table.id, 'AQ01');
say('Aquarium table selection is available');

const reservation = await windowStub.NOIRFloorplan.createReservation({
  customerName: 'Demo Guest', phone: '09120000000', partySize: 2,
  date: '2026-12-31', time: '18:00', duration: 90,
  tableId: 'AQ01', seats: [1, 2], notes: 'Window-side request'
});
assert.equal(reservation.tableNo, 'AQ01');
assert.equal(reservation.seatNo, '1,2');
assert.equal(JSON.parse(store.get('noir-reservations-v2')).length, 1);
say('Offline reservation persists with assigned seat numbers');

await assert.rejects(() => windowStub.NOIRFloorplan.createReservation({
  customerName: 'Another Guest', phone: '09120000001', partySize: 2,
  date: '2026-12-31', time: '18:30', duration: 90,
  tableId: 'AQ01', seats: [1, 2]
}), /رزرو یا اشغال/);
say('Overlapping local reservation is rejected');

// Telegram formatter tests: escaping, copyable codes, quote and monospace totals.
assert.equal(__test.digitsOnly('۰۹۱۲۳۴۵۶۷۸۹'), '09123456789');
say('Persian numerals normalize to ASCII phone digits');
const orderHtml = __test.formatOrderTelegram({
  number: 'NC-0001', customerName: 'Guest <One>', phone: '09120000000', fulfillment: 'takeaway',
  deliveryAddress: '12 Main & Second <door>', subtotal: 100000, serviceFee: 5000, tableFee: 0, total: 105000,
  paymentMethod: 'online_demo', paymentStatus: 'pending', prepMinutes: 8, createdAt: '2026-12-24T10:00:00Z',
  notes: 'No <plastic> straw', tickets: [{station:'bar'}],
  items: [{productName:'Iced Latte',quantity:1,lineTotal:100000,size:'large',temperature:'iced',milk:'oat',extras:['extra-shot'],note:'Less ice & no lid'}]
});
assert.match(orderHtml, /<code>NC-0001<\/code>/);
assert.match(orderHtml, /<blockquote>12 Main &amp; Second &lt;door&gt;<\/blockquote>/);
assert.match(orderHtml, /&lt;One&gt;/);
assert.match(orderHtml, /<pre>/);
assert.match(orderHtml, /<blockquote>Less ice &amp; no lid<\/blockquote>/);
say('Telegram order formatter escapes text and uses code, blockquote and pre styles');

const reservationHtml = __test.formatReservationTelegram({
  number:'NR-0001',customerName:'Demo',phone:'09120000000',date:'2026-12-31',time:'18:00',partySize:2,
  duration:90,tableNo:'AQ01',seatNo:'1,2',reservationFee:35000,notes:'Please prepare a quiet table',status:'confirmed'
},{number:'AQ01',zone_label:'کنار آکواریوم',features:['آکواریوم','فضای آرام']});
assert.match(reservationHtml, /<code>NR-0001<\/code>/);
assert.match(reservationHtml, /<code>1,2<\/code>/);
assert.match(reservationHtml, /<blockquote>Please prepare a quiet table<\/blockquote>/);
say('Telegram reservation formatter includes guests, zone, table, seats and notes');

// Worker route tests with a minimal D1 binding.
const fakeDb = {
  prepare(sql) {
    return {
      bind() { return this; },
      async first() { return { ok: 1, count: 0, total: 0, revenue: 0, average_ticket: 0 }; },
      async all() { return { results: [] }; },
      async run() { return { success: true }; }
    };
  },
  async batch() { return { success: true }; }
};
const env = {
  DB: fakeDb,
  DEMO_MODE: 'true',
  ALLOWED_ORIGIN: 'https://mehrdadmb2.github.io,http://localhost:8000'
};
const adminResponse = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/admin/orders', {
  headers: { Origin: 'https://mehrdadmb2.github.io' }
}), env);
assert.equal(adminResponse.status, 200, 'demo admin endpoint should not require a password');
const adminBody = await adminResponse.json();
assert.equal(adminBody.success, true);
assert.deepEqual(adminBody.data, []);
say('Worker admin API is open without a password in DEMO_MODE');

const lockedResponse = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/admin/orders', {
  headers: { Origin: 'https://mehrdadmb2.github.io' }
}), { ...env, DEMO_MODE: 'false', ADMIN_KEY: 'secret' });
assert.equal(lockedResponse.status, 401);
say('Worker admin API remains protected when DEMO_MODE is disabled');

const healthResponse = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/health', {
  headers: { Origin: 'https://mehrdadmb2.github.io' }
}), env);
assert.equal(healthResponse.status, 200);
say('Worker health route verifies the mock D1 binding');

const existingOrder = {
  id: 'order-existing', number: 'NC-RETRY-001', client_request_id: 'checkout-stable-001',
  customer_name: 'Retry Guest', phone: '09120000000', fulfillment: 'takeaway', delivery_address: 'Test address',
  table_id: null, table_no: '', seat_no: '', party_size: 2, table_fee: 0, notes: '', subtotal: 100000,
  service_fee: 5000, total: 105000, payment_method: 'online_demo', payment_status: 'pending', status: 'received',
  prep_minutes: 8, estimated_ready_at: '2026-12-24T12:00:00Z', created_at: '2026-12-24T11:00:00Z', updated_at: '2026-12-24T11:00:00Z'
};
let batchCount = 0;
const idempotentDb = {
  prepare(sql) {
    return {
      bind(...args) { this.args = args; return this; },
      async first() {
        if (sql.includes('client_request_id')) return this.args?.[0] === 'checkout-stable-001' ? existingOrder : null;
        if (sql.includes('FROM orders WHERE id')) return existingOrder;
        return { ok: 1 };
      },
      async all() { return { results: [] }; },
      async run() { return { success: true }; }
    };
  },
  async batch() { batchCount++; return { success: true }; }
};
const retryResponse = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/orders', {
  method: 'POST', headers: { Origin: 'https://mehrdadmb2.github.io', 'Content-Type': 'application/json' },
  body: JSON.stringify({ clientRequestId: 'checkout-stable-001' })
}), { ...env, DB: idempotentDb });
assert.equal(retryResponse.status, 200);
const retryBody = await retryResponse.json();
assert.equal(retryBody.data.id, 'order-existing');
assert.equal(batchCount, 0, 'a repeated order request must not insert a second order');
say('Order creation retry returns the existing D1 order without a second insert');

const existingReservation = {
  id:'reservation-existing', number:'NR-RETRY-001', client_request_id:'reservation-stable-001',
  customer_name:'Retry Guest', phone:'09120000000', party_size:2, reservation_date:'2026-12-31',
  start_time:'18:00', duration_minutes:90, table_id:'AQ01', table_no:'AQ01', seat_numbers:'1,2',
  reservation_fee:35000, notes:'Quiet table', status:'confirmed', created_at:'2026-12-24T11:00:00Z'
};
let reservationBatchCount=0;
const reservationDb={
  prepare(sql){return {bind(...args){this.args=args;return this;},async first(){return sql.includes('client_request_id')?existingReservation:null;},async all(){return {results:[]};},async run(){return {success:true};}};},
  async batch(){reservationBatchCount++;return {success:true};}
};
const reservationRetryResponse=await worker.fetch(new Request('https://noir-cafe-api.invalid/api/reservations',{
  method:'POST',headers:{Origin:'https://mehrdadmb2.github.io','Content-Type':'application/json'},
  body:JSON.stringify({clientRequestId:'reservation-stable-001'})
}),{...env,DB:reservationDb});
assert.equal(reservationRetryResponse.status,200);
const reservationRetryBody=await reservationRetryResponse.json();
assert.equal(reservationRetryBody.data.id,'reservation-existing');
assert.equal(reservationBatchCount,0);
say('Reservation creation retry returns the existing booking without a duplicate insert');

const paidOrder = { ...existingOrder, payment_status: 'paid', payment_reference: 'DEMO-PAID-01' };
const paymentDb = {
  prepare(sql) {
    return {
      bind() { return this; },
      async first() { return paidOrder; },
      async all() { return { results: [] }; },
      async run() { return { success: true }; }
    };
  },
  async batch() { batchCount++; return { success: true }; }
};
const paymentRetryResponse = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/payments/demo', {
  method: 'POST', headers: { Origin: 'https://mehrdadmb2.github.io', 'Content-Type': 'application/json' },
  body: JSON.stringify({ orderId: 'order-existing', outcome: 'success' })
}), { ...env, DB: paymentDb });
assert.equal(paymentRetryResponse.status, 200);
const paymentRetryBody = await paymentRetryResponse.json();
assert.equal(paymentRetryBody.data.paymentStatus, 'paid');
assert.equal(paymentRetryBody.data.alreadyProcessed, true);
say('Repeated successful demo payment is idempotent');

let lastOrderResponse;
for(let index=0;index<11;index++){
  lastOrderResponse=await worker.fetch(new Request('https://noir-cafe-api.invalid/api/orders',{
    method:'POST',headers:{Origin:'https://mehrdadmb2.github.io','Content-Type':'application/json','CF-Connecting-IP':'203.0.113.44'},
    body:JSON.stringify({})
  }),env);
}
assert.equal(lastOrderResponse.status,429,'the per-IP demo order throttle should reject the 11th attempt');
say('Worker applies a per-IP order rate limit');

const deniedOrigin = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/health', {
  headers: { Origin: 'https://not-allowed.example' }
}), env);
assert.equal(deniedOrigin.headers.get('Access-Control-Allow-Origin'), null);
say('CORS does not grant an unapproved Origin');

console.log('\nNOIR Café behavior tests passed.');
