const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers }
});

const API_VERSION = '1.6.1';
const rateBuckets = new Map();
function consumeRateLimit(request, scope, limit, windowMs = 60_000) {
  const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() || 'unknown';
  const key = `${scope}:${ip}`;
  const nowMs = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || nowMs - bucket.startedAt >= windowMs) {
    rateBuckets.set(key, { startedAt: nowMs, count: 1 });
  } else {
    if (bucket.count >= limit) return false;
    bucket.count += 1;
  }
  if (rateBuckets.size > 2000) {
    for (const [bucketKey, item] of rateBuckets) if (nowMs - item.startedAt > windowMs * 3) rateBuckets.delete(bucketKey);
  }
  return true;
}
const API_PUBLIC_URL = 'https://noir-cafe-api.game-developer-mb.workers.dev';
const REPOSITORY_URL = 'https://github.com/mehrdadmb2/noir-cafe-management';
const now = () => new Date().toISOString();
const id = () => crypto.randomUUID();
const datePart = () => new Date().toISOString().slice(2, 10).replaceAll('-', '');
const digitsOnly = value => String(value ?? '').replace(/[۰-۹٠-٩]/g, digit => String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(digit) % 10)).replace(/[^0-9]/g, '');
const asText = (value, max = 300) => String(value ?? '').trim().slice(0, max);
const asInt = value => Number.parseInt(value, 10);
const extraPrices = { 'extra-shot': 25000, vanilla: 18000, whipped: 15000, caramel: 20000, cinnamon: 8000, chocolate: 18000 };
const ICED_IDS = new Set(['americano','latte','mocha','caramel-macchiato','spanish-latte','vanilla-latte','cold-brew','iced-latte','iced-americano','espresso-tonic','hibiscus','iced-matcha','caramel-frappe','mocha-frappe','berry-smoothie','mango-smoothie','vanilla-milkshake','virgin-mojito','berry-mocktail']);
const MILK_IDS = new Set(['cappuccino','latte','flat-white','cortado','mocha','caramel-macchiato','spanish-latte','vanilla-latte','iced-latte','iced-matcha','hot-chocolate','chai-latte','masala-tea','matcha-latte','caramel-frappe','mocha-frappe','mango-smoothie','vanilla-milkshake']);
const COLD_ONLY_IDS = new Set(['cold-brew','iced-latte','iced-americano','espresso-tonic','iced-matcha','caramel-frappe','mocha-frappe','berry-smoothie','mango-smoothie','vanilla-milkshake','virgin-mojito','berry-mocktail']);
const reservationStatuses = new Set(['pending','confirmed','arrived','seated','completed','cancelled','no_show']);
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
    'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Key, X-Demo-Mode',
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
  if (String(env.DEMO_MODE || '').toLowerCase() === 'true') return true;
  const provided = request.headers.get('X-Admin-Key') || '';
  const expected = env.ADMIN_KEY || '';
  if (!expected) return false;
  return provided.length === expected.length && provided === expected;
}

const tgEscape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const moneyFa = value => `${Number(value || 0).toLocaleString('fa-IR')} تومان`;
const tgCode = value => `<code>${tgEscape(value)}</code>`;
const extraLabels = { 'extra-shot':'شات اضافه', vanilla:'وانیل', whipped:'خامه', caramel:'کارامل', cinnamon:'دارچین', chocolate:'شکلات' };
const sizeLabels = { regular:'معمولی', large:'بزرگ' };
const milkLabels = { regular:'شیر معمولی', oat:'شیر جو دوسر', almond:'شیر بادام' };
function formatOrderTelegram(order) {
  const items = (order.items || []).map((item, index) => {
    const options = [];
    if (item.size) options.push(sizeLabels[item.size] || item.size);
    if (item.temperature) options.push(item.temperature === 'iced' ? 'سرد / آیس' : 'گرم');
    if (item.milk && item.milk !== 'regular') options.push(milkLabels[item.milk] || item.milk);
    if (Array.isArray(item.extras) && item.extras.length) options.push(`افزودنی: ${item.extras.map(x => extraLabels[x] || x).join('، ')}`);
    const details = options.length ? `\n   <i>${tgEscape(options.join(' · '))}</i>` : '';
    const note = item.note ? `\n   <blockquote>${tgEscape(item.note.slice(0, 180))}</blockquote>` : '';
    return `${index + 1}. <b>${tgEscape(item.productName)}</b> × ${tgEscape(item.quantity)} · ${moneyFa(item.lineTotal)}${details}${note}`;
  }).join('\n');
  const isDineIn = order.fulfillment === 'dinein';
  const contact = `☎️ تلفن: ${tgCode(order.phone)}`;
  const location = isDineIn
    ? `🪑 میز: ${tgCode(order.tableNo)} · صندلی: ${tgCode(order.seatNo)}\n👥 مهمان: ${tgEscape(order.partySize)} نفر\n🏷️ فضای کافه: ${tgEscape(order.zoneLabel || 'سالن')}`
    : `🛍️ روش دریافت: <b>بیرون‌بر</b>\n📍 آدرس / محل تحویل: ${order.deliveryAddress ? `<blockquote>${tgEscape(order.deliveryAddress)}</blockquote>` : '<i>تحویل از پیشخوان</i>'}`;
  const notes = order.notes ? `\n📝 توضیحات سفارش:\n<blockquote>${tgEscape(order.notes)}</blockquote>` : '';
  const payLabel = order.paymentMethod === 'counter' ? 'پرداخت در صندوق' : 'درگاه نمایشی آنلاین';
  const statusLabel = order.paymentStatus === 'paid' ? 'پرداخت تأیید شد' : 'در انتظار پرداخت';
  const totalBlock = `<pre>جمع اقلام: ${moneyFa(order.subtotal)}\nهزینه خدمات: ${moneyFa(order.serviceFee)}\nهزینه فضا: ${moneyFa(order.tableFee)}\nمبلغ نهایی: ${moneyFa(order.total)}</pre>`;
  return [
    '☕ <b>سفارش جدید · NOIR CAFÉ</b>',
    `🔖 شماره سفارش: ${tgCode(order.number)}`,
    `👤 مشتری: <b>${tgEscape(order.customerName)}</b>`, contact, location,
    '', '🧾 <b>اقلام و سفارشی‌سازی‌ها</b>', items || '<i>جزئیات اقلام در دسترس نیست.</i>',
    '', totalBlock,
    `💳 روش پرداخت: ${tgEscape(payLabel)} · <b>${tgEscape(statusLabel)}</b>`,
    `⏱️ زمان آماده‌سازی تخمینی: <b>${tgEscape(order.prepMinutes)} دقیقه</b>`,
    `📦 مسیر آماده‌سازی: ${order.tickets?.some(t => t.station === 'bar') ? '☕ بار' : ''}${order.tickets?.some(t => t.station === 'bar') && order.tickets?.some(t => t.station === 'kitchen') ? ' + ' : ''}${order.tickets?.some(t => t.station === 'kitchen') ? '♨ آشپزخانه' : ''}`,
    notes,
    `🕒 ثبت: ${tgEscape(order.createdAt)}`
  ].filter(Boolean).join('\n').slice(0, 3900);
}
function formatReservationTelegram(reservation, table) {
  const featureList = Array.isArray(table?.features) ? table.features.join(' · ') : '';
  return [
    '🪑 <b>رزرو جدید · NOIR CAFÉ</b>',
    `🔖 کد رزرو: ${tgCode(reservation.number)}`,
    `👤 نام رزروکننده: <b>${tgEscape(reservation.customerName)}</b>`,
    `☎️ تلفن: ${tgCode(reservation.phone)}`,
    `📅 تاریخ: ${tgCode(reservation.date)} · 🕒 ساعت: ${tgCode(reservation.time)}`,
    `👥 تعداد مهمان: <b>${tgEscape(reservation.partySize)} نفر</b> · مدت حضور: ${tgEscape(reservation.duration)} دقیقه`,
    `🪑 میز: ${tgCode(table?.number || reservation.tableNo)} · صندلی: ${tgCode(reservation.seatNo)}`,
    `📍 فضا: <b>${tgEscape(table?.zone_label || table?.zoneLabel || reservation.zoneLabel || '')}</b>`,
    featureList ? `✨ ویژگی‌ها: ${tgEscape(featureList)}` : '',
    `💎 هزینه خدمات: <b>${moneyFa(reservation.reservationFee)}</b>`,
    reservation.notes ? `📝 درخواست ویژه:\n<blockquote>${tgEscape(reservation.notes)}</blockquote>` : '',
    `📌 وضعیت: <b>${tgEscape(reservation.status || 'confirmed')}</b>`
  ].filter(Boolean).join('\n').slice(0, 3900);
}
function getTelegramChatIds(env = {}) {
  // TELEGRAM_CHAT_IDS accepts comma, semicolon, space or newline separated IDs.
  // The legacy single ID is used only when the new list is not configured.
  const raw = String(env.TELEGRAM_CHAT_IDS || env.TELEGRAM_CHAT_ID || '');
  const unique = new Set();
  for (const token of raw.split(/[\s,;]+/)) {
    const chatId = token.trim();
    if (!chatId) continue;
    // Numeric personal/group/supergroup IDs and public @channel usernames are supported.
    if (/^-?\d+$/.test(chatId) || /^@[A-Za-z0-9_]{5,32}$/.test(chatId)) unique.add(chatId);
    if (unique.size >= 25) break;
  }
  return [...unique];
}

