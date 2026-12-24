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
const documentStub = { getElementById: id => id === 'reservationFloorplan' ? rootNode : null, querySelector: () => null };
const rootNode = { innerHTML: '', querySelectorAll: () => [], querySelector: () => null };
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
const tables = await windowStub.NOIRFloorplan.refresh('#reservationFloorplan', { date: '2026-12-31', time: '18:00', party: 2, duration: 90 });
assert.equal(tables.length, 20, 'offline floorplan should return all 20 local tables');
assert.equal((rootNode.innerHTML.match(/class="table-node/g) || []).length, 20, 'offline map should render all tables immediately');
say('Offline floorplan renders all 20 tables when passed a #id selector');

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
const remoteAvailableRows = windowStub.NOIR_TABLES.map(table => ({
  id: table.id, number: table.number, zone: table.zone, zoneLabel: table.zoneLabel,
  seats: table.seats, kind: table.kind, x: table.x, y: table.y,
  features: table.features, price: table.price || 0, status: 'available'
}));
const remoteWindow = vm.createContext({
  window: { NOIR_CONFIG: { API_BASE_URL: 'https://noir-cafe-api.invalid', API_TIMEOUT_MS: 100 }, NOIR_TABLES: windowStub.NOIR_TABLES, NOIR_ZONES: windowStub.NOIR_ZONES },
  document: documentStub,
  localStorage: { getItem: key => store.get(key) ?? null, setItem: (key,value) => store.set(key,value), removeItem: key => store.delete(key) },
  fetch: async () => new Response(JSON.stringify({ success: true, data: remoteAvailableRows }), { status: 200, headers: { 'Content-Type': 'application/json' } }),
  AbortController, URLSearchParams, setTimeout, clearTimeout, console, Date, Intl, JSON, Math, String, Number, Array, Map, Promise
});
vm.runInContext(fs.readFileSync(path.join(root, 'assets/js/floorplan-data.js'), 'utf8'), remoteWindow);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/js/floorplan.js'), 'utf8'), remoteWindow);
const mergedRemoteTables = await remoteWindow.window.NOIRFloorplan.getTables({ date: '2026-12-31', time: '18:30', party: 2, duration: 90 });
assert.equal(mergedRemoteTables.find(table => table.id === 'AQ01').status, 'reserved', 'local reservation must override stale remote available status');
say('Local same-browser reservations remain blocked if an API refresh returns stale available status');
const freeAfterWindow = windowStub.NOIRFloorplan.localTables({ date: '2026-12-31', time: '20:30', party: 2, duration: 60 });
assert.equal(freeAfterWindow.find(table => table.id === 'AQ01').status, 'available', 'a completed earlier reservation must not lock the full date');
say('Local floorplan releases a table when the requested time no longer overlaps a reservation');

const localOrders = [{
  id: 'local-order-window', tableId: 'A01', fulfillment: 'dinein', status: 'preparing',
  serviceDate: '2026-12-31', serviceTime: '18:00', occupancyMinutes: 90,
  createdAt: '2026-12-24T11:00:00.000Z'
}];
store.set('noir-cafe-orders-v1', JSON.stringify(localOrders));
const tableDuringOrder = windowStub.NOIRFloorplan.localTables({ date: '2026-12-31', time: '18:45', party: 2, duration: 60 });
const tableAfterOrder = windowStub.NOIRFloorplan.localTables({ date: '2026-12-31', time: '20:00', party: 2, duration: 60 });
assert.equal(tableDuringOrder.find(table => table.id === 'A01').status, 'occupied');
assert.equal(tableAfterOrder.find(table => table.id === 'A01').status, 'available');
store.delete('noir-cafe-orders-v1');
say('Local active-order occupancy is limited to its actual service window');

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

const parsedChatIds = __test.getTelegramChatIds({
  TELEGRAM_CHAT_IDS: '123456789, -1001234567890; @noirCafeAlerts\n123456789',
  TELEGRAM_CHAT_ID: '987654321'
});
assert.deepEqual(parsedChatIds, ['123456789', '-1001234567890', '@noirCafeAlerts']);
assert.deepEqual(__test.getTelegramChatIds({ TELEGRAM_CHAT_ID: '987654321' }), ['987654321']);
assert.equal(__test.getTelegramChatIds({ TELEGRAM_CHAT_IDS: '123,123;456 456' }).length, 2);
assert.equal(__test.getTelegramChatIds({ TELEGRAM_CHAT_IDS: 'bad-id,!,@x' }).length, 0);
assert.equal(__test.getTelegramChatIds({ TELEGRAM_CHAT_IDS: Array.from({ length: 30 }, (_, i) => String(100000 + i)).join(',') }).length, 25);
say('Telegram recipient parser supports IDs, groups, channels, legacy ID, separators and de-duplication');

const originalFetch = globalThis.fetch;
const telegramDeliveries = [];
globalThis.fetch = async (url, options) => {
  const payload = JSON.parse(options.body);
  telegramDeliveries.push(payload);
  if (payload.chat_id === '-1001234567890') {
    return new Response(JSON.stringify({ ok: false, description: 'bot was removed from the chat' }), { status: 403 });
  }
  return new Response(JSON.stringify({ ok: true, result: { message_id: telegramDeliveries.length } }), { status: 200 });
};
try {
  const delivery = await __test.notifyTelegram({
    TELEGRAM_BOT_TOKEN: 'test-token',
    TELEGRAM_CHAT_IDS: '123456789,-1001234567890,987654321'
  }, '<b>NOIR test notification</b>');
  assert.equal(telegramDeliveries.length, 3);
  assert.deepEqual(telegramDeliveries.map(item => item.chat_id), ['123456789', '-1001234567890', '987654321']);
  assert.equal(telegramDeliveries[0].parse_mode, 'HTML');
  assert.equal(delivery.sent, 2);
  assert.equal(delivery.failed, 1);
  assert.equal(delivery.recipients, 3);
} finally {
  globalThis.fetch = originalFetch;
}
say('Telegram broadcasts independently to all recipients; a failed chat does not block successful chats');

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
const healthyPayload = await healthResponse.json();
assert.equal(healthyPayload.data.schema, 'ready');
say('Worker health route verifies the mock D1 binding and required schema columns');
const outdatedSchemaEnv = {
  ...env,
  DB: {
    prepare(sql) {
      return {
        bind() { return this; },
        async first() { return { ok: 1 }; },
        async all() {
          if (String(sql).includes('service_date')) throw new Error('D1_ERROR: no such column: service_date');
          return { results: [] };
        },
        async run() { return { success: true }; }
      };
    }
  }
};
const degradedHealth = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/health', {
  headers: { Origin: 'https://mehrdadmb2.github.io' }
}), outdatedSchemaEnv);
assert.equal(degradedHealth.status, 503);
assert.equal((await degradedHealth.json()).data.schema, 'not_ready');
say('Worker health clearly reports an unapplied D1 migration as degraded');

