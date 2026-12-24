const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers }
});

const API_VERSION = '1.1.0';
const API_PUBLIC_URL = 'https://noir-cafe-api.game-developer-mb.workers.dev';
const REPOSITORY_URL = 'https://github.com/mehrdadmb2/noir-cafe-management';
const now = () => new Date().toISOString();
const id = () => crypto.randomUUID();
const datePart = () => new Date().toISOString().slice(2, 10).replaceAll('-', '');
const digitsOnly = value => String(value ?? '').replace(/[^0-9]/g, '');
const asText = (value, max = 300) => String(value ?? '').trim().slice(0, max);
const asInt = value => Number.parseInt(value, 10);
const extraPrices = { 'extra-shot': 25000, vanilla: 18000, whipped: 15000 };
const ICED_IDS = new Set(['americano', 'latte', 'mocha', 'iced-latte', 'cold-brew', 'iced-matcha', 'hibiscus']);
const MILK_IDS = new Set(['cappuccino', 'latte', 'mocha', 'iced-latte', 'iced-matcha']);
const COLD_ONLY_IDS = new Set(['iced-latte', 'cold-brew', 'iced-matcha', 'hibiscus']);
const statusValues = new Set(['received', 'preparing', 'ready', 'served', 'cancelled']);
const ticketStatusValues = new Set(['queued', 'in_progress', 'done']);

function cors(request, env) {
  const origin = request.headers.get('Origin') || '';
  const configured = String(env.ALLOWED_ORIGIN || '*')
    .split(',').map(value => value.trim()).filter(Boolean);
  const wildcard = configured.includes('*');
  const allowed = wildcard || (origin && configured.includes(origin));
  const headers = {
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Key',
    'Access-Control-Max-Age': '86400',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Vary': 'Origin'
  };
  // Do not emit Access-Control-Allow-Origin at all for untrusted origins.
  if (wildcard) headers['Access-Control-Allow-Origin'] = '*';
  else if (allowed) headers['Access-Control-Allow-Origin'] = origin;
  return headers;
}

function reply(request, env, data, status = 200) {
  return json(data, status, cors(request, env));
}

function fail(request, env, message, status = 400) {
  return reply(request, env, { success: false, error: message }, status);
}

async function readBody(request) {
  try { return await request.json(); }
  catch { throw new Error('بدنه درخواست JSON معتبر نیست.'); }
}

function requireDatabase(env) {
  if (!env.DB) throw new Error('D1 database binding is missing. Configure DB in wrangler.toml.');
}

function requireAdmin(request, env) {
  const provided = request.headers.get('X-Admin-Key') || '';
  const expected = env.ADMIN_KEY || '';
  if (!expected) return false;
  return provided.length === expected.length && provided === expected;
}

async function notifyTelegram(env, text) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  try {
    const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true })
    });
    if (!response.ok) console.warn('Telegram notification failed:', response.status);
  } catch (error) { console.warn('Telegram notification skipped:', error?.message || error); }
}

function mapMenuRow(row) {
  return {
    id: row.id, name: row.name, name_en: row.name_en, nameEn: row.name_en,
    category: row.category, category_label: row.category_label, categoryLabel: row.category_label,
    description: row.description, price: row.price, image: String(row.image || '').replace(/^menu\//, ''),
    badge: row.badge || '', station: row.station, sizes: row.station === 'bar',
    iced: ICED_IDS.has(row.id), milkable: MILK_IDS.has(row.id)
  };
}

function mapItem(row) {
  let extras = [];
  try { extras = JSON.parse(row.extras_json || '[]'); } catch { /* ignore malformed legacy row */ }
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    quantity: row.quantity,
    size: row.size,
    milk: row.milk,
    temperature: row.temperature,
    extras,
    note: row.item_note || '',
    unitPrice: row.unit_price,
    lineTotal: row.line_total,
    station: row.station
  };
}

function mapTicket(row) {
  let payload = [];
  try { payload = JSON.parse(row.payload_json || '[]'); } catch { /* ignore malformed legacy row */ }
  return { id: row.id, station: row.station, status: row.status, items: payload, createdAt: row.created_at, updatedAt: row.updated_at };
}

function mapOrder(row, items = [], tickets = []) {
  return {
    id: row.id,
    number: row.number,
    customerName: row.customer_name,
    phone: row.phone,
    fulfillment: row.fulfillment,
    tableNo: row.table_no || '',
    seatNo: row.seat_no || '',
    notes: row.notes || '',
    subtotal: row.subtotal,
    serviceFee: row.service_fee,
    total: row.total,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    paymentReference: row.payment_reference || null,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    items,
    tickets
  };
}