async function notifyTelegram(env, html, buttons = true) {
  const chatIds = getTelegramChatIds(env);
  if (!env.TELEGRAM_BOT_TOKEN || !chatIds.length) {
    return { sent: 0, failed: 0, recipients: chatIds.length, skipped: true };
  }
  const reply_markup = buttons ? { inline_keyboard: [
    [{ text: '📊 داشبورد مدیریت', url: 'https://mehrdadmb2.github.io/noir-cafe-management/admin.html' }, { text: '🧾 ایستگاه صندوق', url: 'https://mehrdadmb2.github.io/noir-cafe-management/cashier.html' }],
    [{ text: '☕ محیط باریستا', url: 'https://mehrdadmb2.github.io/noir-cafe-management/bar.html' }, { text: '♨ آشپزخانه', url: 'https://mehrdadmb2.github.io/noir-cafe-management/kitchen.html' }]
  ] } : undefined;

  // Each chat is isolated: one blocked/unreachable recipient cannot stop the rest.
  const results = await Promise.allSettled(chatIds.map(async (chatId, index) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    try {
      const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          chat_id: chatId,
          text: String(html || '').slice(0, 4000),
          parse_mode: 'HTML',
          disable_web_page_preview: true,
          ...(reply_markup ? { reply_markup } : {})
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.ok === false) {
        throw new Error(result.description || `HTTP ${response.status}`);
      }
      return { index, ok: true };
    } finally {
      clearTimeout(timeout);
    }
  }));

  let sent = 0;
  let failed = 0;
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') sent += 1;
    else {
      failed += 1;
      console.warn(`Telegram delivery failed for recipient #${index + 1}:`, result.reason?.message || 'unknown error');
    }
  });
  return { sent, failed, recipients: chatIds.length, skipped: false };
}

function dispatchTelegram(env, html, context, buttons = true) {
  const task = notifyTelegram(env, html, buttons).catch(error => {
    console.warn('Telegram notification dispatch failed:', error?.message || error);
    return { sent: 0, failed: 1, recipients: getTelegramChatIds(env).length };
  });
  if (context && typeof context.waitUntil === 'function') context.waitUntil(task);
  else void task;
}

export const __test = {
  tgEscape, tgCode, digitsOnly, formatOrderTelegram, formatReservationTelegram,
  getTelegramChatIds, notifyTelegram, dispatchTelegram, expireReservations
};

function mapReservationRow(row) {
  return {
    id: row.id, number: row.number, clientRequestId: row.client_request_id || '',
    customerName: row.customer_name, phone: row.phone, partySize: Number(row.party_size || 0),
    date: row.reservation_date, time: row.start_time, duration: Number(row.duration_minutes || 0),
    tableId: row.table_id, tableNo: row.table_no, seatNo: row.seat_numbers, zoneLabel: row.zone_label || '',
    reservationFee: Number(row.reservation_fee || 0), notes: row.notes || '',
    status: row.status, createdAt: row.created_at
  };
}