const floorTable = { id:'A01', number:'A01', zone:'indoor', zone_label:'سالن اصلی', seats:2, active:1, kind:'standard', x:14, y:19, reservation_fee:0, features_json:'[]' };
let floorOrderState = 'stale-pending';
let floorReservationState = 'active';
const floorplanDb = {
  prepare(sql) {
    return {
      bind(...args) { this.args=args; return this; },
      async first() { return null; },
      async all() {
        if (sql.includes('FROM cafe_tables')) return { results:[floorTable] };
        if (sql.includes('FROM reservations')) return { results: floorReservationState === 'active' ? [{ table_id:'A01', start_time:'18:00', duration_minutes:90, status:'confirmed' }] : [] };
        if (sql.includes('FROM orders')) {
          assert.match(sql, /julianday\(created_at\) >= julianday\('now','-10 minutes'\)/, 'only recent unpaid checkout holds should temporarily occupy a table');
          return { results: floorOrderState === 'recent-pending' ? [{ table_id:'A01', service_time:'18:00', occupancy_minutes:90, status:'received' }] : [] };
        }
        return { results:[] };
      },
      async run() { return { success:true }; }
    };
  },
  async batch() { return { success:true }; }
};
const floorReservedResponse = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/floorplan?date=2026-12-31&time=18:30&party=2&duration=60', { headers:{Origin:'https://mehrdadmb2.github.io'} }), { ...env, DB:floorplanDb });
const floorReserved = await floorReservedResponse.json();
assert.equal(floorReserved.data[0].status, 'reserved');
const floorFreeResponse = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/floorplan?date=2026-12-31&time=20:00&party=2&duration=60', { headers:{Origin:'https://mehrdadmb2.github.io'} }), { ...env, DB:floorplanDb });
const floorFree = await floorFreeResponse.json();
assert.equal(floorFree.data[0].status, 'available');
floorReservationState = 'none';
const staleHoldResponse = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/floorplan?date=2026-12-31&time=18:30&party=2&duration=60', { headers:{Origin:'https://mehrdadmb2.github.io'} }), { ...env, DB:floorplanDb });
assert.equal((await staleHoldResponse.json()).data[0].status, 'available', 'an expired unpaid checkout must not hold a table');
floorOrderState = 'recent-pending';
const freshHoldResponse = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/floorplan?date=2026-12-31&time=18:30&party=2&duration=60', { headers:{Origin:'https://mehrdadmb2.github.io'} }), { ...env, DB:floorplanDb });
assert.equal((await freshHoldResponse.json()).data[0].status, 'occupied', 'a recent in-progress checkout gets a short temporary hold');
say('D1 floorplan only blocks overlapping orders; stale unpaid checkout holds expire after 10 minutes');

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

