/* "Wat je browser over je vertelt". Leest pas iets uit na een klik.
   Eén verzoek, naar de eigen server: /api/ip (functions/api/ip.js). De rest blijft op de pagina. Geen opslag. */
(function () {
  'use strict';
  const box = document.getElementById('leak');
  if (!box) return;
  const btn = document.getElementById('leakBtn'), out = box.querySelector('.leak-out');
  const put = function (key, text) { box.querySelector('[data-leak="' + key + '"]').textContent = text; };
  let timer = 0, away = 0, round = 0; // round: antwoord van een eerdere klik negeren

  function device() {
    const ua = navigator.userAgent;
    if (/iPhone/.test(ua)) return 'iPhone';
    if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iPad';
    if (/Android/.test(ua)) return /Mobile/.test(ua) ? 'Android-telefoon' : 'Android-tablet';
    if (/Windows/.test(ua)) return 'Windows-computer';
    if (/CrOS/.test(ua)) return 'Chromebook';
    if (/Macintosh/.test(ua)) return 'Mac';
    if (/Linux/.test(ua)) return 'Linux-computer';
    return 'onbekend apparaat';
  }
  function browser() {
    const ua = navigator.userAgent;
    if (navigator.brave) return 'Brave';
    const known = [['Edge', /Edg(?:A|iOS)?\/(\d+)/], ['Opera', /OPR\/(\d+)/], ['Samsung Internet', /SamsungBrowser\/(\d+)/],
      ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/], ['Chrome', /(?:Chrome|CriOS)\/(\d+)/], ['Safari', /Version\/(\d+).*Safari/]];
    for (let i = 0; i < known.length; i++) {
      const m = ua.match(known[i][1]);
      if (m) return known[i][0] + ' ' + m[1];
    }
    return 'een onbekende browser';
  }
  function gpu() {
    try {
      const gl = document.createElement('canvas').getContext('webgl');
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      let name = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      const angle = name.match(/^ANGLE \([^,]+, (.+)\)$/);
      if (angle) name = angle[1];
      return name.replace(/^ANGLE Metal Renderer: /, '').replace(/ \(0x.*| Direct3D.*|, (?:Unspecified|OpenGL|D3D).*/g, '').slice(0, 70);
    } catch (e) { return ''; }
  }
  function zone() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; }
  }
  function language() {
    const code = navigator.language || '';
    try { return new Intl.DisplayNames(['nl'], { type: 'language' }).of(code); } catch (e) { return code; }
  }
  function origin() {
    try {
      const host = new URL(document.referrer).hostname;
      return host === location.hostname ? 'Een andere pagina op deze site' : host;
    } catch (e) { return 'Niet doorgegeven'; }
  }
  function behaviour() {
    const s = Math.round(performance.now() / 1000), min = Math.floor(s / 60);
    put('gedrag', (min ? min + ' min ' : '') + s % 60 + ' sec op deze pagina, sinds je klik ' + away + ' keer weggekeken');
  }
  document.addEventListener('visibilitychange', function () { if (timer && document.hidden) away++; });

  function address() {
    const mine = ++round;
    put('ip', 'Even opvragen...');
    fetch('/api/ip', { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        if (!d.ip) throw new Error('leeg');
        if (mine === round) put('ip', [d.ip, d.provider, d.city && 'omgeving ' + d.city].filter(Boolean).join(', '));
      })
      .catch(function () { if (mine === round) put('ip', 'Hier niet op te vragen. De server zelf ziet het wel.'); });
  }

  function show() {
    const tz = zone(), city = tz.split('/').pop().replace(/_/g, ' '), dev = device(), br = browser(), card = gpu();
    const cores = navigator.hardwareConcurrency;
    const time = new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
    put('zin', 'Je zit op een ' + dev + ' met ' + br + '. Bij jou is het nu ' + time + (city ? ', in de tijdzone van ' + city : '') + '.');
    put('apparaat', dev + ', ' + br);
    put('plek', language() + (tz ? ', ' + tz : ''));
    put('scherm', screen.width + ' × ' + screen.height + (navigator.maxTouchPoints ? ', met touch' : ', zonder touch') + (matchMedia('(prefers-color-scheme: dark)').matches ? ', systeem op donker' : ', systeem op licht'));
    put('hardware', [card, cores ? cores + ' processorkernen' : ''].filter(Boolean).join(', ') || 'Afgeschermd door je browser');
    put('herkomst', origin());
    address();
    away = 0;
    behaviour();
    timer = setInterval(behaviour, 1000);
  }
  function clear() {
    clearInterval(timer);
    timer = 0;
    round++;
    box.querySelectorAll('[data-leak]').forEach(function (el) { el.textContent = ''; });
  }

  btn.addEventListener('click', function () {
    const open = out.hidden;
    if (open) show(); else clear();
    out.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Wis dit weer' : 'Laat zien wat ik prijsgeef';
  });
}());