function mapMenuRow(row) {
  return {
    id: row.id, name: row.name, name_en: row.name_en, nameEn: row.name_en,
    category: row.category, category_label: row.category_label, categoryLabel: row.category_label,
    description: row.description, price: row.price, image: String(row.image || '').replace(/^menu\//, ''),
    badge: row.badge || '', station: row.station, sizes: row.station === 'bar',
    iced: ICED_IDS.has(row.id), coldOnly: COLD_ONLY_IDS.has(row.id), milkable: MILK_IDS.has(row.id),
    prepMinutes: Number(row.prep_minutes || 5), available: Boolean(row.available)
  };
}

function mapItem(row) {
  let extras = [];
  try { extras = JSON.parse(row.extras_json || '[]'); } catch { /* ignore malformed legacy row */ }
  return {
    id: row.id, productId: row.product_id, productName: row.product_name,
    quantity: row.quantity, size: row.size, milk: row.milk, temperature: row.temperature,
    extras, note: row.item_note || '', unitPrice: row.unit_price, lineTotal: row.line_total,
    station: row.station, prepMinutes: Number(row.prep_minutes || 0)
  };
}

function mapTicket(row) {
  let payload = [];
  try { payload = JSON.parse(row.payload_json || '[]'); } catch { /* ignore malformed legacy row */ }
  return { id: row.id, station: row.station, status: row.status, items: payload, createdAt: row.created_at, updatedAt: row.updated_at, estimatedMinutes: Number(row.estimated_minutes || 5) };
}

function mapOrder(row, items = [], tickets = []) {
  return {
    id: row.id, number: row.number, clientRequestId: row.client_request_id || '', customerName: row.customer_name, phone: row.phone,
    fulfillment: row.fulfillment, deliveryAddress: row.delivery_address || '', tableId: row.table_id || '', tableNo: row.table_no || '', seatNo: row.seat_no || '',
    partySize: Number(row.party_size || 2), notes: row.notes || '', tableFee: Number(row.table_fee || 0), subtotal: row.subtotal,
    serviceFee: row.service_fee, total: row.total, paymentMethod: row.payment_method,
    paymentStatus: row.payment_status, paymentReference: row.payment_reference || null,
    status: row.status, createdAt: row.created_at, updatedAt: row.updated_at,
    prepMinutes: Number(row.prep_minutes || 8), estimatedReadyAt: row.estimated_ready_at || null,
    serviceDate: row.service_date || '', serviceTime: row.service_time || '', occupancyMinutes: Number(row.occupancy_minutes || 90),
    items, tickets
  };
}

async function loadOrder(env, row) {
  const [itemsResult, ticketsResult] = await Promise.all([
    env.DB.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY rowid').bind(row.id).all(),
    env.DB.prepare('SELECT * FROM tickets WHERE order_id = ? ORDER BY CASE station WHEN "customer" THEN 1 WHEN "cashier" THEN 2 WHEN "bar" THEN 3 ELSE 4 END').bind(row.id).all()
  ]);
  return mapOrder(row, (itemsResult.results || []).map(mapItem), (ticketsResult.results || []).map(mapTicket));
}

async function createOrder(request, env, context) {
  requireDatabase(env);
  const body = await readBody(request);
  const clientRequestId = asText(body.clientRequestId, 80) || id();
  if (clientRequestId) {
    const existing = await env.DB.prepare('SELECT * FROM orders WHERE client_request_id = ?').bind(clientRequestId).first();
    if (existing) return { ...(await loadOrder(env, existing)), alreadyProcessed: true };
  }
  const customerName = asText(body.customerName, 80);
  const phone = digitsOnly(body.phone);
  const fulfillment = body.fulfillment === 'takeaway' ? 'takeaway' : 'dinein';
  const tableId = fulfillment === 'dinein' ? asText(body.tableId, 40) : '';
  const tableNo = fulfillment === 'dinein' ? asText(body.tableNo, 12) : '';
  const seatNo = fulfillment === 'dinein' ? asText(body.seatNo, 40) : '';
  const deliveryAddress = fulfillment === 'takeaway' ? asText(body.deliveryAddress, 300) : '';
  const partySize = Math.max(1, Math.min(10, asInt(body.partySize) || 2));
  let tableFee = 0;
  let tableRecord = null;
  const clientNow = new Date();
  const localDateFallback = `${clientNow.getFullYear()}-${String(clientNow.getMonth()+1).padStart(2,'0')}-${String(clientNow.getDate()).padStart(2,'0')}`;
  const localTimeFallback = `${String(clientNow.getHours()).padStart(2,'0')}:${String(clientNow.getMinutes()).padStart(2,'0')}`;
  const serviceDate = /^\d{4}-\d{2}-\d{2}$/.test(asText(body.serviceDate,10)) ? asText(body.serviceDate,10) : localDateFallback;
  const serviceTime = /^\d{2}:\d{2}$/.test(asText(body.serviceTime,5)) ? asText(body.serviceTime,5) : localTimeFallback;
  const occupancyMinutes = Math.max(30, Math.min(240, asInt(body.occupancyMinutes) || 90));
  const notes = asText(body.notes, 300);
  const paymentMethod = body.paymentMethod === 'counter' ? 'counter' : 'online_demo';
  const requestedItems = Array.isArray(body.items) ? body.items : [];

  if (customerName.length < 2) throw new Error('نام مشتری معتبر نیست.');
  if (phone.length < 10 || phone.length > 15) throw new Error('شماره تماس معتبر نیست.');
  if (fulfillment === 'dinein' && (!tableId || !tableNo || !seatNo)) throw new Error('برای سرو داخل کافه، میز و صندلی را از نقشه انتخاب کنید.');
  if (!requestedItems.length || requestedItems.length > 30) throw new Error('سبد سفارش خالی یا بیش از حد بزرگ است.');

  if (fulfillment === 'dinein' && tableId) {
    tableRecord = await env.DB.prepare('SELECT id,number,seats,active,reservation_fee,zone_label,zone,features_json FROM cafe_tables WHERE id = ?').bind(tableId).first();
    if (!tableRecord || !Number(tableRecord.active)) throw new Error('میز انتخاب‌شده دیگر فعال نیست. نقشه را تازه‌سازی کنید.');
    if (Number(tableRecord.seats) < partySize) throw new Error('ظرفیت میز برای تعداد مهمان کافی نیست.');
    if (String(tableRecord.number) !== tableNo) throw new Error('شماره میز با نقشه سالن هماهنگ نیست. صفحه را تازه‌سازی کنید.');
    const seatNumbers = [...new Set(seatNo.split(',').map(asInt).filter(n => Number.isInteger(n) && n >= 1 && n <= Number(tableRecord.seats)))];
    if (seatNumbers.length !== partySize) throw new Error('برای هر مهمان باید دقیقاً یک صندلی معتبر انتخاب شود.');
    const wantedStart = timeMinutes(serviceTime);
    const [reservationRows, activeOrder] = await Promise.all([
      env.DB.prepare("SELECT start_time,duration_minutes FROM reservations WHERE table_id = ? AND reservation_date = ? AND status IN ('pending','confirmed','arrived','seated')")
        .bind(tableId, serviceDate).all(),
      env.DB.prepare("SELECT service_time,occupancy_minutes FROM orders WHERE table_id = ? AND service_date = ? AND fulfillment = 'dinein' AND status IN ('received','preparing','ready') AND (payment_status = 'paid' OR payment_method = 'counter' OR (payment_status = 'pending' AND julianday(created_at) >= julianday('now','-10 minutes')))")
        .bind(tableId, serviceDate).all()
    ]);
    const reservationConflict = (reservationRows.results || []).some(row => overlaps(wantedStart, occupancyMinutes, timeMinutes(row.start_time), Number(row.duration_minutes || 90)));
    const orderConflict = (activeOrder.results || []).some(row => overlaps(wantedStart, occupancyMinutes, timeMinutes(row.service_time), Number(row.occupancy_minutes || 90)));
    if (reservationConflict || orderConflict) {
      const conflict = new Error(reservationConflict ? 'این میز برای بازه زمانی انتخاب‌شده رزرو شده است. زمان یا میز دیگری انتخاب کنید.' : 'این میز در بازه زمانی انتخاب‌شده سفارش فعال دارد. میز دیگری انتخاب کنید.');
      conflict.status = 409;
      throw conflict;
    }
    tableFee = Number(tableRecord.reservation_fee || 0);
  }

  const productIds = [...new Set(requestedItems.map(item => asText(item.productId, 80)).filter(Boolean))];
  const placeholders = productIds.map(() => '?').join(',');
  if (!productIds.length) throw new Error('محصول معتبری در سفارش وجود ندارد.');
  const productsResult = await env.DB.prepare(`SELECT id,name,price,station,available,prep_minutes FROM menu_items WHERE id IN (${placeholders})`).bind(...productIds).all();
  const products = new Map((productsResult.results || []).map(row => [row.id, row]));
  if (products.size !== productIds.length) throw new Error('یک یا چند محصول در منو موجود نیست. صفحه را تازه‌سازی کنید.');

  const normalizedItems = [];
  let subtotal = 0;
  let barMinutes = 0;
  let kitchenMinutes = 0;
  for (const requested of requestedItems) {
    const productId = asText(requested.productId, 80);
    const product = products.get(productId);
    const quantity = asInt(requested.quantity);
    if (!product || !product.available) throw new Error('یکی از محصولات در حال حاضر موجود نیست.');
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) throw new Error('تعداد هر محصول باید بین ۱ تا ۲۰ باشد.');
    const size = requested.size === 'large' ? 'large' : 'regular';
    const milk = ['regular','oat','almond'].includes(requested.milk) ? requested.milk : 'regular';
    const temperature = requested.temperature === 'iced' ? 'iced' : (COLD_ONLY_IDS.has(productId) ? 'iced' : 'hot');
    const rawExtras = Array.isArray(requested.extras) ? [...new Set(requested.extras.map(x => asText(x, 30)))] : [];
    if (size === 'large' && product.station !== 'bar') throw new Error('سایز بزرگ فقط برای نوشیدنی‌ها فعال است.');
    if (milk !== 'regular' && !MILK_IDS.has(productId)) throw new Error('نوع شیر انتخاب‌شده برای این محصول قابل استفاده نیست.');
    if (temperature === 'iced' && !ICED_IDS.has(productId)) throw new Error('دمای سرد برای این محصول فعال نیست.');
    if (COLD_ONLY_IDS.has(productId) && temperature !== 'iced') throw new Error('این محصول فقط به‌صورت سرد سرو می‌شود.');
    if (rawExtras.some(extra => !Object.hasOwn(extraPrices, extra)) || (rawExtras.length && product.station !== 'bar')) throw new Error('افزودنی انتخاب‌شده معتبر نیست.');
    let unitPrice = product.price;
    if (size === 'large') unitPrice += 25000;
    if (milk === 'oat') unitPrice += 15000;
    if (milk === 'almond') unitPrice += 18000;
    for (const extra of rawExtras) unitPrice += extraPrices[extra];
    const lineTotal = unitPrice * quantity;
    subtotal += lineTotal;
    const prepMinutes = Number(product.prep_minutes || (product.station === 'bar' ? 4 : 5));
    const workMinutes = prepMinutes + Math.max(0, quantity - 1) * Math.ceil(prepMinutes * .25);
    if (product.station === 'bar') barMinutes += workMinutes;
    else kitchenMinutes += workMinutes;
    normalizedItems.push({
      id: id(), productId, productName: product.name, quantity, size, milk, temperature,
      extras: rawExtras, note: asText(requested.note, 160), unitPrice, lineTotal,
      station: product.station, prepMinutes
    });
  }

  const serviceFee = Math.round(subtotal * 0.05);
  const total = subtotal + serviceFee + tableFee;
  const orderId = id();
  const number = `NC-${datePart()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const timestamp = now();
  const prepMinutes = Math.max(4, Math.min(40, Math.max(barMinutes, kitchenMinutes) + (barMinutes && kitchenMinutes ? 2 : 1)));
  const estimatedReadyAt = new Date(Date.now() + prepMinutes * 60000).toISOString();
  const ticketDefinitions = [
    { station: 'customer', items: normalizedItems, minutes: prepMinutes },
    { station: 'cashier', items: normalizedItems, minutes: 1 },
    { station: 'bar', items: normalizedItems.filter(item => item.station === 'bar'), minutes: Math.max(2, barMinutes) },
    { station: 'kitchen', items: normalizedItems.filter(item => item.station === 'kitchen'), minutes: Math.max(2, kitchenMinutes) }
  ].filter(ticket => ticket.items.length);

  const statements = [env.DB.prepare(`INSERT INTO orders
    (id,number,client_request_id,customer_name,phone,fulfillment,delivery_address,table_id,table_no,seat_no,party_size,table_fee,notes,subtotal,service_fee,total,payment_method,payment_status,status,prep_minutes,estimated_ready_at,service_date,service_time,occupancy_minutes,created_at,updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
      orderId, number, clientRequestId, customerName, phone, fulfillment, deliveryAddress, tableId || null, tableNo, seatNo, partySize, tableFee, notes,
      subtotal, serviceFee, total, paymentMethod, 'pending', 'received', prepMinutes, estimatedReadyAt, serviceDate, serviceTime, occupancyMinutes, timestamp, timestamp
    )];

  for (const item of normalizedItems) {
    statements.push(env.DB.prepare(`INSERT INTO order_items
      (id,order_id,product_id,product_name,quantity,size,milk,temperature,extras_json,item_note,unit_price,line_total,station)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
        item.id, orderId, item.productId, item.productName, item.quantity, item.size, item.milk,
        item.temperature, JSON.stringify(item.extras), item.note, item.unitPrice, item.lineTotal, item.station
      ));
  }

  const tickets = ticketDefinitions.map(ticket => ({ id:id(), station:ticket.station, status:'queued', items:ticket.items, createdAt:timestamp, updatedAt:timestamp, estimatedMinutes:ticket.minutes }));
  for (const ticket of tickets) {
    statements.push(env.DB.prepare(`INSERT INTO tickets (id,order_id,station,status,payload_json,estimated_minutes,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)`)
      .bind(ticket.id, orderId, ticket.station, ticket.status, JSON.stringify(ticket.items), ticket.estimatedMinutes, timestamp, timestamp));
  }
  statements.push(env.DB.prepare(`INSERT INTO order_events (id,order_id,actor,event_type,message,created_at) VALUES (?,?,?,?,?,?)`)
    .bind(id(), orderId, 'system', 'order_created', `سفارش ثبت شد؛ زمان آماده‌سازی حدود ${prepMinutes} دقیقه برآورد شده است.`, timestamp));
  try { await env.DB.batch(statements); }
  catch (error) {
    if (clientRequestId) {
      const existing = await env.DB.prepare('SELECT * FROM orders WHERE client_request_id = ?').bind(clientRequestId).first();
      if (existing) return { ...(await loadOrder(env, existing)), alreadyProcessed: true };
    }
    throw error;
  }

  const tableMeta = tableRecord;
  let tableFeatures=[]; try { tableFeatures=JSON.parse(tableMeta?.features_json || '[]'); } catch { /* optional */ }
  const order = {
    id:orderId,number,clientRequestId,customerName,phone,fulfillment,deliveryAddress,tableId,tableNo,seatNo,partySize,tableFee,notes,zoneLabel:tableMeta?.zone_label||'',tableFeatures,
    subtotal,serviceFee,total,paymentMethod,paymentStatus:'pending',paymentReference:null,
    status:'received',createdAt:timestamp,updatedAt:timestamp,prepMinutes,estimatedReadyAt,serviceDate,serviceTime,occupancyMinutes,items:normalizedItems,tickets
  };
  dispatchTelegram(env, formatOrderTelegram(order), context);
  return order;
}

async function demoPayment(request, env, context) {
  requireDatabase(env);
  const body = await readBody(request);
  const orderId = asText(body.orderId, 80);
  const outcome = body.outcome === 'failed' ? 'failed' : 'success';
  if (!orderId) throw new Error('شناسه سفارش ارسال نشده است.');
  const order = await env.DB.prepare('SELECT * FROM orders WHERE id = ?').bind(orderId).first();
  if (!order) throw new Error('سفارش پیدا نشد.');
  if (order.payment_status === 'paid') return { paymentStatus: 'paid', reference: order.payment_reference, alreadyProcessed: true };
  if (order.payment_status === 'failed' && outcome === 'failed') return { paymentStatus: 'failed', reference: order.payment_reference || null, alreadyProcessed: true };
  if (order.payment_method !== 'online_demo') throw new Error('این سفارش با روش پرداخت در صندوق ثبت شده است.');
  if (outcome === 'success' && order.fulfillment === 'dinein' && order.table_id && order.service_date && order.service_time) {
    const wantedStart = timeMinutes(order.service_time);
    const [reservations, otherOrders] = await Promise.all([
      env.DB.prepare("SELECT start_time,duration_minutes FROM reservations WHERE table_id = ? AND reservation_date = ? AND status IN ('pending','confirmed','arrived','seated')")
        .bind(order.table_id, order.service_date).all(),
      env.DB.prepare("SELECT id,service_time,occupancy_minutes FROM orders WHERE table_id = ? AND service_date = ? AND id <> ? AND fulfillment = 'dinein' AND status IN ('received','preparing','ready') AND (payment_status = 'paid' OR payment_method = 'counter' OR (payment_status = 'pending' AND julianday(created_at) >= julianday('now','-10 minutes')))")
        .bind(order.table_id, order.service_date, order.id).all()
    ]);
    const reservationConflict = (reservations.results || []).some(row => overlaps(wantedStart, Number(order.occupancy_minutes || 90), timeMinutes(row.start_time), Number(row.duration_minutes || 90)));
    const orderConflict = (otherOrders.results || []).some(row => overlaps(wantedStart, Number(order.occupancy_minutes || 90), timeMinutes(row.service_time), Number(row.occupancy_minutes || 90)));
    if (reservationConflict || orderConflict) {
      const conflict = new Error('مهلت نگهداری این میز پایان یافته و در این فاصله برای زمان انتخابی رزرو یا سفارش دیگری ثبت شده است؛ لطفاً میز یا ساعت دیگری انتخاب کنید.');
      conflict.status = 409;
      throw conflict;
    }
  }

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
  if (outcome === 'success') dispatchTelegram(env, `✅ <b>پرداخت نمایشی تأیید شد</b>\nسفارش: ${tgCode(order.number)}\nمبلغ: <b>${moneyFa(order.total)}</b>`, context);
  return { paymentStatus: outcome === 'success' ? 'paid' : 'failed', reference };
}

function timeMinutes(value) {
  const [h,m] = String(value || '00:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}
function overlaps(aStart,aDuration,bStart,bDuration) {
  return aStart < bStart + bDuration && aStart + aDuration > bStart;
}
async function expireReservations(env, params = new URLSearchParams()) {
  // Reservations are stored as local wall-clock date/time values. The client
  // supplies its UTC offset so expiry follows the café/customer local clock.
  const offset = Math.max(-840, Math.min(840, Number.parseInt(params.get('tzOffset') || '0', 10) || 0));
  const localNow = new Date(Date.now() + offset * 60000);
  const pad = value => String(value).padStart(2, '0');
  const localDate = `${localNow.getUTCFullYear()}-${pad(localNow.getUTCMonth() + 1)}-${pad(localNow.getUTCDate())}`;
  const localTime = `${pad(localNow.getUTCHours())}:${pad(localNow.getUTCMinutes())}`;
  const timestamp = now();
  await env.DB.prepare(`UPDATE reservations
    SET status = 'completed', updated_at = ?
    WHERE status IN ('pending','confirmed','arrived','seated')
      AND (reservation_date < ? OR (reservation_date = ? AND time(start_time, '+' || duration_minutes || ' minutes') <= time(?)))`)
    .bind(timestamp, localDate, localDate, localTime).run();
}

async function getFloorplan(env, params) {
  requireDatabase(env);
  await expireReservations(env, params);
  const date = asText(params.get('date'), 10) || now().slice(0, 10);
  const time = asText(params.get('time'), 5) || '18:00';
  const party = Math.max(1, Math.min(10, asInt(params.get('party')) || 2));
  const duration = Math.max(30, Math.min(240, asInt(params.get('duration')) || 90));
  const wantedStart = timeMinutes(time);
  const [tablesResult, reservationsResult, ordersResult] = await Promise.all([
    env.DB.prepare('SELECT * FROM cafe_tables WHERE active = 1 ORDER BY sort_order').all(),
    env.DB.prepare("SELECT table_id,start_time,duration_minutes,status FROM reservations WHERE reservation_date = ? AND status IN ('pending','confirmed','arrived','seated')").bind(date).all(),
    env.DB.prepare("SELECT table_id,service_time,occupancy_minutes,status FROM orders WHERE fulfillment = 'dinein' AND service_date = ? AND table_id IS NOT NULL AND status IN ('received','preparing','ready') AND (payment_status = 'paid' OR payment_method = 'counter' OR (payment_status = 'pending' AND julianday(created_at) >= julianday('now','-10 minutes')))").bind(date).all()
  ]);
  return (tablesResult.results || []).map(row => {
    const reservationConflict = (reservationsResult.results || []).some(reservation =>
      reservation.table_id === row.id && overlaps(wantedStart, duration, timeMinutes(reservation.start_time), Number(reservation.duration_minutes || 90))
    );
    const orderConflict = (ordersResult.results || []).some(order =>
      order.table_id === row.id && overlaps(wantedStart, duration, timeMinutes(order.service_time), Number(order.occupancy_minutes || 90))
    );
    let status = Number(row.seats) < party ? 'unavailable' : reservationConflict ? 'reserved' : orderConflict ? 'occupied' : 'available';
    let features = [];
    try { features = JSON.parse(row.features_json || '[]'); } catch { /* optional */ }
    return { id: row.id, number: row.number, zone: row.zone, zoneLabel: row.zone_label, seats: row.seats, kind: row.kind, x: row.x, y: row.y, features, price: Number(row.reservation_fee || 0), status };
  });
}

async function createReservation(request, env, context) {
  requireDatabase(env);
  const body = await readBody(request);
  await expireReservations(env, new URLSearchParams({ tzOffset: String(body.tzOffset ?? 0) }));
  const clientRequestId = asText(body.clientRequestId, 80) || id();
  const previous = await env.DB.prepare(`SELECT r.*,t.number AS table_no,t.zone_label FROM reservations r LEFT JOIN cafe_tables t ON t.id = r.table_id WHERE r.client_request_id = ?`).bind(clientRequestId).first();
  if (previous) return { ...mapReservationRow(previous), alreadyProcessed: true };

  const customerName = asText(body.customerName, 80);
  const phone = digitsOnly(body.phone);
  const partySize = Math.max(1, Math.min(10, asInt(body.partySize) || 2));
  const date = asText(body.date, 10);
  const time = asText(body.time, 5);
  const duration = Math.max(30, Math.min(240, asInt(body.duration) || 90));
  const tableId = asText(body.tableId, 40);
  const notes = asText(body.notes, 300);
  if (customerName.length < 2) throw new Error('نام رزروکننده معتبر نیست.');
  if (phone.length < 10 || phone.length > 15) throw new Error('شماره تماس معتبر نیست.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) throw new Error('تاریخ یا ساعت رزرو معتبر نیست.');
  if (date < now().slice(0, 10)) throw new Error('تاریخ رزرو نمی‌تواند در گذشته باشد.');
  if (timeMinutes(time) < 9 * 60 || timeMinutes(time) > 22 * 60) throw new Error('ساعت رزرو باید بین ۰۹:۰۰ تا ۲۲:۰۰ باشد.');
  const table = await env.DB.prepare('SELECT * FROM cafe_tables WHERE id = ? AND active = 1').bind(tableId).first();
  if (!table) throw new Error('میز انتخاب‌شده معتبر یا فعال نیست.');
  if (Number(table.seats) < partySize) throw new Error('ظرفیت میز برای تعداد مهمان کافی نیست.');
  const seats = Array.isArray(body.seats) ? [...new Set(body.seats.map(x => asInt(x)).filter(x => Number.isInteger(x) && x > 0 && x <= Number(table.seats)))].slice(0, partySize) : [];
  if (seats.length !== partySize) throw new Error('برای تمام مهمان‌ها باید صندلی معتبر انتخاب شود.');

  const wantedStart = timeMinutes(time);
  const [existingReservations, activeOrders] = await Promise.all([
    env.DB.prepare("SELECT start_time,duration_minutes FROM reservations WHERE table_id = ? AND reservation_date = ? AND status IN ('pending','confirmed','arrived','seated')")
      .bind(tableId, date).all(),
    env.DB.prepare("SELECT service_time,occupancy_minutes FROM orders WHERE table_id = ? AND service_date = ? AND fulfillment = 'dinein' AND status IN ('received','preparing','ready') AND (payment_status = 'paid' OR payment_method = 'counter' OR (payment_status = 'pending' AND julianday(created_at) >= julianday('now','-10 minutes')))")
      .bind(tableId, date).all()
  ]);
  const reservationConflict = (existingReservations.results || []).some(row => overlaps(wantedStart, duration, timeMinutes(row.start_time), Number(row.duration_minutes || 90)));
  const orderConflict = (activeOrders.results || []).some(row => overlaps(wantedStart, duration, timeMinutes(row.service_time), Number(row.occupancy_minutes || 90)));
  if (reservationConflict || orderConflict) {
    const error = new Error(reservationConflict ? 'این میز در بازه زمانی انتخاب‌شده رزرو است. ساعت یا میز دیگری انتخاب کنید.' : 'این میز در این بازه سفارش فعال دارد. زمان یا میز دیگری انتخاب کنید.');
    error.status = 409;
    throw error;
  }

  const number = `NR-${date.replaceAll('-', '').slice(2)}-${Math.floor(1000 + Math.random() * 9000)}`;
  const reservationId = id();
  const timestamp = now();
  const reservationFee = Number(table.reservation_fee || 0);
  try {
    const inserted = await env.DB.prepare(`INSERT INTO reservations
      (id,number,customer_name,phone,party_size,reservation_date,start_time,duration_minutes,table_id,seat_numbers,reservation_fee,notes,status,source,client_request_id,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .bind(reservationId, number, customerName, phone, partySize, date, time, duration, tableId, seats.join(','), reservationFee, notes, 'confirmed', 'web', clientRequestId, timestamp, timestamp).run();
    if (inserted?.meta && Number(inserted.meta.changes) === 0) {
      const conflict = new Error('ثبت رزرو انجام نشد؛ وضعیت میز تغییر کرده است. نقشه را تازه‌سازی کنید.');
      conflict.status = 409;
      throw conflict;
    }
  } catch (error) {
    const retry = await env.DB.prepare(`SELECT r.*,t.number AS table_no,t.zone_label FROM reservations r LEFT JOIN cafe_tables t ON t.id = r.table_id WHERE r.client_request_id = ?`).bind(clientRequestId).first();
    if (retry) return { ...mapReservationRow(retry), alreadyProcessed: true };
    throw error;
  }

  let tableFeatures = [];
  try { tableFeatures = JSON.parse(table.features_json || '[]'); } catch { /* optional */ }
  const result = { id: reservationId, number, clientRequestId, customerName, phone, partySize, date, time, duration, tableId, tableNo: table.number, zoneLabel: table.zone_label, seatNo: seats.join(','), reservationFee, notes, status: 'confirmed', createdAt: timestamp };
  dispatchTelegram(env, formatReservationTelegram(result, { ...table, features: tableFeatures }), context);
  return result;
}

async function getAdminReservations(env) {
  requireDatabase(env);
  const rows=await env.DB.prepare(`SELECT r.*,t.number AS table_no,t.zone_label FROM reservations r LEFT JOIN cafe_tables t ON t.id=r.table_id ORDER BY r.reservation_date DESC,r.start_time DESC LIMIT 150`).all();
  return (rows.results||[]).map(r=>({id:r.id,number:r.number,customerName:r.customer_name,phone:r.phone,partySize:r.party_size,date:r.reservation_date,time:r.start_time,duration:r.duration_minutes,tableId:r.table_id,tableNo:r.table_no,zoneLabel:r.zone_label,seatNo:r.seat_numbers,reservationFee:Number(r.reservation_fee||0),notes:r.notes||'',status:r.status,createdAt:r.created_at,updatedAt:r.updated_at}));
}
async function updateReservation(env,reservationId,request) {
  requireDatabase(env);
  const body=await readBody(request), status=asText(body.status,24);
  if(!reservationStatuses.has(status)) throw new Error('وضعیت رزرو معتبر نیست.');
  const found=await env.DB.prepare('SELECT number FROM reservations WHERE id = ?').bind(reservationId).first();
  if(!found) throw new Error('رزرو موردنظر پیدا نشد.');
  await env.DB.prepare('UPDATE reservations SET status = ?,updated_at = ? WHERE id = ?').bind(status,now(),reservationId).run();
  return {success:true,status};
}
async function getAdminAnalytics(env) {
  requireDatabase(env);
  const [summary,daily,stations,categories] = await Promise.all([
    env.DB.prepare(`SELECT COUNT(*) AS orders,COALESCE(SUM(CASE WHEN payment_status='paid' THEN total ELSE 0 END),0) AS revenue,COALESCE(AVG(CASE WHEN payment_status='paid' THEN total END),0) AS average_ticket,COALESCE(SUM(CASE WHEN status NOT IN ('served','cancelled') THEN 1 ELSE 0 END),0) AS active_orders FROM orders`).first(),
    env.DB.prepare(`SELECT date(created_at) AS day,COUNT(*) AS orders,COALESCE(SUM(CASE WHEN payment_status='paid' THEN total ELSE 0 END),0) AS revenue FROM orders WHERE created_at >= datetime('now','-7 days') GROUP BY date(created_at) ORDER BY day`).all(),
    env.DB.prepare(`SELECT station,COUNT(*) AS tickets,COALESCE(AVG(estimated_minutes),0) AS avg_minutes,COALESCE(SUM(CASE WHEN status='done' THEN 1 ELSE 0 END),0) AS completed FROM tickets WHERE station IN ('bar','kitchen') GROUP BY station`).all(),
    env.DB.prepare(`SELECT mi.category,mi.category_label,COALESCE(SUM(oi.quantity),0) AS quantity,COALESCE(SUM(oi.line_total),0) AS sales FROM order_items oi JOIN menu_items mi ON mi.id=oi.product_id GROUP BY mi.category,mi.category_label ORDER BY sales DESC LIMIT 8`).all()
  ]);
  return {summary:summary||{},daily:daily.results||[],stations:stations.results||[],categories:categories.results||[]};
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

async function updateOrder(env, orderId, request, context) {
  requireDatabase(env);
  const body = await readBody(request);
  const status = body.status == null ? null : asText(body.status, 24);
  const paymentStatus = body.paymentStatus == null ? null : asText(body.paymentStatus, 24);
  if (status && !statusValues.has(status)) throw new Error('وضعیت سفارش معتبر نیست.');
  if (paymentStatus && !['paid','pending','failed'].includes(paymentStatus)) throw new Error('وضعیت پرداخت معتبر نیست.');
  if (!status && !paymentStatus) throw new Error('هیچ تغییری برای ثبت ارسال نشده است.');
  const row = await env.DB.prepare('SELECT * FROM orders WHERE id = ?').bind(orderId).first();
  if (!row) throw new Error('سفارش پیدا نشد.');
  const timestamp = now();
  const statements = [];
  if (status) statements.push(env.DB.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').bind(status,timestamp,orderId));
  if (paymentStatus) {
    const reference = paymentStatus === 'paid' ? `NOIR-COUNTER-${Date.now().toString().slice(-8)}` : null;
    statements.push(env.DB.prepare('UPDATE orders SET payment_status = ?, payment_reference = COALESCE(?, payment_reference), updated_at = ? WHERE id = ?').bind(paymentStatus,reference,timestamp,orderId));
    if (paymentStatus === 'paid' && row.payment_status !== 'paid') statements.push(env.DB.prepare('INSERT INTO payments (id,order_id,provider,reference,amount,status,created_at) VALUES (?,?,?,?,?,?,?)').bind(id(),orderId,'NOIR_COUNTER',reference,row.total,'paid',timestamp));
  }
  statements.push(env.DB.prepare('INSERT INTO order_events (id,order_id,actor,event_type,message,created_at) VALUES (?,?,?,?,?,?)')
    .bind(id(),orderId,'staff','order_updated',[status?`وضعیت سفارش: ${status}`:'',paymentStatus?`پرداخت: ${paymentStatus}`:''].filter(Boolean).join(' · '),timestamp));
  await env.DB.batch(statements);
  dispatchTelegram(env, `📌 به‌روزرسانی سفارش ${row.number}\n${status?`وضعیت: ${status}`:''} ${paymentStatus?`پرداخت: ${paymentStatus}`:''}`, context);
  return { success:true, status:status || row.status, paymentStatus:paymentStatus || row.payment_status };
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
    else if (statuses.length) orderStatus = 'received';
    if (orderStatus) await env.DB.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').bind(orderStatus, timestamp, ticket.order_id).run();
  }
  await env.DB.prepare('INSERT INTO order_events (id,order_id,actor,event_type,message,created_at) VALUES (?,?,?,?,?,?)')
    .bind(id(), ticket.order_id, 'station', 'ticket_updated', `رسید ${ticket.station} به وضعیت ${status} تغییر کرد.`, timestamp).run();
  return { success: true, status };
}

export default {
  async fetch(request, env, context) {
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
            endpoints: ['/api/health','/api/menu','/api/floorplan','/api/reservations','/api/orders','/api/payments/demo','/api/admin/orders','/api/admin/reservations','/api/admin/analytics']
          }
        });
      }

      if (request.method === 'GET' && path === '/api/health') {
        const base = { service: 'NOIR Café API', version: API_VERSION, mode: 'demo', timestamp: now() };
        try {
          requireDatabase(env);
          const ping = await env.DB.prepare('SELECT 1 AS ok').first();
          if (Number(ping?.ok) !== 1) throw new Error('Database readiness check failed.');
          // Verify the exact columns required by checkout, reservation expiry and live floorplan.
          await Promise.all([
            env.DB.prepare('SELECT service_date, service_time, occupancy_minutes, client_request_id FROM orders LIMIT 0').all(),
            env.DB.prepare('SELECT client_request_id, reservation_date, start_time, duration_minutes FROM reservations LIMIT 0').all(),
            env.DB.prepare('SELECT id, number, seats, active, features_json FROM cafe_tables LIMIT 0').all(),
            env.DB.prepare('SELECT id, order_id, station, status FROM tickets LIMIT 0').all()
          ]);
          return reply(request, env, {
            success: true,
            data: { ...base, status: 'ok', database: 'connected', schema: 'ready', databaseConfigured: true }
          });
        } catch (healthError) {
          console.error('NOIR database/schema readiness check failed:', healthError?.message || healthError);
          return reply(request, env, {
            success: false,
            error: 'API is running, but the D1 schema is incomplete or unavailable. Apply migrations 0001–0006.',
            data: { ...base, status: 'degraded', database: env.DB ? 'schema_or_connection_error' : 'unavailable', schema: 'not_ready', databaseConfigured: Boolean(env.DB) }
          }, 503);
        }
      }

      if (request.method === 'GET' && path === '/api/menu') {
        requireDatabase(env);
        const rows = await env.DB.prepare('SELECT id,name,name_en,category,category_label,description,price,image,badge,station,prep_minutes,available FROM menu_items WHERE available = 1 ORDER BY sort_order').all();
        return reply(request, env, { success: true, data: (rows.results || []).map(mapMenuRow) });
      }

      if (request.method === 'GET' && path === '/api/floorplan') {
        const tables = await getFloorplan(env,url.searchParams);
        return reply(request,env,{success:true,data:tables});
      }

      if (request.method === 'POST' && path === '/api/reservations') {
        if (!consumeRateLimit(request, 'reservations', 8)) return fail(request, env, 'تعداد درخواست‌های رزرو زیاد است؛ کمی بعد دوباره تلاش کنید.', 429);
        const reservation = await createReservation(request,env,context);
        return reply(request,env,{success:true,data:reservation},reservation.alreadyProcessed ? 200 : 201);
      }

      if (request.method === 'POST' && path === '/api/orders') {
        if (!consumeRateLimit(request, 'orders', 10)) return fail(request, env, 'تعداد درخواست‌های سفارش زیاد است؛ کمی بعد دوباره تلاش کنید.', 429);
        const order = await createOrder(request, env, context);
        return reply(request, env, { success: true, data: order }, order.alreadyProcessed ? 200 : 201);
      }

      if (request.method === 'POST' && path === '/api/payments/demo') {
        const payment = await demoPayment(request, env, context);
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

      if (path === '/api/admin/reservations' && request.method === 'GET') {
        if (!requireAdmin(request,env)) return fail(request,env,'کلید مدیریت صحیح نیست یا تعریف نشده است.',401);
        return reply(request,env,{success:true,data:await getAdminReservations(env)});
      }

      if (path === '/api/admin/analytics' && request.method === 'GET') {
        if (!requireAdmin(request,env)) return fail(request,env,'کلید مدیریت صحیح نیست یا تعریف نشده است.',401);
        return reply(request,env,{success:true,data:await getAdminAnalytics(env)});
      }

      const reservationMatch=path.match(/^\/api\/admin\/reservations\/([^/]+)$/);
      if (reservationMatch && request.method === 'PATCH') {
        if (!requireAdmin(request,env)) return fail(request,env,'دسترسی مدیریت مجاز نیست.',401);
        return reply(request,env,{success:true,data:await updateReservation(env,decodeURIComponent(reservationMatch[1]),request)});
      }

      const orderMatch = path.match(/^\/api\/admin\/orders\/([^/]+)$/);
      if (orderMatch && request.method === 'PATCH') {
        if (!requireAdmin(request, env)) return fail(request, env, 'دسترسی مدیریت مجاز نیست.', 401);
        const result = await updateOrder(env, decodeURIComponent(orderMatch[1]), request, context);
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
      const schemaOrBindingError = /no such (?:table|column)|D1_ERROR|SQLITE_ERROR|database binding is missing|schema.*(?:missing|incomplete)|no database/i.test(message);
      const status = error?.status || (schemaOrBindingError || /missing|Configure/.test(message) ? 503 : 400);
      return fail(request, env, message, status);
    }
  }
};
