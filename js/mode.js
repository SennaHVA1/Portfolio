/* Aanval / verdediging. Laadt in de <head>, zodat de juiste kant er meteen staat. */
(function () {
  'use strict';
  const KEY = 'senna_mode';
  const root = document.documentElement;
  const COLORS = { attack: '#0f0f0e', defense: '#f6f6f4' };

  function apply(mode) {
    root.dataset.mode = mode;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = COLORS[mode];
    document.querySelectorAll('input[name="mode"]').forEach(function (i) { i.checked = i.value === mode; });
  }

  let running = null; // lopende veeg
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  let current = saved === 'defense' ? 'defense' : 'attack'; // gekozen kant, ook als de veeg nog moet beginnen
  apply(current);

  function set(mode) {
    if (!COLORS[mode] || mode === current) return;
    current = mode;
    try { localStorage.setItem(KEY, mode); } catch (e) {}

    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !document.startViewTransition) {
      apply(mode);
    } else {
      const vt = document.startViewTransition(function () { apply(mode); });
      running = vt;
      const clear = function () { if (running === vt) running = null; };
      vt.finished.then(clear, clear);
      vt.ready.then(function () {
        // Rand loopt 30 graden schuin, net als de naad in het logo.
        const w = innerWidth, h = innerHeight, rise = w * Math.tan(Math.PI / 6);
        const edge = function (c, far) {
          return 'polygon(0px ' + c + 'px, ' + w + 'px ' + (c + rise) + 'px, ' +
                 w + 'px ' + far + 'px, 0px ' + far + 'px)';
        };
        const frames = mode === 'attack'
          ? [edge(-rise, -rise - h), edge(h, -rise - h)]
          : [edge(h, h + rise + h), edge(-rise, h + rise + h)];
        root.animate({ clipPath: frames }, {
          duration: 750, easing: 'cubic-bezier(0.65, 0, 0.2, 1)',
          pseudoElement: '::view-transition-new(root)'
        });
      }).catch(function () {}); // snel dubbelklikken breekt de vorige veeg af
    }
    document.dispatchEvent(new CustomEvent('modechange', { detail: mode }));
  }

  document.addEventListener('DOMContentLoaded', function () { apply(current); });
  document.addEventListener('change', function (e) { if (e.target.name === 'mode') set(e.target.value); });
  document.addEventListener('click', function (e) {
    // Tijdens de veeg komt een klik op <html> terecht: rond af en geef hem door.
    if (running && e.isTrusted && e.target === root) {
      running.skipTransition();
      running = null;
      requestAnimationFrame(function () {
        const hit = document.elementFromPoint(e.clientX, e.clientY);
        if (hit) hit.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      });
      return;
    }
    const el = e.target.closest('[data-set-mode]');
    if (el) set(el.dataset.setMode);
  });
}());
