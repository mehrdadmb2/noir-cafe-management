(() => {
  'use strict';
  const CFG = window.NOIR_CONFIG || {};
  const API = String(CFG.API_BASE_URL || '').replace(/\/$/, '');
  const $ = (s, r=document) => r.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fa = n => new Intl.NumberFormat('fa-IR').format(Number(n || 0));
  const localKey = 'noir-reservations-v2';
  let currentTables = window.NOIR_TABLES || [];
  let selectedTable = null;
  let selectedSeat = 1;
  let activeZone = 'all';

  async function request(path, options={}) {
    if (!API) throw new Error('API is not configured');
    const response = await fetch(`${API}${path}`, { ...options, headers: { 'Content-Type':'application/json', ...(options.headers || {}) }, mode:'cors' });
    const body = await response.json().catch(() => ({}));
    if (!response.ok || body.success === false) { const error = new Error(body.error || `API ${response.status}`); error.status = response.status; throw error; }
    return body.data ?? body;
  }
  function localReservations() { try { return JSON.parse(localStorage.getItem(localKey) || '[]'); } catch { return []; } }
  function saveLocalReservation(row) { const rows = localReservations(); rows.unshift(row); localStorage.setItem(localKey, JSON.stringify(rows)); }
  function localStatus(table, date, time, duration=90) {
    const start = Number(String(time || '12:00').slice(0,2))*60 + Number(String(time || '12:00').slice(3,5));
    const end = start + duration;
    const conflict = localReservations().find(r => r.tableId === table.id && r.date === date && !['cancelled','completed'].includes(r.status) && (() => {
      const a=Number(r.time.slice(0,2))*60+Number(r.time.slice(3,5)), b=a+(r.duration||90);
      return start < b && end > a;
    })());
    return conflict ? 'reserved' : 'available';
  }
  async function getTables({date, time, party=2, duration=90}={}) {
    const d = date || new Date().toISOString().slice(0,10), t = time || '18:00';
    try {
      if (API) {
        const rows = await request(`/api/floorplan?date=${encodeURIComponent(d)}&time=${encodeURIComponent(t)}&party=${party}&duration=${duration}`);
        if (Array.isArray(rows) && rows.length) return rows;
      }
    } catch (err) { console.info('NOIR floorplan: using local demo availability', err.message); }
    return (window.NOIR_TABLES || []).map(table => ({...table, status: table.seats < Number(party) ? 'unavailable' : localStatus(table,d,t,duration)}));
  }
  const zoneMeta = (window.NOIR_ZONES || []).reduce((m, z) => (m[z.id]=z,m), {});
  function statusLabel(s) { return ({available:'آزاد',reserved:'رزرو شده',occupied:'اشغال',unavailable:'ظرفیت ناکافی'})[s] || 'آزاد'; }
  function tableNode(table) {
    const selected = selectedTable?.id === table.id;
    const typeIcon = ({aquarium:'◉',window:'▱',terrace:'☼',vip:'✦',bar:'☕'})[table.kind] || '◌';
    const seatDots = Array.from({length:Math.min(table.seats,6)},(_,i)=>`<i class="seat-dot seat-${i+1}"></i>`).join('');
    return `<button class="table-node ${esc(table.kind)} ${selected?'is-selected':''} status-${esc(table.status||'available')}" type="button" data-table-id="${esc(table.id)}" ${table.status!=='available'?'disabled':''} style="--tx:${Number(table.x)||50}%;--ty:${Number(table.y)||50}%" aria-label="میز ${esc(table.number)}، ${fa(table.seats)} نفر، ${statusLabel(table.status)}"><span class="table-seats">${seatDots}</span><span class="table-icon">${typeIcon}</span><b>${esc(table.number)}</b><small>${fa(table.seats)} نفر</small></button>`;
  }
  function render(target, opts={}) {
    const root = typeof target === 'string' ? document.getElementById(target) : target;
    if (!root) return;
    const tables = opts.tables || currentTables;
    const zones = window.NOIR_ZONES || [];
    const filtered = activeZone==='all' ? tables : tables.filter(t=>t.zone===activeZone);
    root.innerHTML = `<div class="floorplan-shell">
      <div class="floorplan-toolbar"><div><span class="floor-eyebrow">NOIR FLOOR EXPERIENCE</span><h3>فضای دلخواهت را انتخاب کن</h3><p>روی یک میز آزاد بزن، سپس صندلی را مشخص کن.</p></div><div class="floor-legend"><span><i class="legend-dot available"></i> آزاد</span><span><i class="legend-dot reserved"></i> رزرو</span><span><i class="legend-dot selected"></i> انتخاب</span></div></div>
      <div class="zone-tabs">${zones.map(z=>`<button type="button" data-zone="${esc(z.id)}" class="zone-tab ${activeZone===z.id?'is-active':''}"><b>${esc(z.label)}</b><small>${esc(z.description)}</small></button>`).join('')}</div>
      <div class="floorplan-body"><div class="floorplan-map"><div class="map-top-label">NOIR CAFÉ · FLOOR 01</div><div class="map-entrance">ورودی / پذیرش</div><div class="map-bar">بار قهوه <span>BAR</span></div><div class="map-aquarium">آکواریوم سرتاسری</div><div class="map-window">نمای پنجره و شهر</div><div class="map-terrace-label">تراس روباز</div><div class="map-vip-label">لانژ خصوصی VIP</div><div class="map-stage">${filtered.map(tableNode).join('')}</div><div class="map-walkway">مسیر رفت‌وآمد</div></div>
      <aside class="table-details"><div class="table-details-head"><span>TABLE SELECTION</span><b>${selectedTable?esc(selectedTable.number):'—'}</b></div>${selectedTable?`<div class="selected-table-visual ${esc(selectedTable.kind)}"><span>${({aquarium:'◉',window:'▱',terrace:'☼',vip:'✦',bar:'☕'})[selectedTable.kind]||'◌'}</span><b>میز ${esc(selectedTable.number)}</b><small>${esc(selectedTable.zoneLabel)}</small></div><div class="table-feature-list">${(selectedTable.features||[]).map(f=>`<span>✦ ${esc(f)}</span>`).join('')}</div><div class="seat-picker-head"><b>صندلی شروع</b><small>${fa(opts.party||1)} صندلی از ${fa(selectedTable.seats)} ظرفیت</small></div><div class="seat-picker">${Array.from({length:selectedTable.seats},(_,i)=>{const assigned=Array.from({length:Math.min(Number(opts.party||1),selectedTable.seats)},(_,j)=>((selectedSeat-1+j)%selectedTable.seats)+1);return `<button type="button" data-seat="${i+1}" class="seat-choice ${assigned.includes(i+1)?'is-selected':''}">S${fa(i+1)}</button>`}).join('')}</div><div class="assigned-seat-caption">صندلی‌های تخصیص‌یافته: <b>${Array.from({length:Math.min(Number(opts.party||1),selectedTable.seats)},(_,i)=>((selectedSeat-1+i)%selectedTable.seats)+1).map(fa).join('، ')}</b></div><div class="table-extra">${selectedTable.price?`هزینه رزرو ویژه: <b>${fa(selectedTable.price)} تومان</b>`:'بدون هزینه رزرو'}</div><button class="button button-primary floor-confirm" type="button" data-confirm-floor>تأیید ${opts.mode==='reservation'?'میز رزرو':'میز و صندلی'} <span>←</span></button>`:`<div class="table-empty"><span>⌖</span><b>هنوز میزی انتخاب نشده</b><small>برای مشاهده ظرفیت و شماره صندلی، یکی از میزهای روشن روی نقشه را لمس کن.</small></div>`}</aside></div>
      <div class="floorplan-mobile-list">${filtered.map(t=>`<button type="button" class="table-list-row ${selectedTable?.id===t.id?'is-selected':''}" data-table-id="${esc(t.id)}" ${t.status!=='available'?'disabled':''}><span class="table-list-icon">${({aquarium:'◉',window:'▱',terrace:'☼',vip:'✦',bar:'☕'})[t.kind]||'◌'}</span><span><b>${esc(t.number)} · ${esc(t.zoneLabel)}</b><small>${fa(t.seats)} نفر · ${(t.features||[]).map(esc).join(' · ')}</small></span><em class="status-${esc(t.status||'available')}">${statusLabel(t.status)}</em></button>`).join('')}</div>
    </div>`;
    root.querySelectorAll('[data-zone]').forEach(btn=>btn.addEventListener('click',()=>{activeZone=btn.dataset.zone;render(root,opts);}));
    root.querySelectorAll('[data-table-id]').forEach(btn=>btn.addEventListener('click',()=>{const found=tables.find(t=>t.id===btn.dataset.tableId);if(found&&found.status==='available'){selectedTable=found;selectedSeat=Math.min(selectedSeat,found.seats);render(root,opts);}}));
    root.querySelectorAll('[data-seat]').forEach(btn=>btn.addEventListener('click',()=>{selectedSeat=Number(btn.dataset.seat);render(root,opts);}));
    const confirm=root.querySelector('[data-confirm-floor]');
    if (confirm) confirm.addEventListener('click',()=>{const seats=Array.from({length:Math.min(Number(opts.party||1),selectedTable.seats)},(_,i)=>((selectedSeat-1+i)%selectedTable.seats)+1);opts.onConfirm?.(selectedTable,selectedSeat,seats);});
  }
  async function refresh(root, opts={}) {
    const params = { date: opts.date || new Date().toISOString().slice(0,10), time: opts.time || '18:00', party: Number(opts.party || 2), duration: Number(opts.duration || 90) };
    currentTables = await getTables(params);
    if (selectedTable) selectedTable = currentTables.find(t=>t.id===selectedTable.id && t.status==='available') || null;
    render(root,{...opts,tables:currentTables});
    return currentTables;
  }
  async function createReservation(payload) {
    const normalized = { ...payload, partySize:Number(payload.partySize||2), duration:Number(payload.duration||90) };
    try {
      if (API) return await request('/api/reservations',{method:'POST',body:JSON.stringify(normalized)});
    } catch (err) { if (err.status === 409) throw err; console.warn('NOIR reservation API unavailable; saving demo reservation locally:',err.message); }
    const table=(window.NOIR_TABLES||[]).find(t=>t.id===normalized.tableId);
    if (!table) throw new Error('میز انتخاب‌شده معتبر نیست.');
    if (table.seats < normalized.partySize) throw new Error('ظرفیت میز برای تعداد مهمان کافی نیست.');
    if (localStatus(table,normalized.date,normalized.time,normalized.duration)!=='available') throw new Error('این میز در ساعت انتخاب‌شده رزرو شده است.');
    const row={id:`local-${Date.now()}`,number:`NR-${Date.now().toString().slice(-8)}`,customerName:normalized.customerName,phone:normalized.phone,partySize:normalized.partySize,date:normalized.date,time:normalized.time,duration:normalized.duration,tableId:normalized.tableId,tableNo:table.number,seatNo:normalized.seats?.join(',')||'1',reservationFee:Number(table.price||0),notes:normalized.notes||'',status:'confirmed',createdAt:new Date().toISOString(),demo:true};
    saveLocalReservation(row); return row;
  }
  window.NOIRFloorplan = {
    render, refresh, getTables, createReservation,
    getSelection:()=>({table:selectedTable,seat:selectedSeat}),
    setSelection:(tableId,seat=1)=>{selectedTable=(window.NOIR_TABLES||[]).find(t=>t.id===tableId)||null;selectedSeat=seat;},
    clear:()=>{selectedTable=null;selectedSeat=1;activeZone='all';},
    localReservations, request, statusLabel
  };
})();
