(() => {
  'use strict';

  const CONFIG = window.NOIR_CONFIG || {};
  const MENU = Array.isArray(window.NOIR_MENU) ? window.NOIR_MENU : [];
  const API_BASE = String(CONFIG.API_BASE_URL || '').replace(/\/$/, '');
  const STORAGE = {
    cart: 'noir-cafe-cart-v1', orders: 'noir-cafe-orders-v1', favorites: 'noir-cafe-favorites-v1', paymentOverrides: 'noir-payment-overrides-v1'
  };
  const API_TIMEOUT = Math.max(1500, Number(CONFIG.API_TIMEOUT_MS) || 5200);
  const DEMO_MODE = CONFIG.DEMO_MODE === true;
  const STATUS = {
    received: {label:'ثبت شده', color:'new'}, preparing:{label:'در حال آماده‌سازی',color:'work'}, ready:{label:'آماده تحویل',color:'ready'}, served:{label:'تحویل داده شد',color:'done'}, cancelled:{label:'لغو شده',color:'cancel'}
  };
  const TICKET_STATUS = {queued:'در صف',in_progress:'در حال انجام',done:'انجام شد'};
  const STATION = {customer:'نسخه مشتری',cashier:'صندوق',bar:'بار قهوه',kitchen:'آشپزخانه'};
  const EXTRA_OPTIONS = [
    {id:'extra-shot',label:'شات اضافه',price:25000},
    {id:'vanilla',label:'سیروپ وانیل',price:18000},
    {id:'whipped',label:'خامه',price:15000},
    {id:'caramel',label:'سیروپ کارامل',price:20000},
    {id:'cinnamon',label:'دارچین',price:8000},
    {id:'chocolate',label:'سس شکلات',price:18000}
  ];
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));
  const money = value => `${new Intl.NumberFormat('fa-IR').format(Math.max(0, Math.round(Number(value)||0)))} تومان`;
  const digits = value => String(value ?? '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const uid = () => (window.crypto?.randomUUID ? crypto.randomUUID() : `n${Date.now().toString(36)}${Math.random().toString(36).slice(2,9)}`);
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const safeJSON = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; } };
  const writeJSON = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { console.warn('Local storage unavailable', error); } };
  const readSession = key => { try { return sessionStorage.getItem(key) || ''; } catch { return ''; } };
  const writeSession = (key, value) => { try { sessionStorage.setItem(key, value); } catch (error) { console.warn('Session storage unavailable', error); } };
  const clearSession = key => { try { sessionStorage.removeItem(key); } catch (error) { console.warn('Session storage unavailable', error); } };
  let modalZIndex = 150;
  const state = {
    category:'all', search:'', cart:safeJSON(STORAGE.cart,[]), favorites:new Set(safeJSON(STORAGE.favorites,[])),
    orders:safeJSON(STORAGE.orders,[]), currentProduct:null, currentOrder:null, activeTicket:'customer',
    activeAdminFilter:'all', adminOrders:[], adminKey:readSession('noir-admin-key'), pendingOrder:null, checkoutBusy:false
  };

  function ensureToastRegion() {
    let region = $('#toastRegion');
    if (region) return region;
    if (!document.body) return null;
    region = document.createElement('div');
    region.id = 'toastRegion';
    region.className = 'toast-region';
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-atomic', 'false');
    document.body.appendChild(region);
    return region;
  }

  function showToast(message, type='') {
    // Keep checkout/payment flows resilient even if a page template omits the
    // toast mount point. Never let a notification UI failure abort an order.
    const region = ensureToastRegion();
    if (!region) {
      console.warn('[NOIR] Toast region is unavailable:', message);
      return;
    }
    const node = document.createElement('div');
    node.className = `toast ${type}`;
    node.textContent = String(message ?? '');
    region.appendChild(node);
    window.setTimeout(() => {
      if (!node.isConnected) return;
      node.style.opacity='0';
      node.style.transform='translateY(8px)';
      window.setTimeout(() => node.remove(), 250);
    }, 3300);
  }

  async function apiRequest(path, options={}) {
    if (!API_BASE) throw new Error('اتصال به سرور فعال نیست.');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), API_TIMEOUT);
    const headers = {'Content-Type':'application/json', ...(options.headers || {})};
    try {
      const response = await fetch(`${API_BASE}${path}`, { ...options, headers, signal:controller.signal, mode:'cors', cache:'no-store' });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || body.success === false) {
        const error = new Error(body.error || `خطای سرور (${response.status})`);
        error.status = response.status;
        throw error;
      }
      return body.data ?? body;
    } catch (error) {
      if (error.name === 'AbortError') { const e = new Error('سرور در زمان مقرر پاسخ نداد.'); e.code='API_TIMEOUT'; throw e; }
      throw error;
    } finally { clearTimeout(timeout); }
  }
  function canUseLocalDemo(error) {
    const schemaOutOfDate = /no such (?:table|column)|D1_ERROR|SQLITE_ERROR|schema.*(?:missing|incomplete)|database binding is missing/i.test(error?.message || '');
    return CONFIG.LOCAL_DEMO_FALLBACK !== false && (
      !error?.status || error.status >= 500 || [404,408,429].includes(error.status) ||
      (DEMO_MODE && (schemaOutOfDate || [401,403].includes(error.status) ||
        (error.status===400 && /میز انتخاب‌شده معتبر|محصول معتبر نیست/.test(error.message||'')))) ||
      error.code === 'API_TIMEOUT' || error.name === 'TypeError'
    );
  }
  async function apiRequestRetry(path, options={}) {
    try { return await apiRequest(path, options); }
    catch (error) {
      const retryable = error.code === 'API_TIMEOUT' || error.name === 'TypeError' || (error.status >= 500);
      if (!retryable) throw error;
      await new Promise(resolve => setTimeout(resolve, 220));
      return await apiRequest(path, options);
    }
  }
  const adminHeaders = () => ({'X-Admin-Key':state.adminKey});

  function openModal(id) {
    const layer = document.getElementById(id);
    if (!layer) return;
    layer.style.zIndex=String(++modalZIndex);
    layer.classList.add('is-open'); layer.setAttribute('aria-hidden','false'); document.body.classList.add('modal-open');
  }
  function closeModal(id) {
    const layer = document.getElementById(id);
    if (!layer) return;
    layer.classList.remove('is-open'); layer.setAttribute('aria-hidden','true'); layer.style.zIndex='';
    if (!$('.modal-layer.is-open')) document.body.classList.remove('modal-open');
  }
  function openCart() {
    $('#drawerBackdrop').classList.add('is-open'); $('#cartDrawer').classList.add('is-open'); $('#cartDrawer').setAttribute('aria-hidden','false'); document.body.classList.add('drawer-open');
  }
  function closeCart() {
    $('#drawerBackdrop').classList.remove('is-open'); $('#cartDrawer').classList.remove('is-open'); $('#cartDrawer').setAttribute('aria-hidden','true'); document.body.classList.remove('drawer-open');
  }

  function productById(id) { return MENU.find(item => item.id === id); }
  function itemUnitPrice(line) {
    const item = productById(line.id); if (!item) return 0;
    let value = item.price;
    if (line.size === 'large') value += 25000;
    if (line.milk === 'oat') value += 15000;
    if (line.milk === 'almond') value += 18000;
    for (const id of (line.extras || [])) value += EXTRA_OPTIONS.find(x=>x.id===id)?.price || 0;
    return value;
  }
  function cartSubtotal() { return state.cart.reduce((sum,line) => sum + line.unitPrice * line.quantity,0); }
  function cartCount() { return state.cart.reduce((sum,line) => sum + line.quantity,0); }
  function serviceFee(subtotal) { return Math.round(subtotal * (Number(CONFIG.SERVICE_FEE_PERCENT)||5) / 100); }
  function cartTotal() { const sub=cartSubtotal(); return sub+serviceFee(sub); }
  function persistCart() { writeJSON(STORAGE.cart,state.cart); }
  function persistOrders() { writeJSON(STORAGE.orders,state.orders); }

  function renderMenu() {
    const target = $('#menuGrid');
    const filtered = MENU.filter(item => {
      const cat = state.category==='all' || item.category===state.category;
      const q = state.search.trim().toLocaleLowerCase('fa-IR');
      const found = !q || `${item.name} ${item.nameEn} ${item.description} ${item.categoryLabel}`.toLocaleLowerCase('fa-IR').includes(q);
      return cat && found;
    });
    $('#menuCount').textContent = `${new Intl.NumberFormat('fa-IR').format(filtered.length)} انتخاب خوش‌طعم`;
    updateCategoryCounts();
    target.innerHTML = filtered.length ? filtered.map((item,index) => `
      <article class="menu-card reveal" data-noir-reveal data-reveal-delay="${index%4}" data-product="${escapeHTML(item.id)}">
        <div class="menu-card-media">
          <img src="assets/images/menu/${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" loading="lazy">
          <span class="menu-badge">${escapeHTML(item.badge)}</span>
          <button class="menu-fav ${state.favorites.has(item.id)?'is-favorite':''}" data-action="favorite" data-id="${escapeHTML(item.id)}" aria-label="علاقه‌مندی" type="button">${state.favorites.has(item.id)?'♥':'♡'}</button>
        </div>
        <div class="menu-card-body">
          <div class="menu-card-meta"><span>${escapeHTML(item.nameEn)}</span><span>${escapeHTML(item.categoryLabel)}</span></div>
          <h3>${escapeHTML(item.name)}</h3><p>${escapeHTML(item.description)}</p>
          <div class="menu-card-bottom"><span class="menu-price">${money(item.price).replace(' تومان','')}<small>تومان</small></span><button class="add-button" type="button" data-action="customize" data-id="${escapeHTML(item.id)}"><span>+</span> انتخاب</button></div>
        </div>
      </article>`).join('') : `<div class="menu-no-results"><b>چیزی با این مشخصات پیدا نشد.</b><small>نام دیگری جست‌وجو کنید یا دسته‌بندی را تغییر دهید.</small></div>`;
    attachCardMotion();
    window.NOIRPolish?.scanReveal(target);
  }

  function updateCategoryCounts() {
    $$('[data-category]').forEach(button => {
      const category=button.dataset.category;
      const count=category==='all'?MENU.length:MENU.filter(item=>item.category===category).length;
      const number=$('span',button);
      if(number) number.textContent=new Intl.NumberFormat('fa-IR').format(count);
    });
  }

  async function loadRemoteMenu() {
    if(!API_BASE) return;
    const rows=await apiRequest('/api/menu');
    if(!Array.isArray(rows)||!rows.length) return;
    const localById=new Map(MENU.map(item=>[item.id,item]));
    const normalized=rows.map(row=>{
      const original=localById.get(row.id)||{};
      return {...original,...row, nameEn:row.name_en||original.nameEn||'', categoryLabel:row.category_label||original.categoryLabel||row.category||'', image:String(original.image || row.image || '').replace(/^menu\//,'')};
    });
    MENU.splice(0,MENU.length,...normalized);
    renderMenu();
  }

  function attachCardMotion() {
    const finePointer=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    $$('.menu-card').forEach(card => {
      if (card.dataset.motionReady) return;
      card.dataset.motionReady='1';
      if(!finePointer||reduced)return;
      let pending=false,px=0,py=0;
      card.addEventListener('pointermove', event => {
        if(event.pointerType!=='mouse')return;
        const r=card.getBoundingClientRect();
        px=event.clientX-r.left;py=event.clientY-r.top;
        if(pending)return;
        pending=true;
        requestAnimationFrame(()=>{
          card.style.setProperty('--mx',`${px}px`);card.style.setProperty('--my',`${py}px`);
          const x=px/Math.max(1,r.width)-.5,y=py/Math.max(1,r.height)-.5;
          card.style.transform=`translate3d(0,-3px,0) perspective(1000px) rotateX(${(-y*.55).toFixed(2)}deg) rotateY(${(x*.55).toFixed(2)}deg)`;
          pending=false;
        });
      },{passive:true});
      card.addEventListener('pointerleave',()=>{card.style.transform='';},{passive:true});
    });
  }

  function renderCart() {
    const target=$('#cartItems');
    const empty=state.cart.length===0;
    $('#cartEmpty').style.display=empty?'flex':'none'; $('#cartSummary').style.display=empty?'none':'block';
    $('#cartCount').textContent=new Intl.NumberFormat('fa-IR').format(cartCount());
    $('#dockCartCount').textContent=new Intl.NumberFormat('fa-IR').format(cartCount());
    $('#drawerItemCount').textContent=`(${new Intl.NumberFormat('fa-IR').format(cartCount())})`;
    target.innerHTML=state.cart.map(line=>{
      const item=productById(line.id); if(!item) return '';
      const optionNames=[line.size==='large'?'سایز بزرگ':'سایز معمولی',line.temperature==='iced'?'سرد':'گرم',line.milk==='oat'?'شیر جو دوسر':line.milk==='almond'?'شیر بادام':'شیر معمولی',...(line.extras||[]).map(id=>EXTRA_OPTIONS.find(x=>x.id===id)?.label).filter(Boolean)].join(' · ');
      return `<div class="cart-line"><img src="assets/images/menu/${escapeHTML(item.image)}" alt=""><div class="cart-line-info"><b>${escapeHTML(item.name)}</b><small>${escapeHTML(optionNames)}</small><div class="cart-line-controls"><button class="qty-button" data-action="qty" data-key="${escapeHTML(line.key)}" data-delta="-1" type="button" aria-label="کاهش تعداد">−</button><span class="qty-number">${new Intl.NumberFormat('fa-IR').format(line.quantity)}</span><button class="qty-button" data-action="qty" data-key="${escapeHTML(line.key)}" data-delta="1" type="button" aria-label="افزایش تعداد">+</button><button class="remove-line" data-action="remove" data-key="${escapeHTML(line.key)}" type="button" aria-label="حذف">×</button></div></div><span class="cart-line-price">${money(line.unitPrice*line.quantity)}</span></div>`;
    }).join('');
    const sub=cartSubtotal(), fee=serviceFee(sub);
    $('#cartSubtotal').textContent=money(sub); $('#cartService').textContent=money(fee); $('#cartTotal').textContent=money(sub+fee); $('#checkoutTotal').textContent=money(sub+fee);
    persistCart();
  }

  function showProduct(id) {
    const item=productById(id); if(!item) return;
    state.currentProduct=item;
    const hotDefault=item.coldOnly?'iced':'hot';
    const showTemperature=Boolean(item.iced)&&!item.coldOnly;
    const showMilk=Boolean(item.milkable);
    const showExtras=item.station==='bar';
    $('#productModalContent').innerHTML=`<div class="product-detail">
      <div class="product-detail-image"><img src="assets/images/menu/${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}"><div class="detail-image-caption"><span>${escapeHTML(item.nameEn)}</span><b>${escapeHTML(item.name)}</b></div></div>
      <div class="product-detail-panel"><div class="product-detail-content" role="region" aria-label="گزینه‌های شخصی‌سازی محصول" tabindex="0"><span class="detail-category">${escapeHTML(item.categoryLabel)} · NOIR SELECTION</span><h3 id="productModalTitle">${escapeHTML(item.name)}</h3><p>${escapeHTML(item.description)}</p>
        ${item.sizes?`<div class="option-group"><div class="option-title"><b>اندازه نوشیدنی</b><small>اندازه بزرگ با هزینه اضافه</small></div><div class="option-chips"><label class="option-chip"><input type="radio" name="size" value="regular" checked><span>معمولی</span></label><label class="option-chip"><input type="radio" name="size" value="large"><span>بزرگ <small>+۲۵٬۰۰۰</small></span></label></div></div>`:''}
        ${showTemperature?`<div class="option-group"><div class="option-title"><b>دمای سرو</b></div><div class="option-chips"><label class="option-chip"><input type="radio" name="temperature" value="hot" ${hotDefault==='hot'?'checked':''}><span>گرم</span></label><label class="option-chip"><input type="radio" name="temperature" value="iced" ${hotDefault==='iced'?'checked':''}><span>با یخ</span></label></div></div>`:''}
        ${showMilk?`<div class="option-group"><div class="option-title"><b>انتخاب شیر</b><small>برای نوشیدنی‌های شیری</small></div><div class="option-chips"><label class="option-chip"><input type="radio" name="milk" value="regular" checked><span>معمولی</span></label><label class="option-chip"><input type="radio" name="milk" value="oat"><span>جو دوسر <small>+۱۵٬۰۰۰</small></span></label><label class="option-chip"><input type="radio" name="milk" value="almond"><span>بادام <small>+۱۸٬۰۰۰</small></span></label></div></div>`:''}
        ${showExtras?`<div class="option-group"><div class="option-title"><b>افزودنی‌ها</b><small>انتخاب دلخواه</small></div><div class="option-chips">${EXTRA_OPTIONS.map(extra=>`<label class="option-chip"><input type="checkbox" name="extras" value="${extra.id}"><span>${extra.label} <small>+${new Intl.NumberFormat('fa-IR').format(extra.price)}</small></span></label>`).join('')}</div></div>`:''}
        <div class="option-group"><div class="option-title"><b>یادداشت باریستا</b><small>اختیاری</small></div><textarea class="option-note" id="productNote" maxlength="160" placeholder="شیر کم‌فوم، شکر جداگانه و…"></textarea></div>
      </div><div class="detail-bottom"><div class="detail-price" id="detailPrice">${money(item.price)}</div><button class="button button-primary" id="addCustomized" type="button">افزودن به سبد <span aria-hidden="true">+</span></button></div></div></div>`;
    $$('input[name="size"],input[name="temperature"],input[name="milk"],input[name="extras"]',$('#productModalContent')).forEach(input=>input.addEventListener('change',updateProductModalPrice));
    $('#addCustomized').addEventListener('click',addCustomizedToCart);
    updateProductModalPrice();
    const detailScroller=$('.product-detail-content',$('#productModalContent'));
    if(detailScroller) detailScroller.scrollTop=0;
    openModal('productModal');
  }

  function getProductOptions() {
    const root=$('#productModalContent');
    return {
      size:$('input[name="size"]:checked',root)?.value || 'regular',
      temperature:$('input[name="temperature"]:checked',root)?.value || (state.currentProduct?.coldOnly?'iced':'hot'),
      milk:$('input[name="milk"]:checked',root)?.value || 'regular',
      extras:$$('input[name="extras"]:checked',root).map(x=>x.value),
      note:$('#productNote',root)?.value.trim() || ''
    };
  }
  function calculateOptionPrice(item, options) {
    let price=item.price;
    if(options.size==='large') price+=25000;
    if(options.milk==='oat') price+=15000;
    if(options.milk==='almond') price+=18000;
    options.extras.forEach(id=>price+=EXTRA_OPTIONS.find(x=>x.id===id)?.price||0);
    return price;
  }
  function updateProductModalPrice() {
    if(!state.currentProduct) return;
    $('#detailPrice').textContent=money(calculateOptionPrice(state.currentProduct,getProductOptions()));
  }
  function addCustomizedToCart() {
    const item=state.currentProduct; if(!item) return;
    const options=getProductOptions(); const unitPrice=calculateOptionPrice(item,options);
    const key=[item.id,options.size,options.temperature,options.milk,[...options.extras].sort().join(','),options.note].join('|');
    const existing=state.cart.find(line=>line.key===key);
    if(existing) existing.quantity+=1;
    else state.cart.push({key,id:item.id,quantity:1,...options,unitPrice});
    closeModal('productModal');renderCart();openCart();showToast(`${item.name} به سبد اضافه شد.`,'success');
  }

  function updateCartLine(key, delta) {
    const line=state.cart.find(x=>x.key===key); if(!line)return;
    line.quantity+=delta;if(line.quantity<=0)state.cart=state.cart.filter(x=>x.key!==key);
    renderCart();
  }

  function buildLocalTickets(orderItems, createdAt) {
    const grouped = new Map();
    for (const item of orderItems) {
      const product = MENU.find(row => row.id === (item.productId || item.id));
      const station = product?.station || item.station || 'bar';
      const prep = Number(product?.prepMinutes || item.prepMinutes || 4);
      const normalized = { ...item, productName: item.productName || product?.name || item.name || 'محصول', station, prepMinutes: prep };
      if (!grouped.has(station)) grouped.set(station, []);
      grouped.get(station).push(normalized);
    }
    const build = (station, items, status='queued') => {
      const targetMinutes = items.reduce((sum, item) => sum + Number(item.prepMinutes || 0) * Number(item.quantity || 1), 0);
      return { id: `local-ticket-${uid()}`, station, status, items, targetMinutes, elapsedSeconds: 0, createdAt: createdAt.toISOString(), startedAt: null, completedAt: null, updatedAt: createdAt.toISOString() };
    };
    const all = [
      build('customer', orderItems, 'issued'),
      build('cashier', orderItems, 'queued')
    ];
    for (const station of ['bar','kitchen']) {
      const items = grouped.get(station) || [];
      if (items.length) all.push(build(station, items, 'queued'));
    }
    return all;
  }

  function createLocalOrder(payload) {
    const sub=state.cart.reduce((s,line)=>s+line.unitPrice*line.quantity,0);
    const now=new Date(); const date=now.toISOString().slice(2,10).replaceAll('-','');
    const number=`NC-${date}-${Math.floor(1000+Math.random()*8999)}`;
    const orderItems=state.cart.map(line=>{
      const item=productById(line.id);
      return {id:uid(),productId:line.id,productName:item.name,quantity:line.quantity,unitPrice:line.unitPrice,lineTotal:line.unitPrice*line.quantity,size:line.size,milk:line.milk,temperature:line.temperature,extras:line.extras,note:line.note,station:item.station};
    });
    const service=serviceFee(sub);
    const tableFee=payload.fulfillment==='dinein'?Math.max(0,Number(payload.tableFee||0)):0;
    const barMinutes=orderItems.filter(x=>x.station==='bar').reduce((sum,x)=>sum+Math.max(2,Number(productById(x.productId||x.id)?.prepMinutes||4)),0);
    const kitchenMinutes=orderItems.filter(x=>x.station==='kitchen').reduce((sum,x)=>sum+Math.max(2,Number(productById(x.productId||x.id)?.prepMinutes||5)),0);
    const prepMinutes=Math.max(4,Math.min(38,Math.max(barMinutes,kitchenMinutes)+2));
    const order={id:uid(),number,clientRequestId:payload.clientRequestId||'',customerName:payload.customerName,phone:digits(payload.phone),fulfillment:payload.fulfillment,deliveryAddress:payload.deliveryAddress||'',tableId:payload.tableId,tableNo:payload.tableNo,seatNo:payload.seatNo,partySize:payload.partySize||2,serviceDate:payload.serviceDate||'',serviceTime:payload.serviceTime||'',occupancyMinutes:payload.occupancyMinutes||90,notes:payload.notes,items:orderItems,subtotal:sub,serviceFee:service,tableFee,total:sub+service+tableFee,paymentMethod:payload.paymentMethod,paymentStatus:'pending',paymentReference:null,status:'received',createdAt:now.toISOString(),updatedAt:now.toISOString(),prepMinutes,estimatedReadyAt:new Date(now.getTime()+prepMinutes*60000).toISOString(),tickets:buildLocalTickets(orderItems,now),demoLocal:true};
    const addTicket=(station,items)=>{if(!items.length)return;const stationMinutes=items.reduce((sum,x)=>sum+Math.max(2,Number(productById(x.productId||x.id)?.prepMinutes||5)),0);order.tickets.push({id:uid(),station,status:'queued',items:JSON.parse(JSON.stringify(items)),createdAt:now.toISOString(),estimatedMinutes:stationMinutes});};
    addTicket('customer',orderItems);addTicket('cashier',orderItems);addTicket('bar',orderItems.filter(x=>x.station==='bar'));addTicket('kitchen',orderItems.filter(x=>x.station==='kitchen'));
    state.orders.unshift(order);persistOrders();return order;
  }

  async function submitCheckout(event) {
    event.preventDefault();
    if(state.checkoutBusy) return;
    if(!state.cart.length){showToast('سبد سفارش خالی است.','error');return;}
    const form=event.currentTarget, data=new FormData(form);
    const customerName=String(data.get('customerName')||'').trim();
    const phone=digits(data.get('phone')||'').replace(/[^0-9+]/g,'');
    const fulfillment=String(data.get('fulfillment')||'dinein');
    const tableNo=String(data.get('tableNo')||'').trim();
    const seatNo=String(data.get('seatNo')||'').trim();
    const tableId=String(data.get('tableId')||'').trim();
    const tableFee=Number(data.get('tableFee')||0);
    const partySize=Number(data.get('partySize')||2);
    const deliveryAddress=String(data.get('deliveryAddress')||'').trim().slice(0,300);
    if(customerName.length<2){showToast('نام مشتری را کامل وارد کنید.','error');return;}
    if(phone.replace(/\D/g,'').length<10){showToast('شماره تماس واردشده معتبر نیست.','error');return;}
    if(!['dinein','takeaway'].includes(fulfillment)){showToast('روش دریافت سفارش معتبر نیست.','error');return;}
    if(fulfillment==='dinein'&&(!tableNo||!seatNo||!tableId)){showToast('ابتدا میز و صندلی را از روی نقشه انتخاب کن.','error');return;}
    if(fulfillment==='takeaway' && !deliveryAddress && $('#deliveryAddress')?.dataset.required==='true'){
      showToast('آدرس یا محل تحویل را وارد کنید.','error');return;
    }
    const paymentMethod=data.get('paymentMethod');
    const serviceNow=new Date();
    const serviceDate=`${serviceNow.getFullYear()}-${String(serviceNow.getMonth()+1).padStart(2,'0')}-${String(serviceNow.getDate()).padStart(2,'0')}`;
    const serviceTime=`${String(serviceNow.getHours()).padStart(2,'0')}:${String(serviceNow.getMinutes()).padStart(2,'0')}`;
    const payload={clientRequestId:uid(),customerName,phone,fulfillment,deliveryAddress,tableId:fulfillment==='dinein'?tableId:'',tableFee:fulfillment==='dinein'?tableFee:0,partySize,tableNo:fulfillment==='dinein'?tableNo:'',seatNo:fulfillment==='dinein'?seatNo:'',serviceDate,serviceTime,occupancyMinutes:90,notes:String(data.get('notes')||'').trim(),paymentMethod,items:state.cart.map(line=>({productId:line.id,quantity:line.quantity,size:line.size,milk:line.milk,temperature:line.temperature,extras:line.extras,note:line.note}))};
    const submit=$('#submitOrder');
    state.checkoutBusy=true;
    if(submit){submit.disabled=true;window.NOIRPolish?.setSendState(submit,'pending','در حال ثبت سفارش…');window.NOIRPolish?.showThought(submit.parentElement,'در حال اعتبارسنجی سفارش و ارسال به سیستم…','working');}
    let checkoutOutcome='error';
    try {
      let order, usedLocal=false;
      if(API_BASE){
        try { order=await apiRequestRetry('/api/orders',{method:'POST',body:JSON.stringify(payload)}); }
        catch(error){
          if(!canUseLocalDemo(error)) throw error;
          console.warn('[NOIR] Worker unavailable; creating local demo order:',error.message);
          order=createLocalOrder(payload); usedLocal=true;
          showToast('ارتباط سرور موقتاً برقرار نشد؛ سفارش در نسخه نمایشی همین مرورگر ثبت شد.','warning');
        }
      } else { order=createLocalOrder(payload); usedLocal=true; }
      if(usedLocal) order.demoLocal=true;
      state.pendingOrder=order;
      checkoutOutcome='success';
      state.cart=[];persistCart();renderCart();closeModal('checkoutModal');closeCart();
      if(paymentMethod==='online_demo'){
        $('#gatewayOrderNumber').textContent=order.number;$('#gatewayTotal').textContent=money(order.total);$('#gatewayAmount').textContent=money(order.total);$('#gatewayResult').textContent='';
        openModal('paymentModal');
      } else {
        showToast('سفارش برای صندوق ثبت شد.','success');await showReceipt(order);
      }
    } catch(error){checkoutOutcome='error';window.NOIRPolish?.showThought(submit?.parentElement,error.message||'ثبت سفارش ناموفق بود؛ اطلاعات را بررسی و دوباره تلاش کن.','error');showToast(error.message||'ثبت سفارش انجام نشد.','error');}
    finally{state.checkoutBusy=false;if(submit){submit.disabled=false;window.NOIRPolish?.setSendState(submit,checkoutOutcome,checkoutOutcome==='success'?'سفارش ثبت شد':checkoutOutcome==='error'?'تلاش دوباره':'ثبت سفارش و ادامه');setTimeout(()=>{if(!submit.isConnected)return;window.NOIRPolish?.setSendState(submit,'ready','ثبت سفارش و ادامه');window.NOIRPolish?.showThought(submit.parentElement,'','hide');},checkoutOutcome==='success'?1500:2100);}}
  }

  async function processDemoPayment(success) {
    const order=state.pendingOrder;if(!order)return;
    const yes=$('#simulatePaymentSuccess'),no=$('#simulatePaymentFail');yes.disabled=true;no.disabled=true;
    $('#gatewayResult').textContent=success?'در حال ثبت تأیید آزمایشی…':'تراکنش ناموفق شبیه‌سازی شد؛ می‌توانید دوباره تلاش کنید.';
    if(!success){
      try{
        if(API_BASE && !order.demoLocal) await apiRequestRetry('/api/payments/demo',{method:'POST',body:JSON.stringify({orderId:order.id,outcome:'failed'})});
        else {const found=state.orders.find(x=>x.id===order.id);if(found){found.paymentStatus='failed';found.updatedAt=new Date().toISOString();persistOrders();}}
      }catch(error){showToast(error.message,'error');}
      $('#gatewayResult').textContent='تراکنش آزمایشی ناموفق بود. می‌توانید دوباره پرداخت را شبیه‌سازی کنید.';
      yes.disabled=false;no.disabled=false;return;
    }
    try{
      let result;
      if(API_BASE && !order.demoLocal) result=await apiRequestRetry('/api/payments/demo',{method:'POST',body:JSON.stringify({orderId:order.id,outcome:'success'})});
      else {
        const found=state.orders.find(x=>x.id===order.id);if(found){found.paymentStatus='paid';found.paymentReference=`DEMO-${Date.now().toString().slice(-8)}`;found.status='received';found.updatedAt=new Date().toISOString();persistOrders();}
        result={paymentStatus:'paid',reference:found?.paymentReference};
      }
      order.paymentStatus='paid';order.paymentReference=result.reference||result.paymentReference||'DEMO-APPROVED';
      order.status='received';order.updatedAt=new Date().toISOString();
      closeModal('paymentModal');showToast('پرداخت آزمایشی با موفقیت تأیید شد.','success');await showReceipt(order);
    }catch(error){
      if(canUseLocalDemo(error)){
        const localCopy={...order,demoLocal:true,demoPaymentLocal:true,paymentStatus:'paid',paymentReference:`LOCAL-DEMO-${Date.now().toString().slice(-8)}`,status:'received',updatedAt:new Date().toISOString()};
        state.pendingOrder=localCopy;
        const rows=safeJSON(STORAGE.orders,[]);const index=rows.findIndex(row=>row.id===localCopy.id);if(index>=0)rows[index]=localCopy;else rows.unshift(localCopy);writeJSON(STORAGE.orders,rows);
        $('#gatewayResult').textContent='پرداخت نمایشی در حالت محلی تأیید شد؛ اتصال Worker برای همگام‌سازی در دسترس نبود.';
        showToast('پرداخت نمایشی تأیید شد.','success');closeModal('paymentModal');await showReceipt(localCopy);
      }else{
        $('#gatewayResult').textContent=error.message||'تأیید پرداخت انجام نشد.';showToast(error.message||'پرداخت تأیید نشد.','error');
      }
      yes.disabled=false;no.disabled=false;
    }
  }

  function getOrderItems(order) { return Array.isArray(order.items)?order.items:[]; }
  function stationItems(order, station) {
    const items=getOrderItems(order);
    if(station==='bar'||station==='kitchen') return items.filter(item=>(item.station||item.stationKey)===station);
    return items;
  }
  function orderStatusLabel(order){return STATUS[order.status]?.label||'ثبت شده';}
  function formatDate(value){try{return new Intl.DateTimeFormat('fa-IR',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value));}catch{return '—';}}
  function currentTicket(order, station) {
    const saved=(order.tickets||[]).find(t=>t.station===station);
    const items=stationItems(order,station);
    if(saved) return {...saved,items:saved.items||items};
    return {station,status:'queued',items};
  }
  function receiptHTML(order, station='customer') {
    const items=stationItems(order,station);
    const stationName=STATION[station]||'رسید';
    const lines=items.length?items.map(item=>{
      const extras=(item.extras||[]).map(id=>EXTRA_OPTIONS.find(x=>x.id===id)?.label).filter(Boolean).join('، ');
      const opts=[item.size==='large'?'سایز بزرگ':null,item.temperature==='iced'?'سرو سرد':null,item.milk==='oat'?'شیر جو دوسر':item.milk==='almond'?'شیر بادام':null,extras,item.note].filter(Boolean).join(' · ');
      const total=item.lineTotal??(item.unitPrice||0)*(item.quantity||1);
      return `<div class="receipt-line"><span>${escapeHTML(item.productName||item.name||'آیتم')} × ${new Intl.NumberFormat('fa-IR').format(item.quantity||1)}</span><b>${money(total)}</b></div>${opts?`<div style="font-size:8px;color:#806c55;margin:-1px 0 5px">${escapeHTML(opts)}</div>`:''}`;
    }).join(''):`<div class="receipt-line"><span>آیتمی برای این ایستگاه ثبت نشده است.</span></div>`;
    const showTotals=station==='customer'||station==='cashier';
    return `<div class="receipt-brand"><div><b>NOIR CAFÉ</b><small>COFFEE · SLOW DOWN · REPEAT</small></div><strong>${escapeHTML(stationName)}</strong></div>
      <div class="receipt-meta"><span>شماره سفارش</span><b>${escapeHTML(order.number)}</b><span>مشتری</span><b>${escapeHTML(order.customerName)}</b><span>شماره تماس</span><b>${escapeHTML(order.phone||'—')}</b><span>زمان ثبت</span><b>${escapeHTML(formatDate(order.createdAt||order.created_at))}</b><span>روش دریافت</span><b>${order.fulfillment==='dinein'?'سرو داخل کافه':'بیرون‌بر'}</b>${order.fulfillment==='dinein'?`<span>میز / صندلی</span><b>${escapeHTML(order.tableNo||order.table_no||'—')} / ${escapeHTML(order.seatNo||order.seat_no||'—')}</b>`:`<span>محل تحویل</span><b>${escapeHTML(order.deliveryAddress||order.delivery_address||'تحویل از پیشخوان')}</b>`}${order.notes?`<span>توضیحات</span><b>${escapeHTML(order.notes)}</b>`:''}${station==='customer'||station==='cashier'?`<span>زمان تخمینی</span><b>${new Intl.NumberFormat('fa-IR').format(order.prepMinutes||order.prep_minutes||8)} دقیقه · ${order.estimatedReadyAt||order.estimated_ready_at?escapeHTML(formatDate(order.estimatedReadyAt||order.estimated_ready_at)):'—'}</b><span>پرداخت</span><b>${order.paymentStatus==='paid'||order.payment_status==='paid'?'تأیید شده':'در انتظار صندوق'}</b>`:''}</div>
      <div class="receipt-lines">${lines}</div>${showTotals?`<div class="receipt-totals"><div class="receipt-line"><span>جمع سفارش</span><b>${money(order.subtotal)}</b></div><div class="receipt-line"><span>سرویس نمایشی</span><b>${money(order.serviceFee??order.service_fee??0)}</b></div>${Number(order.tableFee??order.table_fee??0)>0?`<div class="receipt-line"><span>هزینه فضای ویژه</span><b>${money(order.tableFee??order.table_fee)}</b></div>`:''}<div class="receipt-total"><span>مبلغ نهایی</span><b>${money(order.total)}</b></div></div>`:''}
      <div class="receipt-foot">${station==='customer'?'از انتخاب شما سپاسگزاریم · برای پیگیری شماره سفارش را نگه دارید.':station==='cashier'?'نسخه صندوق · کنترل پرداخت و تحویل':'برای آماده‌سازی دقیق سفارش، جزئیات بالا را بررسی کنید.'}<br>DEMO RECEIPT · NOT A REAL PAYMENT</div>`;
  }

  async function showReceipt(order) {
    state.currentOrder=order;state.activeTicket='customer';
    const paid=order.paymentStatus==='paid'||order.payment_status==='paid';
    $('#receiptTitle').textContent=paid?'سفارش و پرداخت با موفقیت ثبت شد':'سفارش برای صندوق ثبت شد';
    $('#receiptSub').textContent=paid?'رسیدها برای مشتری، صندوق و ایستگاه‌های آماده‌سازی تفکیک شده‌اند.':'پرداخت در محل انجام می‌شود؛ رسیدهای کاری برای کافه ارسال شده‌اند.';
    renderReceiptTicket();$$('.ticket-tab').forEach(tab=>tab.classList.toggle('is-active',tab.dataset.ticket==='customer'));
    openModal('receiptModal');
  }
  function renderReceiptTicket(){if(!state.currentOrder)return;$('#receiptPaper').innerHTML=receiptHTML(state.currentOrder,state.activeTicket);}
  function printCurrentTicket(){
    if(!state.currentOrder)return;
    const area=$('#printArea');area.innerHTML=`<div class="print-ticket"><div class="print-brand">NOIR CAFÉ</div><h2>${escapeHTML(STATION[state.activeTicket]||'رسید سفارش')}</h2><div class="print-sub">شماره: ${escapeHTML(state.currentOrder.number)} · ${escapeHTML(formatDate(state.currentOrder.createdAt||state.currentOrder.created_at))}</div>${receiptHTML(state.currentOrder,state.activeTicket).replace(/<div class="receipt-brand">[\s\S]*?<\/div>/,'').replace(/<div class="receipt-meta">/,'<div class="receipt-meta" style="display:grid;grid-template-columns:1fr 1fr;gap:4px 8px">').replace(/class="receipt-line"/g,'class="print-row"').replace(/class="receipt-total"/g,'class="print-row print-total"').replace(/class="receipt-foot"/g,'class="print-foot"')}</div>`;
    window.print();
  }

  async function trackOrder(event) {
    event.preventDefault();const data=new FormData(event.currentTarget);const number=String(data.get('orderNumber')||'').trim().toUpperCase();const phone=digits(data.get('phone')||'').replace(/\D/g,'');
    const result=$('#trackingResult');result.innerHTML='<div class="tracking-empty"><span>⌁</span><b>در حال بررسی سفارش…</b></div>';
    try{
      let order;
      if(API_BASE) order=await apiRequest(`/api/orders/${encodeURIComponent(number)}?phone=${encodeURIComponent(phone)}`);
      else order=state.orders.find(x=>String(x.number).toUpperCase()===number&&String(x.phone).replace(/\D/g,'')===phone);
      if(!order) throw new Error('سفارشی با این شماره و تماس پیدا نشد.');
      const steps=[['received','ثبت سفارش'],['preparing','آماده‌سازی'],['ready','آماده تحویل'],['served','تحویل شده']];
      const orderStatus=order.status||'received';const index=steps.findIndex(([key])=>key===orderStatus);
      const statusIndex=orderStatus==='cancelled'?-1:index;
      result.innerHTML=`<div class="tracking-result-card"><div class="tracking-result-head"><div><small style="display:block;color:#8d7b65;font-size:8px">شماره سفارش</small><b>${escapeHTML(order.number)}</b></div><span class="status-pill">${escapeHTML(orderStatusLabel(order))}</span></div><div class="tracking-steps">${steps.map(([key,label],i)=>`<div class="tracking-step ${statusIndex>=i?'is-done':''} ${statusIndex===i?'is-current':''}"><span class="step-dot"></span><small>${label}</small></div>`).join('')}</div><div style="display:flex;justify-content:space-between;gap:10px;margin-top:13px;padding-top:10px;border-top:1px solid rgba(205,163,107,.12);font-size:9px;color:#91806c"><span>${order.fulfillment==='dinein'?`میز ${escapeHTML(order.tableNo||order.table_no||'—')} · صندلی ${escapeHTML(order.seatNo||order.seat_no||'—')}`:'سفارش بیرون‌بر'}</span><b style="color:#d6b583">${money(order.total)}</b></div></div>`;
    }catch(error){result.innerHTML=`<div class="tracking-empty"><span>!</span><b>${escapeHTML(error.message)}</b><small>شماره سفارش و تماس را بررسی کنید.</small></div>`;}
  }

  function openAdmin() { window.location.href='admin.html'; }
  async function loginAdmin(event){
    event.preventDefault();const key=String(new FormData(event.currentTarget).get('adminKey')||'');
    if(API_BASE){
      state.adminKey=key;
      try{state.adminOrders=await apiRequest('/api/admin/orders',{headers:adminHeaders()});writeSession('noir-admin-key',key);}
      catch(error){state.adminKey='';clearSession('noir-admin-key');showToast(error.message||'کلید مدیریت معتبر نیست.','error');return;}
    }else{
      if(key!==(CONFIG.LOCAL_DEMO_ADMIN_PIN||'2468')){showToast('رمز نسخه نمایشی صحیح نیست.','error');return;}
      state.adminKey='local-demo';state.adminOrders=state.orders;
    }
    $('#adminLogin').hidden=true;$('#adminDashboard').hidden=false;renderAdmin();
  }
  async function refreshAdmin(){
    try{if(API_BASE)state.adminOrders=await apiRequest('/api/admin/orders',{headers:adminHeaders()});else state.adminOrders=state.orders;renderAdmin();showToast('اطلاعات پنل به‌روزرسانی شد.','success');}
    catch(error){showToast(error.message||'دریافت سفارش‌ها ناموفق بود.','error');}
  }
  function adminStats(orders){
    const active=orders.filter(x=>!['served','cancelled'].includes(x.status));
    const today=new Date().toISOString().slice(0,10);const todayOrders=orders.filter(x=>String(x.createdAt||x.created_at||'').startsWith(today));
    const revenue=orders.filter(x=>x.paymentStatus==='paid'||x.payment_status==='paid').reduce((s,x)=>s+Number(x.total||0),0);
    return `<div class="admin-stat"><small>سفارش‌های فعال</small><b>${new Intl.NumberFormat('fa-IR').format(active.length)}</b></div><div class="admin-stat"><small>سفارش امروز</small><b>${new Intl.NumberFormat('fa-IR').format(todayOrders.length)}</b></div><div class="admin-stat"><small>آماده تحویل</small><b>${new Intl.NumberFormat('fa-IR').format(orders.filter(x=>x.status==='ready').length)}</b></div><div class="admin-stat"><small>فروش پرداخت‌شده</small><b style="font-size:14px">${money(revenue)}</b></div>`;
  }
  function renderAdmin(){
    const orders=(state.adminOrders||[]).slice().sort((a,b)=>new Date(b.createdAt||b.created_at)-new Date(a.createdAt||a.created_at));
    $('#adminStats').innerHTML=adminStats(orders);
    $$('#adminTabs button').forEach(btn=>btn.classList.toggle('is-active',btn.dataset.filter===state.activeAdminFilter));
    const filtered=state.activeAdminFilter==='all'?orders:orders.filter(x=>x.status===state.activeAdminFilter);
    $('#adminBoard').innerHTML=filtered.length?filtered.map(order=>{
      const items=getOrderItems(order);const itemText=items.map(item=>`${escapeHTML(item.productName||item.name||'آیتم')} × ${new Intl.NumberFormat('fa-IR').format(item.quantity||1)}`).join('، ');
      const tickets=(order.tickets||[]).filter(t=>['bar','kitchen'].includes(t.station));
      return `<article class="admin-order-card" data-order-id="${escapeHTML(order.id)}"><div class="admin-order-head"><div><b>${escapeHTML(order.number)}</b><small>${escapeHTML(formatDate(order.createdAt||order.created_at))}</small><small class="admin-payment-state">${(order.paymentStatus||order.payment_status)==='paid'?'پرداخت تأیید شده':(order.paymentStatus||order.payment_status)==='failed'?'پرداخت ناموفق':'در انتظار تسویه'}</small></div><span class="status-pill">${escapeHTML(orderStatusLabel(order))}</span></div><p>${escapeHTML(order.customerName||order.customer_name)} · ${order.fulfillment==='dinein'?`میز ${escapeHTML(order.tableNo||order.table_no||'—')} / ${escapeHTML(order.seatNo||order.seat_no||'—')}`:'بیرون‌بر'}</p><div class="admin-order-items">${itemText}</div><div class="admin-ticket-status">${tickets.map(t=>`<span>${STATION[t.station]}: ${TICKET_STATUS[t.status]||'در صف'}</span>`).join('')||'<span>رسیدها ثبت شده‌اند</span>'}</div><div class="admin-order-foot"><b>${money(order.total)}</b><select class="admin-select" data-action="order-status" data-id="${escapeHTML(order.id)}" aria-label="تغییر وضعیت سفارش">${Object.entries(STATUS).map(([key,value])=>`<option value="${key}" ${order.status===key?'selected':''}>${value.label}</option>`).join('')}</select></div>${tickets.length?`<div class="admin-ticket-controls">${tickets.map(t=>`<div class="ticket-control"><span>${STATION[t.station]}</span><select class="admin-select" data-action="ticket-status" data-ticket-id="${escapeHTML(t.id)}" data-order-id="${escapeHTML(order.id)}">${Object.entries(TICKET_STATUS).map(([key,label])=>`<option value="${key}" ${t.status===key?'selected':''}>${label}</option>`).join('')}</select><button class="ticket-view-button" type="button" data-action="view-ticket" data-order-id="${escapeHTML(order.id)}" data-station="${escapeHTML(t.station)}">چاپ</button></div>`).join('')}</div>`:''}</article>`;
    }).join(''):`<div class="admin-empty">هنوز سفارشی برای این بخش ثبت نشده است.</div>`;
  }
  function openTicketFromAdmin(orderId, station) {
    const order=state.adminOrders.find(item=>item.id===orderId);
    if(!order) return;
    state.currentOrder=order;state.activeTicket=station;
    $('#receiptTitle').textContent=`نسخه ${STATION[station]||'رسید'}`;
    $('#receiptSub').textContent='این نسخه برای مشاهده و چاپ در ایستگاه مربوط آماده شده است.';
    renderReceiptTicket();
    $$('.ticket-tab').forEach(tab=>tab.classList.toggle('is-active',tab.dataset.ticket===station));
    openModal('receiptModal');
  }

  async function updateOrderStatus(id,status){
    try{
      if(API_BASE){await apiRequest(`/api/admin/orders/${encodeURIComponent(id)}`,{method:'PATCH',headers:adminHeaders(),body:JSON.stringify({status})});state.adminOrders=await apiRequest('/api/admin/orders',{headers:adminHeaders()});}
      else{const order=state.orders.find(x=>x.id===id);if(order){order.status=status;order.updatedAt=new Date().toISOString();persistOrders();}state.adminOrders=state.orders;}
      renderAdmin();showToast('وضعیت سفارش به‌روزرسانی شد.','success');
    }catch(error){showToast(error.message||'تغییر وضعیت انجام نشد.','error');}
  }
  async function updateTicketStatus(ticketId,orderId,status){
    try{
      if(API_BASE){await apiRequest(`/api/admin/tickets/${encodeURIComponent(ticketId)}`,{method:'PATCH',headers:adminHeaders(),body:JSON.stringify({status})});state.adminOrders=await apiRequest('/api/admin/orders',{headers:adminHeaders()});}
      else{
        const order=state.orders.find(x=>x.id===orderId);const ticket=order?.tickets?.find(x=>x.id===ticketId);if(ticket)ticket.status=status;
        const work=order?.tickets?.filter(x=>['bar','kitchen'].includes(x.station))||[];
        if(order&&work.length&&work.every(x=>x.status==='done'))order.status='ready';else if(order&&work.some(x=>x.status==='in_progress'))order.status='preparing';
        if(order){order.updatedAt=new Date().toISOString();persistOrders();}state.adminOrders=state.orders;
      }
      renderAdmin();showToast('وضعیت ایستگاه ثبت شد.','success');
    }catch(error){showToast(error.message||'ثبت وضعیت ایستگاه انجام نشد.','error');}
  }
  function logoutAdmin(){state.adminKey='';state.adminOrders=[];clearSession('noir-admin-key');$('#adminLogin').hidden=false;$('#adminDashboard').hidden=true;closeModal('adminModal');showToast('از پنل مدیریت خارج شدید.');}

  async function openCheckoutFloorplan(){
    const party=Number($('#checkoutPartySize')?.value||2);
    const date=new Date(), dateText=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
    const time=`${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;
    const target=$('#checkoutFloorplan');
    window.NOIRFloorplan?.clear?.();
    ['checkoutTableNo','checkoutSeatNo','checkoutTableId'].forEach(id=>{const node=$(`#${id}`);if(node)node.value='';});
    if($('#checkoutTableFee'))$('#checkoutTableFee').value='0';
    if($('#checkoutTableSummary')){ $('#checkoutTableSummary').textContent='میز و صندلی خود را روی نقشه انتخاب کنید.'; $('#checkoutTableSummary').classList.remove('has-selection'); }
    if($('#checkoutTotal'))$('#checkoutTotal').textContent=money(cartTotal());
    openModal('floorplanModal');
    if(!window.NOIRFloorplan){target.innerHTML='<div class="floor-loading">نقشه در دسترس نیست؛ صفحه را تازه‌سازی کنید.</div>';return;}
    const applySelection=(table,seat,seats)=>{
      if(!table)return;
      const seatList=seats||[seat];
      $('#checkoutTableNo').value=table.number;$('#checkoutSeatNo').value=seatList.join(',');$('#checkoutTableId').value=table.id;$('#checkoutTableFee').value=String(table.price||0);
      $('#checkoutTableSummary').innerHTML=`<strong>میز ${escapeHTML(table.number)}</strong> · صندلی ${seatList.map(n=>new Intl.NumberFormat('fa-IR').format(n)).join('، ')} · ${escapeHTML(table.zoneLabel)}${table.price?` · ${money(table.price)}`:''}`;
      $('#checkoutTableSummary').classList.add('has-selection');$('#checkoutTotal').textContent=money(cartTotal()+Number(table.price||0));closeModal('floorplanModal');showToast('میز و صندلی انتخاب شد.','success');
    };
    const onConfirm=(table,seat,seats)=>applySelection(table,seat,seats);
    const localTables=window.NOIRFloorplan.localTables({date:dateText,time,party,duration:90});
    window.NOIRFloorplan.render(target,{date:dateText,time,party,mode:'order',tables:localTables,onConfirm});
    try{
      const latest=await window.NOIRFloorplan.refresh(target,{date:dateText,time,party,mode:'order',onConfirm});
      const chosenId=$('#checkoutTableId').value;
      if(chosenId){const fresh=latest.find(row=>row.id===chosenId);if(!fresh||fresh.status!=='available'){
        $('#checkoutTableNo').value='';$('#checkoutSeatNo').value='';$('#checkoutTableId').value='';$('#checkoutTableFee').value='0';
        $('#checkoutTableSummary').textContent='وضعیت این میز تغییر کرده است؛ لطفاً میز دیگری انتخاب کنید.';$('#checkoutTableSummary').classList.remove('has-selection');$('#checkoutTotal').textContent=money(cartTotal());showToast('این میز دیگر آزاد نیست؛ نقشه به‌روز شد.','warning');
      }}
    }catch(error){console.info('[NOIR] floorplan refresh kept local map:',error.message);}
  }

  function setupEvents(){
    $('#categoryTabs').addEventListener('click',event=>{const button=event.target.closest('[data-category]');if(!button)return;state.category=button.dataset.category;$$('.category-tab').forEach(x=>x.classList.toggle('is-active',x===button));renderMenu();});
    $('#menuSearch').addEventListener('input',event=>{state.search=event.target.value;renderMenu();});
    $('#menuGrid').addEventListener('click',event=>{
      const button=event.target.closest('[data-action]');if(!button)return;
      if(button.dataset.action==='customize')showProduct(button.dataset.id);
      if(button.dataset.action==='favorite'){
        const id=button.dataset.id;if(state.favorites.has(id))state.favorites.delete(id);else state.favorites.add(id);
        writeJSON(STORAGE.favorites,[...state.favorites]);button.classList.toggle('is-favorite',state.favorites.has(id));button.textContent=state.favorites.has(id)?'♥':'♡';
      }
    });
    $('#cartItems').addEventListener('click',event=>{const button=event.target.closest('[data-action]');if(!button)return;if(button.dataset.action==='qty')updateCartLine(button.dataset.key,Number(button.dataset.delta));if(button.dataset.action==='remove')updateCartLine(button.dataset.key,-999);});
    $('#cartOpen').addEventListener('click',openCart);$('#dockCart').addEventListener('click',openCart);$('#cartClose').addEventListener('click',closeCart);$('#drawerBackdrop').addEventListener('click',closeCart);
    $('#emptyBrowse').addEventListener('click',()=>{closeCart();document.getElementById('menu').scrollIntoView({behavior:'smooth'});});
    $('#checkoutStart').addEventListener('click',()=>{if(!state.cart.length)return;closeCart();renderCart();openModal('checkoutModal');});
    $$('[name="fulfillment"]').forEach(input=>input.addEventListener('change',()=>{
      const dinein=$('[name="fulfillment"]:checked').value==='dinein';
      $('#tableFields').style.display=dinein?'grid':'none';
      const deliveryFields=$('#deliveryFields');if(deliveryFields)deliveryFields.hidden=dinein;
      if(!dinein){$('#checkoutTableNo').value='';$('#checkoutSeatNo').value='';$('#checkoutTableId').value='';$('#checkoutTableFee').value='0';$('#checkoutTableSummary').textContent='میز برای سفارش بیرون‌بر لازم نیست';$('#checkoutTotal').textContent=money(cartTotal());}
    }));
    $('#checkoutForm').addEventListener('submit',submitCheckout);
    const initialDinein=$('[name="fulfillment"]:checked')?.value==='dinein';if($('#deliveryFields'))$('#deliveryFields').hidden=initialDinein;
    $('#openFloorplan')?.addEventListener('click',openCheckoutFloorplan);
    $('#checkoutPartySize')?.addEventListener('change',()=>{if($('#floorplanModal').classList.contains('is-open'))openCheckoutFloorplan();});
    $('#simulatePaymentSuccess').addEventListener('click',()=>processDemoPayment(true));$('#simulatePaymentFail').addEventListener('click',()=>processDemoPayment(false));
    $('#receiptDone').addEventListener('click',()=>{const fromAdmin=$('#adminModal')?.classList.contains('is-open') || false;closeModal('receiptModal');if(fromAdmin)return;document.getElementById('tracking').scrollIntoView({behavior:'smooth',block:'center'});if(state.currentOrder){$('#trackingForm [name="orderNumber"]').value=state.currentOrder.number;$('#trackingForm [name="phone"]').value=state.currentOrder.phone||'';}});
    $('#ticketTabs').addEventListener('click',event=>{const tab=event.target.closest('[data-ticket]');if(!tab)return;state.activeTicket=tab.dataset.ticket;$$('.ticket-tab').forEach(x=>x.classList.toggle('is-active',x===tab));renderReceiptTicket();});
    $('#printTicket').addEventListener('click',printCurrentTicket);
    $('#trackingForm').addEventListener('submit',trackOrder);
    $$('.admin-open').forEach(button=>button.addEventListener('click',openAdmin));
    $('#adminLoginForm')?.addEventListener('submit',loginAdmin);$('#adminRefresh')?.addEventListener('click',refreshAdmin);$('#adminExit')?.addEventListener('click',logoutAdmin);$('#adminLogout')?.addEventListener('click',logoutAdmin);
    $('#adminTabs')?.addEventListener('click',event=>{const button=event.target.closest('[data-filter]');if(!button)return;state.activeAdminFilter=button.dataset.filter;renderAdmin();});
    $('#adminBoard')?.addEventListener('change',event=>{const select=event.target.closest('select[data-action]');if(!select)return;if(select.dataset.action==='order-status')updateOrderStatus(select.dataset.id,select.value);if(select.dataset.action==='ticket-status')updateTicketStatus(select.dataset.ticketId,select.dataset.orderId,select.value);});
    $('#adminBoard')?.addEventListener('click',event=>{const button=event.target.closest('[data-action="view-ticket"]');if(button)openTicketFromAdmin(button.dataset.orderId,button.dataset.station);});
    $$('.modal-close').forEach(button=>button.addEventListener('click',()=>{const layer=button.closest('.modal-layer');if(layer)closeModal(layer.id);}));
    $$('.modal-layer').forEach(layer=>layer.addEventListener('click',event=>{if(event.target===layer)closeModal(layer.id);}));
    document.addEventListener('keydown',event=>{if(event.key==='Escape'){closeCart();$$('.modal-layer.is-open').forEach(layer=>closeModal(layer.id));}});
    $$('.nav-link,.dock-link[href]').forEach(link=>link.addEventListener('click',()=>{const href=link.getAttribute('href');if(!href?.startsWith('#'))return;$$('.nav-link,.dock-link').forEach(x=>x.classList.toggle('is-active',x.getAttribute('href')===href));}));
  }

  function setupReveal(){
    const nodes=$$('.reveal');
    if(!('IntersectionObserver'in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches){nodes.forEach(x=>x.classList.add('is-visible'));return;}
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.12,rootMargin:'0px 0px -35px 0px'});
    nodes.forEach(node=>observer.observe(node));
  }
  function setupNavSpy(){
    const sections=['home','menu','story','tracking'].map(id=>document.getElementById(id)).filter(Boolean);
    if(!('IntersectionObserver'in window))return;
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){const id=entry.target.id;$$('.nav-link,.dock-link').forEach(link=>link.classList.toggle('is-active',link.getAttribute('href')===`#${id}`));}}),{rootMargin:'-35% 0px -55% 0px'});
    sections.forEach(section=>observer.observe(section));
  }
  function init(){
    setupEvents();renderMenu();renderCart();setupReveal();setupNavSpy();
    window.setTimeout(()=>$('#loader').classList.add('is-hidden'),850);
    if(API_BASE){
      apiRequest('/api/health').then(()=>showToast('اتصال به سرور فعال است.','success')).catch(()=>showToast('سرور در دسترس نیست؛ تنظیم آدرس API را بررسی کنید.','error'));
      loadRemoteMenu().catch(error=>showToast(`دریافت منوی سرور ناموفق بود: ${error.message}`,'error'));
    } else window.setTimeout(()=>showToast('نسخه محلی نمایشی فعال است؛ سفارش‌ها در همین مرورگر ذخیره می‌شوند.'),1100);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
