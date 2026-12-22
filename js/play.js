/* Kaarten bij Skills en het fraudespel bij het Telegram-project. */
(function () {
  'use strict';
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };

  /* ── Tekeningen op de kaarten: isometrisch, dezelfde 30 graden als het logo ── */
  const C = 0.866;
  function poly(pts, o) { return '<polygon points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" opacity="' + o + '"/>'; }
  function tile(x, y, s, o) { return poly([[x, y - s / 2], [x + s * C, y], [x, y + s / 2], [x - s * C, y]], o); }
  function cube(x, y, s, h) { // x, y: midden van het bovenvlak
    h = h || s;
    const w = s * C, d = s / 2;
    // eerst een dichte ondergrond, anders schijnt wat erachter staat erdoorheen
    return '<g class="solid">' + poly([[x - w, y], [x, y - d], [x + w, y], [x + w, y + h], [x, y + d + h], [x - w, y + h]], 1) + '</g>' +
      poly([[x - w, y], [x, y + d], [x, y + d + h], [x - w, y + h]], 0.62) + poly([[x + w, y], [x, y + d], [x, y + d + h], [x + w, y + h]], 0.36) + tile(x, y, s, 1);
  }
  function hex(x, y, r, o) { return poly([0, 1, 2, 3, 4, 5].map(function (i) { const a = Math.PI / 6 + i * Math.PI / 3; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }), o); }
  function line(pts, w, dash) { return '<polyline fill="none" stroke="currentColor" stroke-width="' + w + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/>'; }
  const ART = {
    scan: function () {
      const open = { '0,1': 1, '3,0': 1, '2,2': 1 };
      let s = '';
      for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) {
        const x = 88 + (a - b) * 24 * C, y = 46 + (a + b) * 12;
        s += open[a + ',' + b] ? cube(x, y - 22, 22) : tile(x, y, 20, 0.28);
      }
      return s;
    },
    spray: function () {
      return [0, 1, 2, 3, 4].map(function (i) {
        const x = 28 + i * 36, y = i % 2 ? 98 : 62;
        return hex(x, y, 22, i === 3 ? 1 : 0.28) + (i === 3 ? '' : line([[x - 7, y - 7], [x + 7, y + 7]], 4) + line([[x + 7, y - 7], [x - 7, y + 7]], 4));
      }).join('');
    },
    ticket: function () {
      return '<g transform="matrix(.866 -.5 .866 .5 -12 88)"><path opacity=".3" d="M8 12h112v22a12 12 0 0 0 0 24v22H8V58a12 12 0 0 0 0-24z"/><path d="M0 0h112v22a12 12 0 0 0 0 24v22H0V46a12 12 0 0 0 0-24z"/></g><g transform="matrix(.866 -.5 .866 .5 -12 88)" class="cut"><path d="M80 6v8m0 8v8m0 8v8m0 8v8" stroke-width="4"/><path d="M20 24h42M20 42h28" stroke-width="7"/></g>';
    },
    sync: function () {
      return line([[74, 58], [124, 87]], 5, '9 7') + line([[62, 80], [112, 109]], 5, '9 7') + cube(48, 40, 36) + cube(150, 92, 24);
    },
    web: function () {
      return '<g transform="matrix(.866 .5 0 1 34 12)"><path opacity=".3" d="M0 0h124v82H0z"/><path d="M0 0h124v16H0z"/><path opacity=".62" d="M12 28h58v9H12zM12 45h38v9H12z"/></g>' + cube(128, 96, 20);
    },
    pivot: function () {
      return line([[30, 112], [76, 86], [118, 110], [166, 58]], 5) + cube(30, 98, 18) + cube(76, 66, 22) + cube(118, 96, 18) + cube(166, 34, 28);
    }
  };
  $$('[data-art]').forEach(function (el) { el.innerHTML = ART[el.dataset.art](); });

  /* ── Kaarten omdraaien ── */
  const cards = $$('.card');
  function turn(card, back) {
    card.classList.toggle('back', back);
    $('.front', card).setAttribute('aria-hidden', String(back));
    $('.rear', card).setAttribute('aria-hidden', String(!back));
  }
  function deal(mode) { cards.forEach(function (c, i) { c.style.setProperty('--d', i * 70 + 'ms'); turn(c, mode === 'defense'); }); }
  cards.forEach(function (c) {
    c.addEventListener('click', function () { c.style.setProperty('--d', '0ms'); turn(c, !c.classList.contains('back')); });
  });
  deal(document.documentElement.dataset.mode);
  document.addEventListener('modechange', function (e) { deal(e.detail); });

  /* ── Fraudespel: verzonnen berichten, [zo] staat wat de bot opvalt ── */
  const MSGS = [
    { who: 'Mo', t: 'Iemand zin om zaterdag te padellen? We komen er nog één tekort.', why: 'Gewoon padel. Niets aan de hand.' },
    { who: 'K.', t: 'Nieuwe [inlogpagina van de bank] klaar. [Niet van echt te onderscheiden]. Prijs [via DM].', bad: 'nepinlogpagina', why: 'Iemand verkoopt een nagemaakte bankpagina.' },
    { who: 'Anouk', t: 'Pas op, ik kreeg net een sms over een pakketje met een rare link. Niet op klikken!', why: 'Instinker. Er staan verdachte woorden in, maar dit is een waarschuwing.' },
    { who: 'Jay', t: 'Gezocht: mensen [met een bankrekening]. [Snel verdienen], [geen vragen].', bad: 'geldezels werven', why: 'Zo worden geldezels geworven.' },
    { who: 'Bas', t: 'Mijn oude fiets te koop, 80 euro. Ophalen in Purmerend, Tikkie mag.', why: 'Er gaat geld om, maar dit is gewoon een fiets.' },
    { who: 'anoniem', t: '[Lijst met 2.000 nummers], [vers van deze week]. Wie biedt?', bad: 'gestolen gegevens', why: 'Hier worden gelekte gegevens verhandeld.' }
  ];
  const game = $('#game');
  if (!game) return;
  const log = $('.chat', game), ctrl = $('.game-ctrl', game), count = $('.game-count', game);
  let at = 0, score = 0;

  function add(tag, cls, html) { const el = document.createElement(tag); el.className = cls; el.innerHTML = html; return el; }
  function buttons(list) {
    ctrl.replaceChildren.apply(ctrl, list.map(function (b) {
      const el = add('button', b.gold ? 'gold' : '', b.label);
      el.type = 'button';
      el.addEventListener('click', b.go);
      return el;
    }));
  }
  function show(focus) {
    const m = MSGS[at];
    count.textContent = 'Bericht ' + (at + 1) + ' van ' + MSGS.length;
    log.replaceChildren(add('p', 'msg', '<b>' + m.who + '</b>' + m.t.replace(/[[\]]/g, '')));
    buttons([{ label: 'Fraude', gold: true, go: function () { answer(true); } }, { label: 'Onschuldig', go: function () { answer(false); } }]);
    if (focus) ctrl.firstChild.focus({ preventScroll: true });
  }
  function answer(guess) {
    const m = MSGS[at], right = guess === !!m.bad;
    if (right) score++;
    $('.msg', log).innerHTML = '<b>' + m.who + '</b>' + m.t.replace(/\[(.+?)\]/g, '<mark>$1</mark>');
    log.append(add('p', 'msg bot', '<b>Bot</b>' + (right ? 'Goed gezien. ' : 'Mis. ') + m.why));
    at++;
    buttons([{ label: at < MSGS.length ? 'Volgende bericht' : 'Bekijk het rapport', gold: true, go: function () { if (at < MSGS.length) show(true); else report(); } }]);
    ctrl.firstChild.focus({ preventScroll: true });
  }
  function report() {
    const bad = MSGS.filter(function (m) { return m.bad; });
    count.textContent = 'Rapport';
    log.replaceChildren(
      add('p', 'score', score + ' van de ' + MSGS.length + ' goed'),
      add('p', 'msg bot', '<b>Bot</b>' + (score === MSGS.length ? 'Foutloos. Jij mag meelezen.' : score > 3 ? 'Netjes. Nu hetzelfde voor duizend berichten. Daarom is er een bot.' : 'Lastig hè? Daarom is er een bot.')),
      add('p', 'msg', '<b>Gemeld</b>' + bad.length + ' berichten: ' + bad.map(function (m) { return m.bad; }).join(', ') + '.')
    );
    buttons([{ label: 'Nog een keer', go: function () { at = 0; score = 0; show(true); } }]);
    ctrl.firstChild.focus({ preventScroll: true });
  }
  show(false);
}());