const menuProduct = { id: 'espresso', name: 'اسپرسو', price: 45000, station: 'bar', available: 1, prep_minutes: 4 };
const cafeTable = { id: 'A01', number: 'A01', seats: 2, active: 1, reservation_fee: 0, zone_label: 'سالن اصلی', zone: 'indoor', features_json: '["فضای آرام"]' };
function orderCreationDb({ dineIn = false } = {}) {
  let inserts = 0;
  return {
    get inserts() { return inserts; },
    prepare(sql) {
      return {
        bind(...args) { this.args = args; return this; },
        async first() {
          if (sql.includes('client_request_id')) return null;
          if (sql.includes('FROM cafe_tables')) return dineIn ? cafeTable : null;
          return null;
        },
        async all() {
          if (sql.includes('FROM menu_items')) return { results: [menuProduct] };
          return { results: [] };
        },
        async run() { inserts++; return { success: true, meta: { changes: 1 } }; }
      };
    },
    async batch(statements) { inserts += statements.length; return { success: true }; }
  };
}
const takeawayDb = orderCreationDb();
const takeawayResponse = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/orders', {
  method: 'POST', headers: { Origin: 'https://mehrdadmb2.github.io', 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.101' },
  body: JSON.stringify({ clientRequestId:'takeaway-create-001', customerName:'Takeaway Guest', phone:'09120000000', fulfillment:'takeaway', deliveryAddress:'تحویل از پیشخوان', paymentMethod:'online_demo', items:[{productId:'espresso',quantity:1,size:'regular',milk:'regular',temperature:'hot',extras:[]}] })
}), { ...env, DB: takeawayDb });
assert.equal(takeawayResponse.status, 201, 'takeaway order must be created without a table record');
const takeawayBody = await takeawayResponse.json();
assert.equal(takeawayBody.success, true);
assert.equal(takeawayBody.data.fulfillment, 'takeaway');
assert.equal(takeawayBody.data.tableNo, '');
assert.equal(takeawayBody.data.tableFee, 0);
assert.match(takeawayBody.data.serviceDate, /^\d{4}-\d{2}-\d{2}$/);
assert.match(takeawayBody.data.serviceTime, /^\d{2}:\d{2}$/);
say('Full takeaway order creation persists date/time without a table record');