async function loadOrder(env, row) {
  const [itemsResult, ticketsResult] = await Promise.all([
    env.DB.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY rowid').bind(row.id).all(),
    env.DB.prepare('SELECT * FROM tickets WHERE order_id = ? ORDER BY CASE station WHEN "customer" THEN 1 WHEN "cashier" THEN 2 WHEN "bar" THEN 3 ELSE 4 END').bind(row.id).all()
  ]);
  return mapOrder(row, (itemsResult.results || []).map(mapItem), (ticketsResult.results || []).map(mapTicket));
}

async function createOrder(request, env) {
  requireDatabase(env);
  const body = await readBody(request);
  const customerName = asText(body.customerName, 80);
  const phone = digitsOnly(body.phone);
  const fulfillment = body.fulfillment === 'takeaway' ? 'takeaway' : 'dinein';
  const tableNo = fulfillment === 'dinein' ? asText(body.tableNo, 12) : '';
  const seatNo = fulfillment === 'dinein' ? asText(body.seatNo, 12) : '';
  const notes = asText(body.notes, 300);
  const paymentMethod = body.paymentMethod === 'counter' ? 'counter' : 'online_demo';
  const requestedItems = Array.isArray(body.items) ? body.items : [];

  if (customerName.length < 2) throw new Error('نام مشتری معتبر نیست.');
  if (phone.length < 10 || phone.length > 15) throw new Error('شماره تماس معتبر نیست.');
  if (fulfillment === 'dinein' && (!tableNo || !seatNo)) throw new Error('برای سرو داخل کافه، میز و صندلی الزامی است.');
  if (!requestedItems.length || requestedItems.length > 30) throw new Error('سبد سفارش خالی یا بیش از حد بزرگ است.');

  const productIds = [...new Set(requestedItems.map(item => asText(item.productId, 80)).filter(Boolean))];
  const placeholders = productIds.map(() => '?').join(',');
  if (!productIds.length) throw new Error('محصول معتبری در سفارش وجود ندارد.');
  const productsResult = await env.DB.prepare(`SELECT id, name, price, station, available FROM menu_items WHERE id IN (${placeholders})`).bind(...productIds).all();
  const products = new Map((productsResult.results || []).map(row => [row.id, row]));
  if (products.size !== productIds.length) throw new Error('یک یا چند محصول در منو موجود نیست. صفحه را تازه‌سازی کنید.');

  const normalizedItems = [];
  let subtotal = 0;
  for (const requested of requestedItems) {
    const productId = asText(requested.productId, 80);
    const product = products.get(productId);
    const quantity = asInt(requested.quantity);
    if (!product || !product.available) throw new Error('یکی از محصولات در حال حاضر موجود نیست.');
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) throw new Error('تعداد هر محصول باید بین ۱ تا ۲۰ باشد.');
    const size = requested.size === 'large' ? 'large' : 'regular';
    const milk = ['regular', 'oat', 'almond'].includes(requested.milk) ? requested.milk : 'regular';
    const temperature = requested.temperature === 'iced' ? 'iced' : 'hot';
    const rawExtras = Array.isArray(requested.extras) ? [...new Set(requested.extras.map(x => asText(x, 30)))] : [];
    if (size === 'large' && product.station !== 'bar') throw new Error('سایز بزرگ فقط برای نوشیدنی‌ها فعال است.');
    if (milk !== 'regular' && !MILK_IDS.has(productId)) throw new Error('نوع شیر انتخاب‌شده برای این محصول قابل استفاده نیست.');
    if (temperature === 'iced' && !ICED_IDS.has(productId)) throw new Error('دمای سرد برای این محصول فعال نیست.');
    if (COLD_ONLY_IDS.has(productId) && temperature !== 'iced') throw new Error('این محصول فقط به‌صورت سرد سرو می‌شود.');
    if (rawExtras.some(extra => !Object.hasOwn(extraPrices, extra)) || (rawExtras.length && product.station !== 'bar')) throw new Error('افزودنی انتخاب‌شده معتبر نیست.');
    const extras = rawExtras;
    let unitPrice = product.price;
    if (size === 'large') unitPrice += 25000;
    if (milk === 'oat') unitPrice += 15000;
    if (milk === 'almond') unitPrice += 18000;
    for (const extra of extras) unitPrice += extraPrices[extra];
    const lineTotal = unitPrice * quantity;
    subtotal += lineTotal;
    normalizedItems.push({
      id: id(), productId, productName: product.name, quantity, size, milk, temperature,
      extras, note: asText(requested.note, 160), unitPrice, lineTotal, station: product.station
    });
  }

  const serviceFee = Math.round(subtotal * 0.05);
  const total = subtotal + serviceFee;
  const orderId = id();
  const number = `NC-${datePart()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const timestamp = now();
  const ticketDefinitions = [
    { station: 'customer', items: normalizedItems },
    { station: 'cashier', items: normalizedItems },
    { station: 'bar', items: normalizedItems.filter(item => item.station === 'bar') },
    { station: 'kitchen', items: normalizedItems.filter(item => item.station === 'kitchen') }
  ].filter(ticket => ticket.items.length);

  const statements = [env.DB.prepare(`INSERT INTO orders
    (id,number,customer_name,phone,fulfillment,table_no,seat_no,notes,subtotal,service_fee,total,payment_method,payment_status,status,created_at,updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
      orderId, number, customerName, phone, fulfillment, tableNo, seatNo, notes,
      subtotal, serviceFee, total, paymentMethod, 'pending', 'received', timestamp, timestamp
    )];

  for (const item of normalizedItems) {
    statements.push(env.DB.prepare(`INSERT INTO order_items
      (id,order_id,product_id,product_name,quantity,size,milk,temperature,extras_json,item_note,unit_price,line_total,station)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
        item.id, orderId, item.productId, item.productName, item.quantity, item.size, item.milk,
        item.temperature, JSON.stringify(item.extras), item.note, item.unitPrice, item.lineTotal, item.station
      ));
  }

  const tickets = ticketDefinitions.map(ticket => ({ id: id(), station: ticket.station, status: 'queued', items: ticket.items, createdAt: timestamp, updatedAt: timestamp }));
  for (const ticket of tickets) {
    statements.push(env.DB.prepare(`INSERT INTO tickets (id,order_id,station,status,payload_json,created_at,updated_at) VALUES (?,?,?,?,?,?,?)`)
      .bind(ticket.id, orderId, ticket.station, ticket.status, JSON.stringify(ticket.items), timestamp, timestamp));
  }
  statements.push(env.DB.prepare(`INSERT INTO order_events (id,order_id,actor,event_type,message,created_at) VALUES (?,?,?,?,?,?)`)
    .bind(id(), orderId, 'system', 'order_created', 'سفارش ثبت شد و رسیدهای بخش‌های مربوط تولید شدند.', timestamp));
  await env.DB.batch(statements);

  const order = {
    id: orderId, number, customerName, phone, fulfillment, tableNo, seatNo, notes,
    subtotal, serviceFee, total, paymentMethod, paymentStatus: 'pending', paymentReference: null,
    status: 'received', createdAt: timestamp, updatedAt: timestamp, items: normalizedItems, tickets
  };
  await notifyTelegram(env, `☕ سفارش جدید NOIR Café\n${number}\nمشتری: ${customerName}\nآیتم: ${normalizedItems.reduce((sum,item)=>sum+item.quantity,0)}\nمبلغ: ${total.toLocaleString('en-US')} تومان\n${fulfillment === 'dinein' ? `میز ${tableNo} / صندلی ${seatNo}` : 'بیرون‌بر'}`);
  return order;
}

async function demoPayment(request, env) {
  requireDatabase(env);
  const body = await readBody(request);
  const orderId = asText(body.orderId, 80);
  const outcome = body.outcome === 'failed' ? 'failed' : 'success';
  if (!orderId) throw new Error('شناسه سفارش ارسال نشده است.');
  const order = await env.DB.prepare('SELECT * FROM orders WHERE id = ?').bind(orderId).first();
  if (!order) throw new Error('سفارش پیدا نشد.');
  if (order.payment_status === 'paid') return { paymentStatus: 'paid', reference: order.payment_reference, alreadyPaid: true };
  if (order.payment_method !== 'online_demo') throw new Error('این سفارش با روش پرداخت در صندوق ثبت شده است.');

  const timestamp = now();
  const reference = outcome === 'success' ? `NOIR-DEMO-${Date.now().toString().slice(-9)}` : null;
  await env.DB.batch([
    env.DB.prepare('INSERT INTO payments (id,order_id,provider,reference,amount,status,created_at) VALUES (?,?,?,?,?,?,?)')
      .bind(id(), orderId, 'NOIR_DEMO_GATEWAY', reference, order.total, outcome === 'success' ? 'paid' : 'failed', timestamp),
    env.DB.prepare('UPDATE orders SET payment_status = ?, payment_reference = ?, updated_at = ? WHERE id = ?')
      .bind(outcome === 'success' ? 'paid' : 'failed', reference, timestamp, orderId),
    env.DB.prepare('INSERT INTO order_events (id,order_id,actor,event_type,message,created_at) VALUES (?,?,?,?,?,?)')
      .bind(id(), orderId, 'demo_gateway', `payment_${outcome}`, outcome === 'success' ? 'پرداخت نمایشی تأیید شد.' : 'پرداخت نمایشی ناموفق بود.', timestamp)
  ]);
  if (outcome === 'success') await notifyTelegram(env, `✅ پرداخت آزمایشی تأیید شد\n${order.number}\nمبلغ: ${Number(order.total).toLocaleString('en-US')} تومان`);
  return { paymentStatus: outcome === 'success' ? 'paid' : 'failed', reference };
}

async function getCustomerOrder(env, number, phone) {
  requireDatabase(env);
  const safeNumber = asText(number, 40).toUpperCase();
  const safePhone = digitsOnly(phone);
  if (!safeNumber || safePhone.length < 10) throw new Error('شماره سفارش و تماس الزامی است.');
  const row = await env.DB.prepare('SELECT * FROM orders WHERE number = ? AND phone = ?').bind(safeNumber, safePhone).first();
  if (!row) return null;
  return await loadOrder(env, row);
}

async function getAdminOrders(env) {
  requireDatabase(env);
  const result = await env.DB.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 100').all();
  const rows = result.results || [];
  if (!rows.length) return [];
  const ids = rows.map(row => row.id);
  const placeholders = ids.map(() => '?').join(',');
  const [itemsResult, ticketsResult] = await Promise.all([
    env.DB.prepare(`SELECT * FROM order_items WHERE order_id IN (${placeholders}) ORDER BY rowid`).bind(...ids).all(),
    env.DB.prepare(`SELECT * FROM tickets WHERE order_id IN (${placeholders}) ORDER BY created_at`).bind(...ids).all()
  ]);
  const itemsByOrder = new Map();
  for (const item of itemsResult.results || []) {
    if (!itemsByOrder.has(item.order_id)) itemsByOrder.set(item.order_id, []);
    itemsByOrder.get(item.order_id).push(mapItem(item));
  }
  const ticketsByOrder = new Map();
  for (const ticket of ticketsResult.results || []) {
    if (!ticketsByOrder.has(ticket.order_id)) ticketsByOrder.set(ticket.order_id, []);
    ticketsByOrder.get(ticket.order_id).push(mapTicket(ticket));
  }
  return rows.map(row => mapOrder(row, itemsByOrder.get(row.id) || [], ticketsByOrder.get(row.id) || []));
}

async function updateOrder(env, orderId, request) {
  requireDatabase(env);
  const body = await readBody(request);
  const status = asText(body.status, 24);
  if (!statusValues.has(status)) throw new Error('وضعیت سفارش معتبر نیست.');
  const row = await env.DB.prepare('SELECT * FROM orders WHERE id = ?').bind(orderId).first();
  if (!row) throw new Error('سفارش پیدا نشد.');
  const timestamp = now();
  await env.DB.batch([
    env.DB.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').bind(status, timestamp, orderId),
    env.DB.prepare('INSERT INTO order_events (id,order_id,actor,event_type,message,created_at) VALUES (?,?,?,?,?,?)')
      .bind(id(), orderId, 'admin', 'status_changed', `وضعیت سفارش به ${status} تغییر کرد.`, timestamp)
  ]);
  await notifyTelegram(env, `📌 به‌روزرسانی سفارش ${row.number}\nوضعیت جدید: ${status}`);
  return { success: true, status };
}

async function updateTicket(env, ticketId, request) {
  requireDatabase(env);
  const body = await readBody(request);
  const status = asText(body.status, 24);
  if (!ticketStatusValues.has(status)) throw new Error('وضعیت رسید ایستگاه معتبر نیست.');
  const ticket = await env.DB.prepare('SELECT * FROM tickets WHERE id = ?').bind(ticketId).first();
  if (!ticket) throw new Error('رسید ایستگاه پیدا نشد.');
  const timestamp = now();
  await env.DB.prepare('UPDATE tickets SET status = ?, updated_at = ? WHERE id = ?').bind(status, timestamp, ticketId).run();
  if (['bar', 'kitchen'].includes(ticket.station)) {
    const result = await env.DB.prepare("SELECT status FROM tickets WHERE order_id = ? AND station IN ('bar','kitchen')").bind(ticket.order_id).all();
    const statuses = (result.results || []).map(row => row.status);
    let orderStatus = null;
    if (statuses.length && statuses.every(value => value === 'done')) orderStatus = 'ready';
    else if (statuses.some(value => value === 'in_progress' || value === 'done')) orderStatus = 'preparing';
    if (orderStatus) await env.DB.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').bind(orderStatus, timestamp, ticket.order_id).run();
  }
  await env.DB.prepare('INSERT INTO order_events (id,order_id,actor,event_type,message,created_at) VALUES (?,?,?,?,?,?)')
    .bind(id(), ticket.order_id, 'station', 'ticket_updated', `رسید ${ticket.station} به وضعیت ${status} تغییر کرد.`, timestamp).run();
  return { success: true, status };
}

export default {
  async fetch(request, env) {
    const headers = cors(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, '') || '/';

    try {
      if (request.method === 'GET' && (path === '/' || path === '/api')) {
        return reply(request, env, {
          success: true,
          data: {
            service: 'NOIR Café API',
            status: 'online',
            version: API_VERSION,
            mode: 'demo',
            health: `${API_PUBLIC_URL}/api/health`,
            repository: REPOSITORY_URL,
            documentation: `${REPOSITORY_URL}#api-reference`,
            endpoints: ['/api/health', '/api/menu', '/api/orders', '/api/payments/demo', '/api/admin/orders']
          }
        });
      }

      if (request.method === 'GET' && path === '/api/health') {
        const base = { service: 'NOIR Café API', version: API_VERSION, mode: 'demo', timestamp: now() };
        try {
          requireDatabase(env);
          const ping = await env.DB.prepare('SELECT 1 AS ok').first();
          if (Number(ping?.ok) !== 1) throw new Error('Database readiness check failed.');
          return reply(request, env, {
            success: true,
            data: { ...base, status: 'ok', database: 'connected', databaseConfigured: true }
          });
        } catch {
          return reply(request, env, {
            success: false,
            error: 'API is running, but its database is not ready.',
            data: { ...base, status: 'degraded', database: 'unavailable', databaseConfigured: Boolean(env.DB) }
          }, 503);
        }
      }

      if (request.method === 'GET' && path === '/api/menu') {
        requireDatabase(env);
        const rows = await env.DB.prepare('SELECT id,name,name_en,category,category_label,description,price,image,badge,station FROM menu_items WHERE available = 1 ORDER BY sort_order').all();
        return reply(request, env, { success: true, data: (rows.results || []).map(mapMenuRow) });
      }

      if (request.method === 'POST' && path === '/api/orders') {
        const order = await createOrder(request, env);
        return reply(request, env, { success: true, data: order }, 201);
      }

      if (request.method === 'POST' && path === '/api/payments/demo') {
        const payment = await demoPayment(request, env);
        return reply(request, env, { success: true, data: payment });
      }

      if (request.method === 'GET' && path.startsWith('/api/orders/')) {
        const number = decodeURIComponent(path.slice('/api/orders/'.length));
        const order = await getCustomerOrder(env, number, url.searchParams.get('phone'));
        if (!order) return fail(request, env, 'سفارش با اطلاعات واردشده پیدا نشد.', 404);
        return reply(request, env, { success: true, data: order });
      }

      if (path === '/api/admin/orders' && request.method === 'GET') {
        if (!requireAdmin(request, env)) return fail(request, env, 'کلید مدیریت صحیح نیست یا تعریف نشده است.', 401);
        const orders = await getAdminOrders(env);
        return reply(request, env, { success: true, data: orders });
      }

      const orderMatch = path.match(/^\/api\/admin\/orders\/([^/]+)$/);
      if (orderMatch && request.method === 'PATCH') {
        if (!requireAdmin(request, env)) return fail(request, env, 'دسترسی مدیریت مجاز نیست.', 401);
        const result = await updateOrder(env, decodeURIComponent(orderMatch[1]), request);
        return reply(request, env, { success: true, data: result });
      }

      const ticketMatch = path.match(/^\/api\/admin\/tickets\/([^/]+)$/);
      if (ticketMatch && request.method === 'PATCH') {
        if (!requireAdmin(request, env)) return fail(request, env, 'دسترسی مدیریت مجاز نیست.', 401);
        const result = await updateTicket(env, decodeURIComponent(ticketMatch[1]), request);
        return reply(request, env, { success: true, data: result });
      }

      return fail(request, env, 'مسیر API پیدا نشد.', 404);
    } catch (error) {
      console.error('NOIR API error:', error?.stack || error);
      const message = error?.message || 'خطای داخلی سرور رخ داد.';
      const status = /missing|Configure/.test(message) ? 503 : 400;
      return fail(request, env, message, status);
    }
  }
};
