/* NOIR visual layer — lightweight vanilla adaptations of React Bits concepts.
 * HoloMosaic, ActivityRibbon and TimeWheel are implemented without a React
 * runtime so the static GitHub Pages build stays dependency-free.
 */
(() => {
  'use strict';
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
  const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches || false;
  const mobile = window.matchMedia?.('(max-width: 760px)').matches || false;

  function initHoloMosaic() {
    const canvas = document.getElementById('holoMosaic') || document.querySelector('[data-holo-mosaic]');
    if (!canvas || reduce) return;
    const context = canvas.getContext('2d', { alpha: true, desynchronized: true });
    if (!context) return;
    const host = canvas.parentElement || document.body;
    let width = 0, height = 0, dpr = 1, frame = 0, last = 0, visible = true;
    let pointer = { x: -1000, y: -1000, active: false, at: 0 };
    const waves = [];
    const tile = mobile ? 58 : 46;
    const tickMs = mobile ? 85 : 42;
    const startAt = performance.now();
    const resize = () => {
      const box = host.getBoundingClientRect();
      width = Math.max(1, box.width); height = Math.max(1, box.height);
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.15 : 1.5);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      canvas.style.width = '100%'; canvas.style.height = '100%';
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const observer = new ResizeObserver(resize); observer.observe(host); resize();
    const visibility = new IntersectionObserver(entries => { visible = entries[0]?.isIntersecting ?? true; if (visible) wake(); });
    visibility.observe(host);
    function wake() { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw); }
    function point(event) {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top, active: true, at: performance.now() };
      wake();
    }
    host.addEventListener('pointermove', point, { passive: true });
    host.addEventListener('pointerleave', () => { pointer.active = false; wake(); }, { passive: true });
    host.addEventListener('click', event => {
      const rect = canvas.getBoundingClientRect();
      waves.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, at: performance.now() });
      if (waves.length > 4) waves.shift(); wake();
    }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); else { cancelAnimationFrame(frame); frame = 0; } });
    function draw(now) {
      frame = 0;
      if (!visible || document.hidden) return;
      if (now - last < tickMs) { wake(); return; }
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      context.clearRect(0, 0, width, height);
      const intro = Math.min(1, (now - startAt) / 1900);
      if (pointer.active && now - pointer.at > 1500) pointer.active = false;
      const cols = Math.ceil(width / tile), rows = Math.ceil(height / tile);
      const px = pointer.active ? pointer.x : width * .54, py = pointer.active ? pointer.y : height * .32;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * tile, y = row * tile;
          const cx = x + tile / 2, cy = y + tile / 2;
          const dx = cx - px, dy = cy - py;
          const dist = Math.hypot(dx, dy);
          const hover = pointer.active ? Math.max(0, 1 - dist / (mobile ? 210 : 300)) : 0;
          const wave = waves.reduce((sum, item) => {
            const age = (now - item.at) / 1000;
            if (age > 2.6) return sum;
            const delta = Math.abs(Math.hypot(cx - item.x, cy - item.y) - age * 330);
            return sum + Math.max(0, 1 - delta / 32) * Math.max(0, 1 - age / 2.6);
          }, 0);
          const phase = (cx * .006 + cy * .009 + now * .00018) % (Math.PI * 2);
          const light = Math.max(0, Math.sin(phase + Math.sin(cy * .009) * .6));
          const alpha = (.035 + light * .11 + hover * .16 + wave * .12) * intro;
          if (alpha < .014) continue;
          const hue = 266 + Math.sin(phase + col * .17) * 25 + hover * 14;
          const shade = context.createLinearGradient(x, y, x + tile, y + tile);
          shade.addColorStop(0, `hsla(${hue}, 76%, ${35 + light * 16}%, ${alpha})`);
          shade.addColorStop(1, `hsla(${hue + 35}, 92%, ${45 + hover * 12}%, ${alpha * .55})`);
          const pullX = pointer.active ? (dx / Math.max(1, dist)) * hover * 1.8 : 0;
          const pullY = pointer.active ? (dy / Math.max(1, dist)) * hover * 1.8 : 0;
          const inset = 2.4 + ((col * 7 + row * 11) % 4) * .5;
          context.save();
          context.translate(pullX, pullY);
          context.fillStyle = shade;
          context.beginPath();
          if (typeof context.roundRect === 'function') context.roundRect(x + inset, y + inset, tile - inset * 2, tile - inset * 2, 7);
          else context.rect(x + inset, y + inset, tile - inset * 2, tile - inset * 2);
          context.fill();
          context.strokeStyle = `rgba(227,197,255,${alpha * .8})`;
          context.lineWidth = .65;
          context.stroke();
          if (light > .86 || hover > .78 || wave > .8) {
            context.fillStyle = `rgba(255,239,218,${Math.min(.32, alpha * 1.8)})`;
            context.fillRect(cx + pullX, cy + pullY, 2, 2);
          }
          context.restore();
        }
      }
      for (let i = waves.length - 1; i >= 0; i--) if (now - waves[i].at > 2600) waves.splice(i, 1);
      if (pointer.active || waves.length || intro < 1 || (Math.floor(now / 600) % 8 === 0)) wake();
    }
    wake();
    window.addEventListener('resize', resize, { passive: true });
  }

  function initPointerCards() {
    if (!finePointer || reduce) return;
    const cards = document.querySelectorAll('.workspace-card,.workspace-shortcut,.station-card,.glass-panel,.floorplan-shell');
    cards.forEach(card => {
      let pending = false, x = 0, y = 0;
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        x = (event.clientX - rect.left) / Math.max(1, rect.width);
        y = (event.clientY - rect.top) / Math.max(1, rect.height);
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => {
          card.style.setProperty('--mx', `${x * 100}%`);
          card.style.setProperty('--my', `${y * 100}%`);
          if (card.classList.contains('workspace-shortcut') || card.classList.contains('station-card')) {
            card.style.setProperty('--rx', `${(0.5-y)*2.2}deg`);
            card.style.setProperty('--ry', `${(x-0.5)*2.2}deg`);
          }
          pending = false;
        });
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--rx'); card.style.removeProperty('--ry');
      }, { passive: true });
    });
  }

  function initTimeWheel() {
    document.querySelectorAll('[data-time-wheel]').forEach(root => {
      const target = document.getElementById(root.dataset.target || 'reservationTime');
      if (!target || root.dataset.ready === 'true') return;
      root.dataset.ready = 'true';
      const hours = Array.from({ length: 14 }, (_, i) => i + 9);
      const minutes = [0, 15, 30, 45];
      root.innerHTML = `<div class="time-wheel-column" data-time-part="hour" role="listbox" aria-label="ساعت">${hours.map(hour => `<button type="button" role="option" data-value="${hour}" aria-selected="false">${String(hour).padStart(2,'0')}</button>`).join('')}</div><span class="time-wheel-colon">:</span><div class="time-wheel-column" data-time-part="minute" role="listbox" aria-label="دقیقه">${minutes.map(minute => `<button type="button" role="option" data-value="${minute}" aria-selected="false">${String(minute).padStart(2,'0')}</button>`).join('')}</div><span class="time-wheel-hint">با لمس، اسکرول یا کلیدهای بالا و پایین زمان را تنظیم کن</span>`;
      const hourCol = root.querySelector('[data-time-part="hour"]');
      const minuteCol = root.querySelector('[data-time-part="minute"]');
      let lock = false, scrollTimer = 0;
      const update = (hour, minute, notify = true) => {
        const h = Math.max(9, Math.min(22, Number(hour) || 9));
        const m = minutes.reduce((best, item) => Math.abs(item - Number(minute)) < Math.abs(best - Number(minute)) ? item : best, 0);
        target.value = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
        [hourCol, minuteCol].forEach(col => col.querySelectorAll('button').forEach(btn => {
          const active = Number(btn.dataset.value) === (col === hourCol ? h : m);
          btn.classList.toggle('is-selected', active); btn.setAttribute('aria-selected', String(active));
        }));
        if (notify) target.dispatchEvent(new Event('change', { bubbles: true }));
        return { h, m };
      };
      const scrollToValue = (col, value) => {
        const btn = col.querySelector(`[data-value="${value}"]`);
        if (btn) col.scrollTo({ top: btn.offsetTop - (col.clientHeight - btn.offsetHeight) / 2, behavior: reduce ? 'auto' : 'smooth' });
      };
      const initial = String(target.value || '17:30').split(':').map(Number);
      const current = update(initial[0], initial[1], false);
      scrollToValue(hourCol, current.h); scrollToValue(minuteCol, current.m);
      [hourCol, minuteCol].forEach(col => {
        col.addEventListener('click', event => {
          const btn = event.target.closest('button[data-value]'); if (!btn) return;
          const now = target.value.split(':').map(Number);
          const next = col === hourCol ? update(btn.dataset.value, now[1]) : update(now[0], btn.dataset.value);
          scrollToValue(hourCol, next.h); scrollToValue(minuteCol, next.m);
        });
        col.addEventListener('scroll', () => {
          if (lock) return;
          clearTimeout(scrollTimer);
          scrollTimer = setTimeout(() => {
            const buttons = [...col.querySelectorAll('button')];
            const center = col.scrollTop + col.clientHeight / 2;
            const nearest = buttons.reduce((best, btn) => Math.abs(btn.offsetTop + btn.offsetHeight/2 - center) < Math.abs(best.offsetTop + best.offsetHeight/2 - center) ? btn : best, buttons[0]);
            if (!nearest) return;
            const now = target.value.split(':').map(Number);
            const next = col === hourCol ? update(nearest.dataset.value, now[1]) : update(now[0], nearest.dataset.value);
          }, 90);
        }, { passive: true });
        col.addEventListener('keydown', event => {
          if (!['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(event.key)) return;
          event.preventDefault();
          const now = target.value.split(':').map(Number);
          const list = col === hourCol ? hours : minutes;
          let index = list.indexOf(now[col === hourCol ? 0 : 1]);
          if (event.key === 'ArrowDown') index++;
          if (event.key === 'ArrowUp') index--;
          if (event.key === 'PageDown') index += 3;
          if (event.key === 'PageUp') index -= 3;
          if (event.key === 'Home') index = 0;
          if (event.key === 'End') index = list.length - 1;
          index = Math.max(0, Math.min(list.length - 1, index));
          const next = col === hourCol ? update(list[index], now[1]) : update(now[0], list[index]);
          scrollToValue(hourCol,next.h);scrollToValue(minuteCol,next.m);
        });
      });
    });
  }

  function initActivityRibbon() {
    document.querySelectorAll('[data-activity-ribbon]').forEach(card => {
      const slider = card.querySelector('input[type="range"]');
      const readout = card.querySelector('[data-ribbon-readout]');
      const stamp = card.querySelector('[data-ribbon-stamp]');
      if (!slider || !readout || !stamp) return;
      const values = (card.dataset.values || '').split(',').map(Number).filter(Number.isFinite);
      const labels = (card.dataset.labels || '').split(',');
      const apply = () => {
        const i = Number(slider.value) || 0;
        readout.textContent = `${new Intl.NumberFormat('fa-IR').format(values[i] || 0)} تومان`;
        stamp.textContent = labels[i] || '';
        card.style.setProperty('--ribbon-progress', `${values.length > 1 ? i / (values.length - 1) * 100 : 100}%`);
      };
      slider.addEventListener('input', apply, { passive: true }); apply();
    });
  }

  function initCrosshair() {
    if (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const hero = document.querySelector('.hero[data-crosshair]');
    if (!hero || !finePointer || reduce) return;
    hero.addEventListener('pointermove', event => {
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty('--cross-x', `${event.clientX - rect.left}px`);
      hero.style.setProperty('--cross-y', `${event.clientY - rect.top}px`);
    }, { passive: true });
  }

  function init() {
    initHoloMosaic(); initPointerCards(); initTimeWheel(); initActivityRibbon(); initCrosshair();
    document.documentElement.classList.add('noir-effects-ready');
  }
  window.NOIRVisuals = { refresh: () => { initPointerCards(); initActivityRibbon(); initTimeWheel(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