const dineInDb = orderCreationDb({ dineIn: true });
const dineInResponse = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/orders', {
  method: 'POST', headers: { Origin: 'https://mehrdadmb2.github.io', 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.102' },
  body: JSON.stringify({ clientRequestId:'dinein-create-001', customerName:'Dine In Guest', phone:'09120000001', fulfillment:'dinein', tableId:'A01', tableNo:'A01', seatNo:'1,2', partySize:2, serviceDate:'2026-12-31', serviceTime:'19:00', occupancyMinutes:90, paymentMethod:'online_demo', items:[{productId:'espresso',quantity:1,size:'regular',milk:'regular',temperature:'hot',extras:[]}] })
}), { ...env, DB: dineInDb });
assert.equal(dineInResponse.status, 201, 'dine-in order should pass table validation');
const dineInBody = await dineInResponse.json();
assert.equal(dineInBody.success, true);
assert.equal(dineInBody.data.tableNo, 'A01');
assert.equal(dineInBody.data.zoneLabel, 'سالن اصلی');
say('Full dine-in order creation validates and maps the selected table');

// A slow Telegram transport must be scheduled in waitUntil, not awaited by checkout.
const scheduledNotifications = [];
const originalGlobalFetch = globalThis.fetch;
globalThis.fetch = async () => new Response(JSON.stringify({ ok: true, result: { message_id: 1 } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
try {
  const notificationDb = orderCreationDb();
  const notificationResponse = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/orders', {
    method: 'POST', headers: { Origin: 'https://mehrdadmb2.github.io', 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.103' },
    body: JSON.stringify({ clientRequestId:'notify-bg-001', customerName:'Notify Guest', phone:'09120000002', fulfillment:'takeaway', paymentMethod:'online_demo', items:[{productId:'espresso',quantity:1,size:'regular',milk:'regular',temperature:'hot',extras:[]}] })
  }), { ...env, DB: notificationDb, TELEGRAM_BOT_TOKEN:'test-token', TELEGRAM_CHAT_IDS:'10001,10002' }, {
    waitUntil(task) { scheduledNotifications.push(task); }
  });
  assert.equal(notificationResponse.status, 201);
  assert.equal(scheduledNotifications.length, 1, 'Telegram delivery must be queued in the execution context');
  await Promise.all(scheduledNotifications);
  say('Checkout returns after D1 commit while multi-chat Telegram notifications run in waitUntil');
} finally {
  globalThis.fetch = originalGlobalFetch;
}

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

const pendingDineInOrder = { ...existingOrder, id:'order-late-pay', number:'NC-LATE-001', fulfillment:'dinein', delivery_address:'', table_id:'A01', table_no:'A01', seat_no:'1,2', service_date:'2026-12-31', service_time:'18:00', occupancy_minutes:90, payment_status:'pending', payment_method:'online_demo' };
let latePaymentBatchCount = 0;
const latePaymentDb = {
  prepare(sql) {
    return { bind() { return this; }, async first() { return pendingDineInOrder; }, async all() {
      if (sql.includes('FROM reservations')) return { results:[{ start_time:'18:00', duration_minutes:90 }] };
      return { results:[] };
    }, async run() { return { success:true }; } };
  },
  async batch() { latePaymentBatchCount++; return { success:true }; }
};
const originalConsoleError = console.error;
let latePaymentResponse;
try {
  // The 409 is the expected safe outcome for an expired checkout hold.
  console.error = () => {};
  latePaymentResponse = await worker.fetch(new Request('https://noir-cafe-api.invalid/api/payments/demo', {
    method:'POST', headers:{Origin:'https://mehrdadmb2.github.io','Content-Type':'application/json'},
    body:JSON.stringify({orderId:'order-late-pay',outcome:'success'})
  }), { ...env, DB:latePaymentDb });
} finally {
  console.error = originalConsoleError;
}
assert.equal(latePaymentResponse.status,409,'late payment must not claim a table already reserved after its temporary hold expired');
assert.equal(latePaymentBatchCount,0,'conflicting late payment must not be marked paid');
say('Late demo payment revalidates the dine-in table before charging');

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
