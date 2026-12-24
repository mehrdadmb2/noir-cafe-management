/* NOIR Café lightweight interaction layer.
 * HoloMosaic background is loaded separately on all customer and staff pages; this helper only handles lightweight controls.
 * Only lightweight interaction controls remain; the HoloMosaic shader is isolated in its own background script.
 */
(() => {
  'use strict';
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
  const formatFa = value => new Intl.NumberFormat('fa-IR').format(Number(value || 0));

  function initTimeWheel() {
    document.querySelectorAll('[data-time-wheel]').forEach(root => {
      if (root.dataset.wheelReady === '1') return;
      root.dataset.wheelReady = '1';
      const input = root.querySelector('input[type="hidden"],input[data-time-value]');
      const hourColumn = root.querySelector('[data-time-hours]');
      const minuteColumn = root.querySelector('[data-time-minutes]');
      if (!hourColumn || !minuteColumn) return;
      const minuteStep = Math.max(5, Number(root.dataset.minuteStep || 15));
      const hours = Array.from({ length: 14 }, (_, i) => i + 9);
      const minutes = Array.from({ length: 60 / minuteStep }, (_, i) => i * minuteStep);
      const read = () => {
        const value = input?.value || '09:00';
        const [h, m] = value.split(':').map(Number);
        return { h: Number.isFinite(h) ? h : 9, m: Number.isFinite(m) ? m : 0 };
      };
      let selected = read();
      const renderColumn = (column, values, kind, current) => {
        column.innerHTML = values.map(value => `<button type="button" data-value="${value}" class="${value === current ? 'is-selected' : ''}" aria-pressed="${value === current}">${String(value).padStart(2,'0')}</button>`).join('');
        column.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
          selected[kind] = Number(button.dataset.value);
          if (kind === 'm' && selected.m >= 60) selected.m = 0;
          const time = `${String(selected.h).padStart(2,'0')}:${String(selected.m).padStart(2,'0')}`;
          if (input) input.value = time;
          renderColumn(hourColumn, hours, 'h', selected.h);
          renderColumn(minuteColumn, minutes, 'm', selected.m);
          root.dispatchEvent(new CustomEvent('noir:timechange', { bubbles: true, detail: { value: time } }));
        }, { passive: true }));
      };
      renderColumn(hourColumn, hours, 'h', selected.h);
      renderColumn(minuteColumn, minutes, 'm', selected.m);
    });
  }

  function initActivityRibbon() {
    document.querySelectorAll('[data-activity-ribbon]').forEach(root => {
      if (root.dataset.ribbonReady === '1') return;
      root.dataset.ribbonReady = '1';
      const range = root.querySelector('input[type="range"]');
      const output = root.querySelector('[data-ribbon-value]');
      const line = root.querySelector('[data-ribbon-line]');
      if (!range || !output) return;
      const values = String(root.dataset.values || '').split(',').map(Number).filter(Number.isFinite);
      const apply = () => {
        const index = Math.max(0, Math.min(values.length - 1, Number(range.value)));
        output.textContent = `${formatFa(values[index] || 0)} ${root.dataset.unit || ''}`.trim();
        if (line && values.length > 1) {
          const max = Math.max(1, ...values);
          const points = values.map((value, i) => `${i / (values.length - 1) * 100},${100 - value / max * 100}`).join(' ');
          line.setAttribute('points', points);
        }
      };
      range.addEventListener('input', apply, { passive: true });
      apply();
    });
  }

  function refresh() { initTimeWheel(); initActivityRibbon(); }
  window.NOIRVisuals = { refresh };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh, { once: true });
  else refresh();
})();
