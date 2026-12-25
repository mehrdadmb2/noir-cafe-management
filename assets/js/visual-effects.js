/* NOIR Café · lightweight React Bits-inspired controls (TimeWheel + ActivityRibbon). */
(() => {
  'use strict';
  const formatFa = value => new Intl.NumberFormat('fa-IR').format(Number(value || 0));
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function initTimeWheel(root) {
    if (root.dataset.wheelReady === '1') return;
    const targetId = root.dataset.target || '';
    const input = (targetId && document.getElementById(targetId)) || root.querySelector('input[type="hidden"],input[data-time-value]');
    const hourColumn = root.querySelector('[data-time-hours]');
    const minuteColumn = root.querySelector('[data-time-minutes]');
    if (!hourColumn || !minuteColumn) return;
    root.dataset.wheelReady = '1';

    const step = clamp(Math.round(Number(root.dataset.minuteStep || 15)), 1, 30);
    const hours = Array.from({ length: 15 }, (_, i) => i + 8); // 08:00–22:00
    const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step).filter(v => v < 60);
    const read = () => {
      const [rawHour, rawMinute] = String(input?.value || '17:30').split(':').map(Number);
      return {
        h: clamp(Number.isFinite(rawHour) ? rawHour : 17, 8, 22),
        m: minutes.includes(rawMinute) ? rawMinute : minutes.reduce((best, v) => Math.abs(v - (rawMinute || 0)) < Math.abs(best - (rawMinute || 0)) ? v : best, minutes[0] || 0)
      };
    };
    let selected = read();
    let syncing = false;
    const pad = n => String(n).padStart(2, '0');
    const valueOf = () => `${pad(selected.h)}:${pad(selected.m)}`;

    const updateInput = () => {
      if (!input) return;
      input.value = valueOf();
      input.dispatchEvent(new Event('change', { bubbles: true }));
      root.dispatchEvent(new CustomEvent('noir:timechange', { bubbles: true, detail: { value: input.value } }));
      root.setAttribute('data-selected-time', input.value);
    };

    const centerSelected = column => {
      const active = column.querySelector('.is-selected');
      if (!active) return;
      syncing = true;
      column.scrollTo({ top: Math.max(0, active.offsetTop - (column.clientHeight - active.offsetHeight) / 2), behavior: 'auto' });
      requestAnimationFrame(() => { syncing = false; });
    };

    const renderColumn = (column, values, kind, current) => {
      column.innerHTML = values.map(value => `<button type="button" role="option" aria-selected="${value === current}" data-value="${value}" class="${value === current ? 'is-selected' : ''}">${pad(value)}</button>`).join('');
      column.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
        selected[kind] = Number(button.dataset.value);
        render();
        updateInput();
      }));
      centerSelected(column);
    };
    const render = () => {
      renderColumn(hourColumn, hours, 'h', selected.h);
      renderColumn(minuteColumn, minutes, 'm', selected.m);
      const hint = root.querySelector('.time-wheel-hint');
      if (hint) hint.textContent = `زمان انتخاب‌شده: ${pad(selected.h)}:${pad(selected.m)}`;
    };

    const attachScrollSelect = (column, kind, values) => {
      let timer = 0;
      column.addEventListener('scroll', () => {
        if (syncing) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          const center = column.getBoundingClientRect().top + column.clientHeight / 2;
          const buttons = [...column.querySelectorAll('button')];
          let closest = null, distance = Infinity;
          for (const button of buttons) {
            const rect = button.getBoundingClientRect();
            const d = Math.abs(rect.top + rect.height / 2 - center);
            if (d < distance) { distance = d; closest = button; }
          }
          if (!closest) return;
          const value = Number(closest.dataset.value);
          if (values.includes(value) && selected[kind] !== value) {
            selected[kind] = value;
            render();
            updateInput();
          }
        }, 90);
      }, { passive: true });
      column.addEventListener('keydown', event => {
        if (!['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const index = values.indexOf(selected[kind]);
        const jump = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : event.key === 'PageUp' ? -4 : event.key === 'PageDown' ? 4 : event.key === 'Home' ? -999 : 999;
        const next = clamp(index + jump, 0, values.length - 1);
        selected[kind] = values[next]; render(); updateInput();
      });
    };

    attachScrollSelect(hourColumn, 'h', hours);
    attachScrollSelect(minuteColumn, 'm', minutes);
    render();
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', root.getAttribute('aria-label') || 'انتخاب زمان');
  }

  function initActivityRibbon(root) {
    if (root.dataset.ribbonReady === '1') return;
    root.dataset.ribbonReady = '1';
    const range = root.querySelector('input[type="range"]');
    const output = root.querySelector('[data-ribbon-value], [data-ribbon-readout]');
    const stamp = root.querySelector('[data-ribbon-stamp]');
    const line = root.querySelector('[data-ribbon-line]');
    if (!range || !output) return;
    const values = String(root.dataset.values || '').split(',').map(Number).filter(Number.isFinite);
    const labels = String(root.dataset.labels || '').split(',');
    if (!values.length) return;
    range.max = String(values.length - 1);
    range.value = String(clamp(Number(range.value || values.length - 1), 0, values.length - 1));
    const apply = () => {
      const index = clamp(Number(range.value), 0, values.length - 1);
      output.textContent = `${formatFa(values[index] || 0)} ${root.dataset.unit || 'تومان'}`.trim();
      if (stamp) stamp.textContent = labels[index] || '';
      if (line && values.length > 1) {
        const max = Math.max(1, ...values);
        const points = values.map((value, i) => `${i / (values.length - 1) * 100},${100 - value / max * 100}`).join(' ');
        line.setAttribute('points', points);
      }
    };
    range.addEventListener('input', apply, { passive: true });
    apply();
  }

  function refresh(root = document) {
    root.querySelectorAll?.('[data-time-wheel]').forEach(initTimeWheel);
    root.querySelectorAll?.('[data-activity-ribbon]').forEach(initActivityRibbon);
  }
  window.NOIRVisuals = { refresh };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => refresh(), { once: true });
  else refresh();
})();
