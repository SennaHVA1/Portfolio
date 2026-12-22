(function () {
  'use strict';
  const $ = function (s) { return document.querySelector(s); };
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /* Melding */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }

  /* Mobiel menu */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.textContent = open ? 'Sluit' : 'Menu';
  }
  burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
  });

  /* Mailadres kopiëren */
  $('#copyMail').addEventListener('click', function () {
    const done = function () { toast('Mailadres gekopieerd'); };
    const fail = function () { toast('Kopiëren lukte niet. Selecteer het adres hierboven.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText('sennahogendoorn2005@gmail.com').then(done, fail);
  });

  /* ── Failover-demo ──
     Drie Galera-nodes achter MaxScale. Eén node krijgt de schrijfacties. Valt die weg,
     dan neemt een andere het over. Zonder meerderheid (2 van 3) stopt het cluster. */
  (function () {
    const demo = $('#demo'), svg = demo.querySelector('svg');
    const btns = demo.querySelector('.demo-btns'), status = demo.querySelector('.demo-status');
    const X = [90, 240, 390], Y = 392;
    const up = [true, true, true];
    let writer = 0;

    // isometrische kubus, zelfde 30 graden als het logo
    function cube(x, y, a, h, cls, attrs) {
      const b = a * Math.tan(Math.PI / 6);
      const p = function (pts) { return pts.map(function (q) { return (x + q[0]).toFixed(1) + ',' + (y + q[1]).toFixed(1); }).join(' '); };
      return '<g class="cube ' + cls + '" ' + (attrs || '') + '>' +
        '<polygon class="l" points="' + p([[-a, 0], [0, b], [0, b + h], [-a, h]]) + '"/>' +
        '<polygon class="r" points="' + p([[a, 0], [0, b], [0, b + h], [a, h]]) + '"/>' +
        '<polygon class="t" points="' + p([[0, -b], [a, 0], [0, b], [-a, 0]]) + '"/>' +
        '<path class="x" d="M' + (x - 22) + ' ' + (y + h / 2 - 22) + 'l44 44m0-44l-44 44"/></g>';
    }

    // quadcopter in dezelfde isometrische hoek; rotoren draaien en de camera hangt eronder
    function drone(x, y, i, online) {
      const arms = [[-38, -12], [38, -12], [-38, 16], [38, 16]];
      const rotor = function (a) {
        return '<path class="mast" d="M' + a[0] + ' ' + a[1] + 'v-9"/><g transform="translate(' + a[0] + ' ' + (a[1] - 10) + ') scale(1 .42)">' +
          '<circle class="disc" r="24"/><g class="blade"><path d="M-23 -3L23 3M-3 0h6"/></g><circle class="hub" r="4"/></g>';
      };
      const arm = function (a) { return '<path class="arm" d="M0 2L' + a[0] + ' ' + a[1] + '"/>'; };
      return '<g transform="translate(' + x + ' ' + y + ')"><g class="drone' + (online ? '' : ' lost') + '" style="--n:' + i + '">' +
        arms.slice(0, 2).map(arm).join('') + arms.slice(0, 2).map(rotor).join('') +
        '<path class="leg" d="M-15 8l-7 17m-7 0h15M15 8l7 17m-7 0h15"/>' +
        arms.slice(2).map(arm).join('') +
        '<polygon class="l" points="-21,0 0,11 0,22 -14,15 -21,8"/><polygon class="r" points="21,0 0,11 0,22 14,15 21,8"/>' +
        '<polygon class="t" points="0,-11 21,0 0,11 -21,0"/><polygon class="cap" points="0,-6 11,0 0,6 -11,0"/>' +
        '<circle class="cam" cx="0" cy="23" r="6.5"/><circle class="lens" cx="-1.5" cy="23.5" r="2.6"/>' +
        '<circle class="led" cx="-11" cy="10" r="2.6"/><circle class="led" cx="11" cy="10" r="2.6"/>' +
        arms.slice(2).map(rotor).join('') + '</g></g>';
    }
    // sleuven en lampje op de servers
    function slots(x, y, on) {
      let r = '';
      [12, 24, 36].forEach(function (d) { r += '<path class="slot" d="M' + (x - 34) + ' ' + (y + d + 4.6) + 'l22 12.7"/>'; });
      return r + '<circle class="led' + (on ? '' : ' off') + '" cx="' + (x - 7) + '" cy="' + (y + 32) + '" r="2.8"/>';
    }

    function draw() {
      const alive = up.filter(Boolean).length, quorum = alive >= 2;
      let s = '';
      X.forEach(function (x, i) {
        const live = quorum && i === writer;
        s += '<path class="link' + (live ? ' live' : '') + '" d="M240 262L' + x + ' ' + (Y - 24) + '"/>';
      });
      [0, 1].forEach(function (i) {
        if (up[i] && up[i + 1]) s += '<path class="link" d="M' + (X[i] + 42) + ' ' + (Y + 24) + 'H' + (X[i + 1] - 42) + '"/>';
      });
      [[84, 74], [240, 58], [396, 74]].forEach(function (d, i) {
        s += '<path class="link' + (quorum ? ' live' : '') + '" d="M' + d[0] + ' ' + (d[1] + 34) + 'L240 204"/>' + drone(d[0], d[1], i, quorum);
      });
      s += cube(240, 212, 44, 30, 'box') + '<text x="350" y="238">MaxScale</text>';
      X.forEach(function (x, i) {
        s += cube(x, Y, 42, 48, up[i] ? (quorum && i === writer ? 'writer' : '') : 'down', 'data-node="' + i + '"') + (up[i] ? slots(x, Y, quorum) : '') +
          '<text x="' + x + '" y="496">Node ' + (i + 1) + '</text>';
      });
      svg.innerHTML = s;

      btns.querySelectorAll('button').forEach(function (b, i) {
        b.textContent = (up[i] ? 'Haal ' : 'Herstel ') + (i + 1) + (up[i] ? ' neer' : '');
        b.setAttribute('aria-label', (up[i] ? 'Haal node ' : 'Herstel node ') + (i + 1) + (up[i] ? ' neer' : ''));
        b.setAttribute('aria-pressed', String(!up[i]));
      });

      const w = writer + 1;
      const down = up.map(function (v, i) { return v ? 0 : i + 1; }).filter(Boolean);
      status.textContent =
        alive === 3 ? 'Alles draait. Node ' + w + ' krijgt de schrijfacties, de andere twee houden dezelfde data bij.' :
        alive === 2 ? 'Node ' + down[0] + ' ligt eruit. Het verkeer loopt via node ' + w + '. Er is nog een meerderheid, dus het cluster draait door.' :
        alive === 1 ? 'Nog maar één node over. Zonder meerderheid weigert het cluster verzoeken, zodat de data niet uit elkaar gaat lopen.' :
        'Alles ligt plat. Tijd om je back-ups te testen.';
    }

    function toggle(i) {
      up[i] = !up[i];
      if (!up[writer] && up.some(Boolean)) writer = up.indexOf(true);
      draw();
      // drie kruizen op een rij
      if (!up.some(Boolean)) toast('❌❌❌ Ajax is de beste club van Nederland');
    }

    X.forEach(function (_, i) {
      const b = document.createElement('button');
      b.type = 'button';
      b.addEventListener('click', function () { toggle(i); });
      btns.appendChild(b);
    });
    svg.addEventListener('click', function (e) {
      const n = e.target.closest('[data-node]');
      if (n) toggle(+n.dataset.node);
    });
    draw();
  }());

  /* ── Easter eggs ── (niet verder lezen als je ze zelf wilt vinden) */

  // 1. Pokémon: trainer card in de console
  (function () {
    const g = 'color:#b98512;font-weight:bold;font-family:monospace', n = 'font-family:monospace';
    console.log('%c★ TRAINER CARD: SENNA HOGENDOORN ★', g);
    console.log('%cHP   100 / 100\nATK  Penetration testing\nDEF  SOC-analyse\nSPD  Python, Linux, Docker\nBadges: HvA \'25, Breinstein, SIVON\nLocatie: Purmerend', n);
    console.log('%cGoed bezig, trainer. Nog vier te gaan.', g);
  }());

  // 2. Formule 1: zes keer snel van kant wisselen
  (function () {
    let times = [];
    document.addEventListener('modechange', function () {
      const now = Date.now();
      times = times.filter(function (t) { return now - t < 6000; }).concat(now);
      if (times.length < 6) return;
      times = [];
      toast('DRS open 🏎️');
      if (still.matches) return;
      const car = document.createElement('div');
      car.className = 'f1';
      car.textContent = '🏎️';
      car.addEventListener('animationend', function () { car.remove(); });
      document.body.appendChild(car);
    });
  }());

  // 3. Marvel: Konami-code
  (function () {
    const SEQ = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let pos = 0;
    document.addEventListener('keydown', function (e) {
      pos = e.key === SEQ[pos] ? pos + 1 : (e.key === SEQ[0] ? 1 : 0);
      if (pos === SEQ.length) { pos = 0; toast('S.H.I.E.L.D. clearance level 7. Welkom, Kazuhisa Hashimoto.'); }
    });
  }());

  // 4. Ajax: zit in de failover-demo

  // 5. Jordan: 23 keer op het logo onderaan
  (function () {
    let n = 0, t;
    $('#footLogo').addEventListener('click', function () {
      clearTimeout(t);
      t = setTimeout(function () { n = 0; }, 4000);
      if (++n === 23) { n = 0; toast('👟 Wings. Air Jordan 1 High OG'); }
    });
  }());
}());
