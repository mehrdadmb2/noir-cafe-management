/* NOIR Café v1.7.0 — lightweight React Bits-inspired interactions.
   Vanilla JS only; no framework runtime, no extra canvas and no perpetual animation loops. */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
  const timeFmt = new Intl.DateTimeFormat('fa-IR', {
    timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });
  const dateFmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: 'Asia/Tehran', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
  const dateOnlyFmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: 'Asia/Tehran', year: 'numeric', month: 'long', day: 'numeric'
  });
  const compactDateFmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: 'Asia/Tehran', month: 'short', day: 'numeric'
  });
  const numberFmt = new Intl.NumberFormat('fa-IR');
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function updateClock() {
    const now = new Date();
    const time = timeFmt.format(now);
    const date = dateFmt.format(now);
    const compactDate = compactDateFmt.format(now);
    const isCompact = window.matchMedia?.('(max-width: 520px)').matches ?? false;
    $$('[data-noir-clock]').forEach(clock => {
      const t = $('[data-clock-time]', clock);
      const d = $('[data-clock-date]', clock);
      if (t && t.textContent !== time) t.textContent = time;
      const shownDate = isCompact ? compactDate : date;
      if (d && d.textContent !== shownDate) d.textContent = shownDate;
      if (d) d.title = date;
      clock.setAttribute('datetime', now.toISOString());
    });
  }

  function updateReservationDate() {
    const input = $('#reservationDate');
    const output = $('#reservationJalaliDate');
    if (!input || !output || !input.value) return;
    const parts = input.value.split('-').map(Number);
    if (parts.length !== 3 || parts.some(v => !Number.isFinite(v))) return;
    // Parse at local noon to avoid DST/UTC date rollover for date-only input values.
    const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0));
    output.textContent = `تاریخ شمسی: ${dateOnlyFmt.format(date)}`;
  }

  let revealObserver = null;
  function scanReveal(root = document) {
    if (!root) return;
    const nodes = [];
    if (root instanceof Element && root.matches('.reveal,.quick-page-card,.menu-card,.workspace-card,.station-card,.work-order,[data-magic-bento]')) nodes.push(root);
    nodes.push(...$$(
      '.reveal,.quick-page-card,.menu-card,.workspace-card,.station-card,.work-order,[data-magic-bento]',
      root
    ));
    if (!nodes.length) return;
    if (!('IntersectionObserver' in window) || reduceMotion) {
      nodes.forEach(node => { node.classList.add('is-visible', 'is-revealed'); node.dataset.noirReveal = 'done'; });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible', 'is-revealed');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -42px 0px' });
    }
    nodes.forEach((node, index) => {
      node.setAttribute('data-noir-reveal', '');
      if (node.dataset.noirReveal === 'done' || node.dataset.noirReveal === 'watching') return;
      node.dataset.noirReveal = 'watching';
      if (!node.dataset.revealDelay) node.dataset.revealDelay = String(index % 4);
      revealObserver.observe(node);
    });
  }

  function setupPointerGlow(root = document) {
    if (!finePointer || reduceMotion) return;
    const cards = [];
    if (root instanceof Element && root.matches('.quick-page-card,.menu-card,.workspace-card[data-bento],.station-card')) cards.push(root);
    cards.push(...$$('.quick-page-card,.menu-card,.workspace-card[data-bento],.station-card', root));
    cards.forEach(card => {
      if (card.dataset.pointerGlowReady) return;
      card.dataset.pointerGlowReady = '1';
      let raf = 0;
      let pointX = 50;
      let pointY = 50;
      card.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        pointX = Math.max(0, Math.min(100, (event.clientX - rect.left) / Math.max(1, rect.width) * 100));
        pointY = Math.max(0, Math.min(100, (event.clientY - rect.top) / Math.max(1, rect.height) * 100));
        if (raf) return;
        raf = requestAnimationFrame(() => {
          card.style.setProperty('--mx', `${pointX}%`);
          card.style.setProperty('--my', `${pointY}%`);
          card.classList.add('pointer-active');
          raf = 0;
        });
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        card.classList.remove('pointer-active');
      }, { passive: true });
    });
  }

  function setSendState(button, state, label) {
    if (!button) return;
    const normalized = ['ready', 'pending', 'success', 'error'].includes(state) ? state : 'ready';
    button.dataset.sendState = normalized;
    button.setAttribute('aria-busy', normalized === 'pending' ? 'true' : 'false');
    const labelNode = $('[data-send-label]', button);
    const glyphNode = $('[data-send-glyph]', button);
    if (labelNode && label !== undefined) labelNode.textContent = label;
    if (glyphNode) glyphNode.textContent = normalized === 'pending' ? '↗' : normalized === 'success' ? '✓' : normalized === 'error' ? '↻' : '➤';
  }

  function showThought(owner, message, state = 'working') {
    const scope = owner instanceof Element ? owner : document;
    const line = $('[data-submit-thought]', scope) || (scope.matches?.('[data-submit-thought]') ? scope : null);
    if (!line) return;
    const text = $('span', line);
    if (text && message) text.textContent = message;
    line.hidden = state === 'hide';
    line.classList.toggle('is-done', state === 'done');
    line.classList.toggle('is-error', state === 'error');
  }

  function closeStaffMenus(event) {
    $$('details[data-staff-access][open]').forEach(details => {
      if (event.type === 'keydown' && event.key === 'Escape') details.open = false;
      else if (event.type === 'pointerdown' && !details.contains(event.target)) details.open = false;
    });
  }

  function setupSegmentedControls(root = document) {
    // JellyRadio / RubberSegment behaviour: accessible active state and spring-like snap.
    $$('[data-jelly-radio],[data-rubber-segment]', root).forEach(group => {
      if (group.dataset.segmentReady) return;
      group.dataset.segmentReady = '1';
      const buttons = $$('button,[role="radio"]', group);
      const apply = active => {
        buttons.forEach((button, index) => {
          const selected = button === active;
          button.classList.toggle('is-active', selected);
          button.setAttribute('aria-checked', selected ? 'true' : 'false');
          button.tabIndex = selected ? 0 : -1;
        });
      };
      const initial = buttons.find(button => button.classList.contains('is-active') || button.getAttribute('aria-checked') === 'true') || buttons[0];
      if (initial) apply(initial);
      buttons.forEach(button => {
        button.addEventListener('click', () => apply(button));
        button.addEventListener('keydown', event => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
          event.preventDefault();
          const index = buttons.indexOf(button);
          const direction = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
          const next = buttons[(index + direction + buttons.length) % buttons.length];
          apply(next); next.focus(); next.click();
        });
      });
    });
  }

  function setupCounters(root = document) {
    const items = [];
    if (root instanceof Element && root.matches('.kpi-value[data-counter-value]')) items.push(root);
    items.push(...$$('.kpi-value[data-counter-value]', root));
    items.forEach(node => {
      if (node.dataset.counterReady === 'true') return;
      node.dataset.counterReady = 'true';
      const raw = Number(node.dataset.counterValue);
      if (!Number.isFinite(raw) || reduceMotion || !('IntersectionObserver' in window)) {
        node.textContent = Number.isFinite(raw) ? numberFmt.format(raw) : node.textContent;
        return;
      }
      const suffix = node.dataset.counterSuffix || '';
      const prefix = node.dataset.counterPrefix || '';
      let observer;
      observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        const duration = 620;
        const start = performance.now();
        const tick = now => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          node.textContent = `${prefix}${numberFmt.format(Math.round(raw * eased))}${suffix}`;
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, { threshold: .55 });
      observer.observe(node);
    });
  }

  function scan(root = document) {
    scanReveal(root);
    setupPointerGlow(root);
    setupSegmentedControls(root);
    setupCounters(root);
  }

  window.NOIRPolish = { scan, scanReveal, setSendState, showThought, updateClock };

  function init() {
    document.documentElement.classList.add('noir-motion-ready');
    updateClock();
    updateReservationDate();
    window.setInterval(updateClock, 1000);
    $('#reservationDate')?.addEventListener('change', updateReservationDate);
    $('#reservationDate')?.addEventListener('input', updateReservationDate);
    document.addEventListener('pointerdown', closeStaffMenus, true);
    document.addEventListener('keydown', closeStaffMenus);
    scan(document);
    document.addEventListener('noir:content-updated', event => scan(event.detail?.root || document));
    const dynamicRoot = $('#menuGrid') || $('#workspaceContent');
    if (dynamicRoot && 'MutationObserver' in window) {
      let timer = 0;
      const observer = new MutationObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(() => scan(dynamicRoot), 80);
      });
      observer.observe(dynamicRoot, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
