(() => {
  'use strict';
  const CFG = window.NOIR_CONFIG || {};
  const API = String(CFG.API_BASE_URL || '').replace(/\/$/, '');
  const TIMEOUT = Math.max(1200, Number(CFG.API_TIMEOUT_MS) || 5200);
  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const fa = value => new Intl.NumberFormat('fa-IR').format(Number(value || 0));
  const STORAGE = { reservations: 'noir-reservations-v2', orders: 'noir-cafe-orders-v1' };
  let currentTables = (window.NOIR_TABLES || []).map(table => ({ ...table, status: 'available' }));
  let selectedTable = null;
  let selectedSeat = 1;
  let activeZone = 'all';
  let refreshSequence = 0;

  function readLocal(key) {
    try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; }
    catch { return []; }
  }
  function localReservations() { return readLocal(STORAGE.reservations); }
  function localOrders() { return readLocal(STORAGE.orders); }
  function writeLocalReservation(row) {
    const rows = localReservations(); rows.unshift(row);
    try { localStorage.setItem(STORAGE.reservations, JSON.stringify(rows)); } catch { /* private mode */ }
  }
  function todayISO() { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
  function dateMinutes(value) {
    const [hour, minute] = String(value || '00:00').split(':').map(Number);
    return (hour || 0) * 60 + (minute || 0);
  }
  function overlaps(aStart, aDuration, bStart, bDuration) {
    return aStart < bStart + bDuration && aStart + aDuration > bStart;
  }
  function localTableAvailability(table, date, time, duration, party) {
    if (Number(table.seats) < Number(party)) return 'unavailable';
    const start = dateMinutes(time);
    const reservationConflict = localReservations().some(row => {
      if (row.tableId !== table.id || row.date !== date || ['cancelled','completed','no_show'].includes(row.status)) return false;
      return overlaps(start, duration, dateMinutes(row.time), Number(row.duration || 90));
    });
    if (reservationConflict) return 'reserved';
    const activeOrder = localOrders().some(order => {
      if (order.tableId !== table.id || order.fulfillment !== 'dinein' || !['received','preparing','ready'].includes(order.status)) return false;
      const orderDate = order.serviceDate || order.service_date || '';
      const orderTime = order.serviceTime || order.service_time || '';
      if (orderDate && orderTime) return orderDate === date && overlaps(start, duration, dateMinutes(orderTime), Number(order.occupancyMinutes || order.occupancy_minutes || 90));
      // Legacy local orders are compared by their actual creation time, not a blanket two-hour lock.
      const created = new Date(order.createdAt || order.created_at || 0);
      if (!Number.isFinite(created.getTime())) return false;
      const createdDate = `${created.getFullYear()}-${String(created.getMonth()+1).padStart(2,'0')}-${String(created.getDate()).padStart(2,'0')}`;
      if (createdDate !== date) return false;
      return overlaps(start, duration, created.getHours() * 60 + created.getMinutes(), Number(order.occupancyMinutes || 90));
    });
    return activeOrder ? 'occupied' : 'available';
  }
  function localTables(params = {}) {
    const date = params.date || todayISO();
    const time = params.time || '18:00';
    const party = Number(params.party || 2);
    const duration = Number(params.duration || 90);
    return (window.NOIR_TABLES || []).map(table => ({
      ...table,
      price: Number(table.price ?? table.reservationFee ?? 0),
      status: localTableAvailability(table, date, time, duration, party)
    }));
  }
  async function request(path, options = {}) {
    if (!API) throw new Error('API is not configured');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT);
    try {
      const response = await fetch(`${API}${path}`, {
        ...options,
        signal: controller.signal,
        mode: 'cors',
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || body.success === false) {
        const error = new Error(body.error || `API ${response.status}`);
        error.status = response.status;
        throw error;
      }
      return body.data ?? body;
    } catch (error) {
      if (error.name === 'AbortError') {
        const timeoutError = new Error('زمان پاسخ سرور تمام شد؛ نقشه محلی نمایش داده می‌شود.');
        timeoutError.code = 'API_TIMEOUT';
        throw timeoutError;
      }
      throw error;
    } finally { clearTimeout(timer); }
  }
  function canFallback(error) {
    return !error?.status || error.status >= 500 || error.status === 404 || error.status === 408 || error.status === 429 || (CFG.DEMO_MODE === true && ((error.status === 401 || error.status === 403) || (error.status===400 && /میز معتبر|میز انتخاب‌شده/.test(error.message||''))));
  }
  async function getTables(params = {}) {
    const query = new URLSearchParams({
      date: params.date || todayISO(),
      time: params.time || '18:00',
      party: String(Math.max(1, Number(params.party || 2))),
      duration: String(Math.max(30, Number(params.duration || 90))),
      tzOffset: String(-new Date().getTimezoneOffset())
    });
    const fallback = localTables(params);
    if (!API) return fallback;
    try {
      const rows = await request(`/api/floorplan?${query}`);
      if (!Array.isArray(rows) || !rows.length) return fallback;
      const localById = new Map(fallback.map(row => [row.id, row]));
      return rows.map(row => {
        const local = localById.get(row.id) || {};
        return {
          ...local, ...row,
          id: String(row.id || local.id || ''),
          number: String(row.number || local.number || row.id || ''),
          seats: Number(row.seats ?? local.seats ?? 1),
          x: Number(row.x ?? local.x ?? 50),
          y: Number(row.y ?? local.y ?? 50),
          price: Number(row.price ?? row.reservationFee ?? local.price ?? 0),
          features: Array.isArray(row.features) ? row.features : (local.features || []),
          status: (() => {
            const remoteStatus = ['available','reserved','occupied','unavailable'].includes(row.status) ? row.status : 'available';
            // Offline/local reservations and orders on this browser must not be hidden by a stale server response.
            if (remoteStatus === 'available' && local.status && local.status !== 'available') return local.status;
            return remoteStatus;
          })()
        };
      });
    } catch (error) {
      console.info('[NOIR floorplan] using local demo map:', error.message);
      return fallback;
    }
  }
  const typeIcon = kind => ({ aquarium: '◉', window: '▱', terrace: '☼', vip: '✦', bar: '☕' }[kind] || '◌');
  const statusLabel = status => ({ available: 'آزاد', reserved: 'رزرو شده', occupied: 'در حال سرو', unavailable: 'ظرفیت ناکافی' }[status] || 'آزاد');
  function assignedSeats(table, party, start = selectedSeat) {
    const count = Math.min(Math.max(1, Number(party || 1)), Number(table?.seats || 1));
    return Array.from({ length: count }, (_, index) => ((start - 1 + index) % Number(table.seats)) + 1);
  }
  function tableNode(table, party) {
    const selected = selectedTable?.id === table.id;
    const disabled = table.status !== 'available';
    const seats = assignedSeats(table, party);
    const seatDots = Array.from({ length: Math.min(Number(table.seats || 1), 6) }, (_, i) => `<i class="seat-dot seat-${i + 1} ${seats.includes(i + 1) ? 'is-assigned' : ''}"></i>`).join('');
    return `<button class="table-node ${esc(table.kind)} ${selected ? 'is-selected' : ''} status-${esc(table.status || 'available')}" type="button" data-table-id="${esc(table.id)}" ${disabled ? 'disabled' : ''} style="--tx:${Number(table.x) || 50}%;--ty:${Number(table.y) || 50}%" aria-label="میز ${esc(table.number)}، ${fa(table.seats)} نفر، ${statusLabel(table.status)}"><span class="table-seats">${seatDots}</span><span class="table-icon">${typeIcon(table.kind)}</span><b>${esc(table.number)}</b><small>${fa(table.seats)} نفر</small></button>`;
  }
  function resolveRoot(target) {
    if (target && typeof target === 'object' && 'innerHTML' in target) return target;
    if (typeof target !== 'string') return null;
    const selector = target.trim();
    if (!selector) return null;
    if (selector.startsWith('#')) return document.getElementById(selector.slice(1));
    return document.getElementById(selector) || document.querySelector?.(selector) || null;
  }
  function render(target, options = {}) {
    const root = resolveRoot(target);
    if (!root) return;
    const tables = options.tables || currentTables || localTables(options);
    const zones = window.NOIR_ZONES || [];
    const party = Math.max(1, Number(options.party || 2));
    const filtered = activeZone === 'all' ? tables : tables.filter(table => table.zone === activeZone);
    const chosen = selectedTable ? tables.find(table => table.id === selectedTable.id) || selectedTable : null;
    root.innerHTML = `<div class="floorplan-shell">
      <div class="floorplan-toolbar"><div><span class="floor-eyebrow">NOIR FLOOR EXPERIENCE</span><h3>فضای دلخواهت را انتخاب کن</h3><p>میزهای روشن آزاد هستند؛ بعد از انتخاب میز، صندلی‌ها را مشخص کن.</p></div><div class="floor-legend"><span><i class="legend-dot available"></i> آزاد</span><span><i class="legend-dot reserved"></i> رزرو</span><span><i class="legend-dot occupied"></i> در حال سرو</span><span><i class="legend-dot selected"></i> انتخاب</span></div></div>
      <div class="zone-tabs">${zones.map(zone => `<button type="button" data-zone="${esc(zone.id)}" class="zone-tab ${activeZone === zone.id ? 'is-active' : ''}"><b>${esc(zone.label)}</b><small>${esc(zone.description)}</small></button>`).join('')}</div>
      <div class="floorplan-body"><div class="floorplan-map" role="group" aria-label="نقشه گرافیکی سالن NOIR"><div class="map-top-label">NOIR CAFÉ · FLOOR 01</div><div class="map-entrance">ورودی / پذیرش</div><div class="map-bar">بار قهوه <span>BAR</span></div><div class="map-aquarium">آکواریوم سرتاسری</div><div class="map-window">نمای پنجره و شهر</div><div class="map-terrace-label">تراس روباز</div><div class="map-vip-label">لانژ خصوصی VIP</div><div class="map-stage">${filtered.map(table => tableNode(table, party)).join('')}</div><div class="map-walkway">مسیر رفت‌وآمد</div></div>
      <aside class="table-details"><div class="table-details-head"><span>TABLE SELECTION</span><b>${chosen ? esc(chosen.number) : '—'}</b></div>${chosen ? `<div class="selected-table-visual ${esc(chosen.kind)}"><span>${typeIcon(chosen.kind)}</span><b>میز ${esc(chosen.number)}</b><small>${esc(chosen.zoneLabel)}</small></div><div class="table-feature-list">${(chosen.features || []).map(feature => `<span>✦ ${esc(feature)}</span>`).join('')}</div><div class="seat-picker-head"><b>صندلی شروع</b><small>${fa(party)} صندلی از ${fa(chosen.seats)} ظرفیت</small></div><div class="seat-picker">${Array.from({ length: Number(chosen.seats) }, (_, i) => `<button type="button" data-seat="${i + 1}" class="seat-choice ${assignedSeats(chosen, party).includes(i + 1) ? 'is-selected' : ''}">S${fa(i + 1)}</button>`).join('')}</div><div class="assigned-seat-caption">صندلی‌های تخصیص‌یافته: <b>${assignedSeats(chosen, party).map(fa).join('، ')}</b></div><div class="table-extra">${Number(chosen.price || 0) ? `هزینه خدمات این فضا: <b>${fa(chosen.price)} تومان</b>` : 'بدون هزینه رزرو ویژه'}</div><button class="button button-primary floor-confirm" type="button" data-confirm-floor>تأیید میز و صندلی <span>←</span></button>` : `<div class="table-empty"><span>⌖</span><b>یک میز را انتخاب کن</b><small>با لمس میز آزاد، ظرفیت، امکانات و صندلی‌های آن نمایش داده می‌شود.</small></div>`}</aside></div>
      <div class="floorplan-mobile-list">${filtered.map(table => `<button type="button" class="table-list-row ${chosen?.id === table.id ? 'is-selected' : ''}" data-table-id="${esc(table.id)}" ${table.status !== 'available' ? 'disabled' : ''}><span class="table-list-icon">${typeIcon(table.kind)}</span><span><b>${esc(table.number)} · ${esc(table.zoneLabel)}</b><small>${fa(table.seats)} نفر · ${(table.features || []).map(esc).join(' · ')}</small></span><em class="status-${esc(table.status || 'available')}">${statusLabel(table.status)}</em></button>`).join('')}</div>
    </div>`;
    root.querySelectorAll('[data-zone]').forEach(button => button.addEventListener('click', () => { activeZone = button.dataset.zone; render(root, { ...options, tables }); }));
    root.querySelectorAll('[data-table-id]').forEach(button => button.addEventListener('click', () => {
      const table = tables.find(row => row.id === button.dataset.tableId);
      if (table && table.status === 'available') { selectedTable = table; selectedSeat = Math.min(selectedSeat, Number(table.seats) || 1); render(root, { ...options, tables }); }
    }));
    root.querySelectorAll('[data-seat]').forEach(button => button.addEventListener('click', () => { selectedSeat = Number(button.dataset.seat); render(root, { ...options, tables }); }));
    const confirm = root.querySelector('[data-confirm-floor]');
    if (confirm) confirm.addEventListener('click', () => {
      if (!selectedTable) return;
      const seats = assignedSeats(selectedTable, party);
      if (seats.length !== party) return;
      options.onConfirm?.(selectedTable, selectedSeat, seats);
    });
  }
  async function refresh(target, options = {}) {
    const sequence = ++refreshSequence;
    const params = {
      date: options.date || todayISO(),
      time: options.time || '18:00',
      party: Number(options.party || 2),
      duration: Number(options.duration || 90)
    };
    const root = resolveRoot(target);
    currentTables = localTables(params);
    if (selectedTable) selectedTable = currentTables.find(table => table.id === selectedTable.id && table.status === 'available') || null;
    render(root, { ...options, ...params, tables: currentTables });
    const remote = await getTables(params);
    if (sequence !== refreshSequence) return currentTables;
    if (remote.length) {
      currentTables = remote;
      if (selectedTable) selectedTable = currentTables.find(table => table.id === selectedTable.id && table.status === 'available') || null;
      render(root, { ...options, ...params, tables: currentTables });
    }
    return currentTables;
  }
  function requestId() { return globalThis.crypto?.randomUUID?.() || `noir-res-${Date.now()}-${Math.random().toString(36).slice(2,10)}`; }
  async function createReservation(payload) {
    const normalized = { ...payload, tzOffset: -new Date().getTimezoneOffset(), clientRequestId: payload.clientRequestId || requestId(), partySize: Number(payload.partySize || 2), duration: Number(payload.duration || 90) };
    if (API) {
      try { return await request('/api/reservations', { method: 'POST', body: JSON.stringify(normalized) }); }
      catch (error) { if (!canFallback(error)) throw error; console.warn('[NOIR] reservation stored locally:', error.message); }
    }
    const table = (window.NOIR_TABLES || []).find(row => row.id === normalized.tableId);
    if (!table) throw new Error('میز انتخاب‌شده معتبر نیست.');
    if (Number(table.seats) < normalized.partySize) throw new Error('ظرفیت میز برای تعداد مهمان کافی نیست.');
    if (localTableAvailability(table, normalized.date, normalized.time, normalized.duration, normalized.partySize) !== 'available') throw new Error('این میز در ساعت انتخاب‌شده رزرو یا اشغال است.');
    const seats = Array.isArray(normalized.seats) ? [...new Set(normalized.seats.map(Number).filter(n => n >= 1 && n <= table.seats))] : [];
    if (seats.length < normalized.partySize) throw new Error('برای تمام مهمان‌ها باید صندلی معتبر انتخاب شود.');
    const row = {
      id: `local-${Date.now()}`, number: `NR-${Date.now().toString().slice(-8)}`,
      customerName: normalized.customerName, phone: normalized.phone, partySize: normalized.partySize,
      date: normalized.date, time: normalized.time, duration: normalized.duration, tableId: normalized.tableId, clientRequestId: normalized.clientRequestId,
      tableNo: table.number, seatNo: seats.join(','), reservationFee: Number(table.price || 0),
      notes: normalized.notes || '', status: 'confirmed', createdAt: new Date().toISOString(), demo: true
    };
    writeLocalReservation(row);
    return row;
  }
  window.NOIRFloorplan = {
    render, refresh, getTables, createReservation, resolveRoot,
    getSelection: () => ({ table: selectedTable, seat: selectedSeat }),
    setSelection: (tableId, seat = 1) => { selectedTable = (window.NOIR_TABLES || []).find(table => table.id === tableId) || null; selectedSeat = Number(seat) || 1; },
    clear: () => { selectedTable = null; selectedSeat = 1; activeZone = 'all'; },
    localReservations, request, statusLabel, localTables
  };
})();
