/* Low-poly Senna: een echt 3D-hoofd in de stijl van een oude console.
   Met de hand gemodelleerd: elke rij is een doorsnede van het hoofd op één hoogte.
   Assen: x naar rechts, y omlaag, z naar de kijker. Het licht komt van linksboven. */
(function () {
  'use strict';
  const cv = document.getElementById('character');
  if (!cv) return;

  /* ── Model ── */
  const SKIN = [226, 164, 130], SKIN_LOW = [214, 154, 123], BLUSH = [228, 157, 126];
  const HAIR = [[95, 67, 47], [74, 52, 38], [116, 83, 58]], POLO = [46, 47, 56], COLLAR = [62, 63, 74];
  const tris = []; // {p:[a,b,c], c:kleur, bias, lid}
  let wear = null; // kleding die nu gemodelleerd wordt: 'attack', 'defense' of null (altijd aan)
  function tri(a, b, c, col, bias, tag) { tris.push({ p: [a, b, c], c: col, bias: bias || 0, tag: tag, wear: wear }); }
  function quad(a, b, c, d, col, bias) { tri(a, b, c, col, bias); tri(a, c, d, col, bias); }
  function mir(p) { return [-p[0], p[1], p[2]]; }
  function both(f) { f(function (p) { return p; }, 1); f(mir, -1); }

  // kolommen: midden, neusvleugel, oog, jukbeen, slaap, oor, achter oor, achterhoofd, midden achter
  const HEAD = [
    [[0, 300, 310], [90, 300, 301], [180, 305, 251], [250, 310, 158], [290, 315, 40], [290, 315, -70], [245, 315, -210], [135, 310, -315], [0, 310, -345]],
    [[0, 440, 500], [98, 440, 490], [200, 445, 430], [285, 450, 304], [332, 455, 139], [342, 455, -25], [310, 455, -240], [175, 455, -395], [0, 455, -435]],
    [[0, 610, 562], [100, 610, 550], [208, 612, 491], [300, 615, 356], [346, 615, 172], [356, 615, -15], [325, 615, -255], [185, 615, -418], [0, 615, -462]],
    [[0, 752, 590], [82, 748, 592], [205, 742, 554], [312, 765, 404], [350, 770, 198], [358, 770, -5], [322, 770, -240], [180, 770, -400], [0, 770, -445]],
    [[0, 835, 546], [74, 845, 496], [190, 845, 483], [292, 848, 380], [350, 850, 198], [358, 850, -5], [312, 860, -215], [168, 870, -365], [0, 870, -405]],
    [[0, 945, 612], [66, 955, 532], [195, 940, 528], [312, 945, 385], [352, 950, 185], [352, 950, -5], [298, 960, -190], [150, 970, -320], [0, 970, -355]],
    [[0, 1042, 700], [92, 1052, 572], [196, 1050, 512], [296, 1060, 346], [336, 1050, 158], [338, 1040, -8], [278, 1060, -165], [140, 1070, -285], [0, 1070, -315]],
    [[0, 1100, 622], [70, 1098, 585], [184, 1130, 510], [288, 1140, 330], [330, 1120, 145], [320, 1100, -10], [265, 1140, -150], [135, 1150, -265], [0, 1150, -290]],
    [[0, 1180, 648], [70, 1186, 626], [162, 1212, 525], [268, 1225, 322], [316, 1195, 132], [302, 1160, -12], [255, 1200, -150], [130, 1210, -260], [0, 1210, -282]],
    [[0, 1300, 605], [76, 1302, 586], [172, 1310, 483], [254, 1302, 306], [300, 1255, 121], [290, 1200, -14], [250, 1250, -150], [130, 1260, -258], [0, 1260, -280]],
    [[0, 1395, 622], [84, 1392, 596], [172, 1376, 459], [236, 1348, 285], [282, 1290, 111], [280, 1225, -16], [250, 1290, -150], [130, 1300, -258], [0, 1300, -280]],
    [[0, 1466, 565], [78, 1460, 538], [144, 1432, 404], [200, 1394, 251], [250, 1322, 98], [262, 1246, -18], [250, 1330, -150], [130, 1340, -258], [0, 1340, -280]],
    [[0, 1452, 340], [60, 1448, 330], [110, 1420, 224], [150, 1390, 145], [190, 1330, 53], [220, 1260, -30], [240, 1340, -140], [130, 1350, -240], [0, 1350, -260]]
  ];
  // hoofdhuid onder het kapsel: vanaf deze kolom is een rij begroeid, zodat er nooit een kale plek doorschijnt
  const SCALP = [0, 3, 4, 5, 6, 6, 6, 6, 6, 6, 6, 9];
  both(function (m) {
    for (let j = 0; j < 8; j++) tri([0, 225, -40], m(HEAD[0][j]), m(HEAD[0][j + 1]), HAIR[1]);
    for (let r = 0; r < HEAD.length - 1; r++) for (let j = 0; j < 8; j++) {
      const col = j >= SCALP[r] ? HAIR[1] : r >= 7 && j < 4 ? SKIN_LOW : (r === 5 && (j === 2 || j === 1)) ? BLUSH : SKIN;
      const a = m(HEAD[r][j]), b = m(HEAD[r][j + 1]), c = m(HEAD[r + 1][j + 1]), d = m(HEAD[r + 1][j]);
      if ((r + j) % 2) { tri(a, b, c, col); tri(a, c, d, col); } else { tri(a, b, d, col); tri(b, c, d, col); }
    }
  });
  const headTris = tris.slice();

  // details liggen op het oppervlak van het hoofd
  function zAt(x, y) {
    let best = 0;
    headTris.forEach(function (t) {
      const a = t.p[0], b = t.p[1], c = t.p[2];
      const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      if (!d) return;
      const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d;
      const v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d;
      if (u < -0.001 || v < -0.001 || u + v > 1.001) return;
      best = Math.max(best, u * a[2] + v * b[2] + (1 - u - v) * c[2]);
    });
    return best;
  }
  function decal(pts, col, bias, m, tag) {
    const q = pts.map(function (p) { return m([p[0], p[1], zAt(p[0], p[1]) + (p[2] || 0)]); });
    for (let i = 1; i < q.length - 1; i++) tri(q[0], q[i], q[i + 1], col, bias, tag || 'flat');
  }
  both(function (m, side) {
    // wit, iris, pupil, glans, ooglid
    decal([[92, 858], [136, 824], [190, 812], [190, 873], [140, 874]], [196, 178, 166], 14, m);
    decal([[190, 812], [240, 822], [274, 850], [236, 871], [190, 873]], [190, 172, 162], 14, m);
    decal([[146, 817], [214, 816], [222, 844], [208, 871], [154, 872], [139, 846]], [74, 48, 33], 46, m);
    decal([[169, 834], [195, 834], [195, 858], [169, 858]], [20, 16, 14], 54, m);
    decal(side > 0 ? [[186, 832], [199, 832], [199, 843], [186, 843]] : [[166, 832], [179, 832], [179, 843], [166, 843]], [255, 255, 255], 62, m);
    decal([[88, 856], [134, 814], [190, 802], [190, 813], [138, 826]], [72, 46, 34], 58, m);
    decal([[190, 802], [244, 812], [284, 846], [240, 824], [190, 813]], [72, 46, 34], 58, m);
    decal([[92, 860], [136, 818], [190, 806], [190, 875], [140, 876]], [206, 146, 116], 70, m, 'lid');
    decal([[190, 806], [240, 818], [276, 850], [236, 873], [190, 875]], [200, 140, 110], 70, m, 'lid');
    // dikke, vrij rechte wenkbrauwen
    decal([[74, 722, 14], [200, 700, 18], [200, 748, 18], [78, 772, 14]], [84, 58, 42], 24, m);
    decal([[200, 700, 18], [276, 712, 18], [322, 764, 18], [272, 750, 18], [200, 748, 18]], [78, 54, 39], 24, m);
    // neusgat, mond
    decal([[26, 1088], [66, 1076], [72, 1094]], [126, 72, 56], 14, m);
    decal([[0, 1184, 8], [28, 1172, 8], [74, 1182, 6], [154, 1199, 4], [74, 1215, 8], [0, 1216, 10]], [190, 112, 98], 14, m);
    decal([[0, 1216, 10], [74, 1215, 8], [154, 1199, 4], [100, 1262, 8], [0, 1280, 12]], [222, 140, 126], 14, m);
    decal([[0, 1213, 10], [74, 1211, 8], [150, 1199, 5], [74, 1218, 8], [0, 1220, 10]], [128, 70, 60], 20, m);
    // oor
    const o = [[350, 840, 80], [398, 795, 5], [432, 870, -95], [414, 1000, -70], [354, 1130, 45]].map(m);
    tri(o[0], o[1], o[2], [206, 140, 112]); tri(o[0], o[2], o[3], [190, 124, 98]); tri(o[0], o[3], o[4], [206, 140, 112]);
    const k = m([335, 930, -110]);
    tri(k, o[1], o[2], SKIN_LOW); tri(k, o[2], o[3], SKIN_LOW); tri(k, o[3], o[4], SKIN_LOW);
  });

  // kapsel, opgemeten van voor en opzij: vol en krullend bovenop, smal toelopend in de nek
  const CAP = [
    [[0, 165, 440], [120, 165, 425], [240, 180, 360], [330, 200, 230], [355, 205, 50], [350, 205, -120], [290, 205, -270], [160, 200, -350], [0, 195, -380]],
    [[0, 400, 575], [130, 390, 565], [270, 385, 480], [400, 385, 330], [455, 385, 80], [450, 390, -150], [370, 400, -340], [200, 405, -450], [0, 405, -480]],
    [0, 0, 0, [374, 640, 400], [470, 590, 110], [462, 600, -150], [380, 640, -370], [210, 650, -500], [0, 650, -540]],
    [0, 0, 0, [370, 780, 320], [388, 780, 120], [398, 775, -110], [345, 850, -340], [200, 880, -455], [0, 890, -490]],
    [0, 0, 0, 0, 0, [352, 890, -130], [315, 1050, -270], [180, 1080, -350], [0, 1090, -370]],
    [0, 0, 0, 0, 0, [296, 1140, -100], [240, 1260, -235], [140, 1300, -300], [0, 1310, -315]],
    [0, 0, 0, 0, 0, [270, 1220, -110], [215, 1370, -215], [120, 1395, -275], [0, 1385, -295]]
  ];
  both(function (m) {
    const from = [0, 3, 3, 5, 5, 5];
    for (let j = 0; j < 8; j++) tri([0, 150, 20], m(CAP[0][j]), m(CAP[0][j + 1]), HAIR[j % 2]);
    from.forEach(function (f, r) {
      for (let j = f; j < 8; j++) quad(m(CAP[r][j]), m(CAP[r][j + 1]), m(CAP[r + 1][j + 1]), m(CAP[r + 1][j]), HAIR[(r + j) % 2]);
    });
    tri(m(CAP[3][3]), m(CAP[3][4]), m([368, 900, 235]), HAIR[1]); // bakkebaard
  });

  // binnenrand: sluit de onderkant van het kapsel aan op het hoofd
  both(function (m) {
    const edge = [CAP[1][0], CAP[1][1], CAP[1][2], CAP[1][3], CAP[2][3], CAP[3][3], CAP[3][4], CAP[3][5], CAP[4][5], CAP[5][5], CAP[6][5], CAP[6][6], CAP[6][7], CAP[6][8]].map(m);
    const skin = [[0, 445, 480], [98, 445, 470], [200, 450, 410], [280, 455, 290], [295, 620, 335], [318, 780, 300], [342, 790, 120], [345, 790, -110], [320, 890, -130], [270, 1130, -110], [235, 1230, -120], [190, 1365, -180], [110, 1390, -215], [0, 1380, -230]].map(m);
    for (let i = 0; i < edge.length - 1; i++) quad(edge[i], edge[i + 1], skin[i + 1], skin[i], HAIR[1]);
  });

  // lokken: taps toelopende wiggen langs een lijn [x, y, z, breedte, dikte]
  function lock(path, col) {
    const rows = path.map(function (p, i) {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
      const t = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), o = norm([p[0], Math.min(p[1] - 650, 60), p[2] - 60]);
      const s = norm(cross(t, o));
      return [
        [p[0] - s[0] * p[3], p[1] - s[1] * p[3], p[2] - s[2] * p[3]],
        [p[0] + o[0] * p[4], p[1] + o[1] * p[4], p[2] + o[2] * p[4]],
        [p[0] + s[0] * p[3], p[1] + s[1] * p[3], p[2] + s[2] * p[3]]
      ];
    });
    for (let i = 0; i < rows.length - 1; i++) {
      quad(rows[i][0], rows[i][1], rows[i + 1][1], rows[i + 1][0], col);
      quad(rows[i][1], rows[i][2], rows[i + 1][2], rows[i + 1][1], col);
      quad(rows[i][2], rows[i][0], rows[i + 1][0], rows[i + 1][2], HAIR[1]); // onderkant dicht
    }
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  // krullende voorkant, steekt voorbij het voorhoofd en valt naar beide kanten
  lock([[60, 200, 250, 60, 30], [240, 180, 220, 115, 65], [420, 300, 130, 115, 70], [470, 500, 60, 95, 55], [385, 740, 30, 18, 12]], HAIR[1]);
  lock([[20, 220, 450, 60, 35], [190, 170, 460, 115, 70], [360, 260, 380, 115, 75], [440, 440, 260, 95, 60], [420, 620, 230, 70, 45], [375, 780, 230, 16, 12]], HAIR[0]);
  lock([[-20, 330, 590, 40, 25], [110, 240, 630, 95, 65], [250, 300, 590, 105, 70], [320, 460, 430, 90, 60], [325, 630, 370, 62, 42], [345, 750, 310, 14, 12]], HAIR[2]);
  lock([[-80, 200, 250, 60, 30], [-260, 190, 210, 115, 65], [-435, 320, 120, 115, 70], [-470, 510, 60, 95, 55], [-385, 740, 30, 18, 12]], HAIR[1]);
  lock([[-60, 220, 450, 60, 35], [-220, 180, 450, 115, 70], [-380, 280, 370, 115, 75], [-440, 450, 250, 95, 60], [-415, 620, 210, 70, 45], [-370, 760, 215, 16, 12]], HAIR[0]);
  lock([[-45, 330, 590, 40, 25], [-150, 250, 630, 95, 65], [-270, 330, 585, 100, 65], [-300, 475, 455, 75, 50], [-225, 585, 480, 14, 12]], HAIR[2]);
  lock([[-60, 330, 610, 36, 22], [-95, 415, 635, 50, 36], [-165, 480, 555, 40, 28], [-225, 490, 510, 12, 10]], HAIR[1]);
  // plukken bovenop
  lock([[-60, 200, -150, 70, 20], [-30, 172, -60, 80, 45], [30, 165, 40, 60, 40], [90, 180, 130, 10, 8]], HAIR[2]);
  lock([[110, 195, 100, 65, 20], [190, 160, 200, 80, 45], [255, 180, 310, 60, 40], [310, 230, 370, 10, 8]], HAIR[2]);
  lock([[-140, 195, 60, 65, 20], [-225, 160, 160, 80, 45], [-290, 185, 260, 60, 40], [-345, 250, 320, 10, 8]], HAIR[0]);
  both(function (m) {
    const L = function (path, c) { lock(path.map(function (p) { return m(p).concat(p[3], p[4]); }), HAIR[c]); };
    L([[150, 190, -200, 80, 30], [270, 290, -370, 115, 60], [300, 480, -450, 105, 60], [250, 720, -545, 18, 14]], 2);
    L([[400, 460, -130, 70, 30], [430, 610, -210, 90, 50], [370, 800, -320, 75, 42], [300, 950, -380, 14, 10]], 0);
    L([[345, 820, -190, 60, 22], [312, 980, -240, 72, 36], [258, 1180, -215, 56, 30], [232, 1360, -190, 12, 8]], 0);
    L([[210, 800, -440, 85, 30], [195, 1000, -385, 85, 42], [150, 1200, -315, 65, 34], [135, 1400, -285, 12, 8]], 2);
  });
  lock([[0, 400, -460, 90, 30], [20, 580, -530, 95, 50], [-20, 800, -540, 16, 12]], HAIR[2]);
  lock([[0, 860, -480, 80, 25], [10, 1100, -370, 75, 38], [-10, 1400, -300, 12, 8]], HAIR[0]);

  // hals en polo
  function ring(y, rx, zf, zb, drop) {
    return [0, 30, 60, 90, 125, 180].map(function (g) {
      const a = g * Math.PI / 180, c = Math.cos(a);
      return [Math.sin(a) * rx, y + (drop || 0) * Math.sin(a), c > 0 ? c * zf : -c * zb];
    });
  }
  function rings(list, col, m) {
    for (let r = 0; r < list.length - 1; r++) for (let j = 0; j < 5; j++) quad(m(list[r][j]), m(list[r][j + 1]), m(list[r + 1][j + 1]), m(list[r + 1][j]), col);
  }
  both(function (m) {
    rings([ring(1230, 262, 210, -250), ring(1500, 282, 250, -265), ring(1740, 350, 290, -300)], SKIN_LOW, m);
    wear = 'defense';
    rings([ring(1560, 330, 130, -330, 30), ring(1690, 700, 225, -360, 90), ring(1850, 910, 330, -380, 60), ring(2350, 900, 380, -400)], POLO, m);
    // borst in de V-hals
    tri(m([0, 1540, 275]), m([200, 1540, 215]), m([0, 1935, 395]), SKIN, 40);
    // kraag
    const inn = [[0, 1410, -300], [190, 1405, -230], [272, 1420, -20], [240, 1500, 215], [10, 1950, 410]].map(m);
    const out = [[0, 1560, -390], [280, 1555, -300], [400, 1590, 0], [430, 1740, 265], [255, 1905, 400]].map(m);
    for (let i = 0; i < 4; i++) quad(inn[i], inn[i + 1], out[i + 1], out[i], COLLAR, 30);
    wear = null;
  });

  /* ── Aanval: hoodie met de capuchon op ── */
  const HOODIE = [[96, 96, 103], [86, 86, 93]], RIM = [132, 132, 138], INSIDE = [30, 30, 34], GOLD = [219, 168, 55];
  wear = 'attack';
  both(function (m) {
    // hals ligt open: de boord zakt aan de voorkant weg, los van de nek
    const collar = ring(1600, 430, 400, -400, 30).map(function (p) { return [p[0], p[1] + Math.max(0, p[2]) * 0.42, p[2]]; });
    rings([collar, ring(1790, 740, 430, -430, 40), ring(1880, 950, 390, -430, 60), ring(2350, 940, 430, -430)], HOODIE[0], m);
    // van de rand om het gezicht naar het achterhoofd, elke rij loopt van kruin naar kin
    const hood = [
      [[0, 90, 300], [300, 135, 295], [500, 350, 270], [530, 720, 235], [500, 1070, 215], [435, 1390, 255], [215, 1700, 385]],
      [[0, 25, 345], [325, 75, 340], [555, 315, 310], [590, 720, 270], [560, 1090, 250], [505, 1430, 295], [255, 1790, 450]],
      [[0, 0, 60], [345, 55, 50], [600, 325, 30], [630, 740, 0], [590, 1130, -10], [555, 1470, 20], [500, 1760, 180]],
      [[0, 55, -300], [320, 125, -310], [565, 380, -320], [595, 760, -340], [560, 1150, -330], [560, 1480, -300], [540, 1760, -150]],
      [[0, 320, -650], [230, 385, -655], [400, 560, -650], [450, 820, -640], [440, 1160, -600], [430, 1480, -520], [450, 1780, -380]],
      [[0, 320, -650], [0, 450, -710], [0, 640, -740], [0, 850, -730], [0, 1160, -680], [0, 1490, -590], [0, 1790, -440]]
    ];
    const from = tris.length;
    for (let r = 0; r < hood.length - 1; r++) for (let j = 0; j < 6; j++) {
      quad(m(hood[r][j]), m(hood[r][j + 1]), m(hood[r + 1][j + 1]), m(hood[r + 1][j]), r ? HOODIE[(r + j) % 2] : RIM);
    }
    // hoeken zo ordenen dat de normaal naar buiten wijst; van binnen is de stof donker
    tris.slice(from).forEach(function (t) {
      const a = t.p[0], b = t.p[1], c = t.p[2];
      const n = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
      if (n[0] * a[0] + n[1] * (a[1] - 800) + n[2] * (a[2] + 150) < 0) t.p = [a, c, b];
      if (t.c !== RIM) t.inside = INSIDE; t.loose = true;
    });
    // gouden koord
    quad(m([112, 1655, 450]), m([146, 1650, 445]), m([176, 1990, 490]), m([140, 1995, 495]), GOLD, 60);
    quad(m([132, 1990, 500]), m([184, 1985, 494]), m([190, 2050, 500]), m([136, 2055, 506]), [244, 243, 239], 64);
  });

  /* ── Verdediging: headset uit de meldkamer ── */
  const SET = [58, 59, 68], SET_DARK = [40, 41, 48];
  wear = 'defense';
  both(function (m) {
    const arc = [[0, 62], [230, 82], [440, 175], [580, 345], [622, 560], [560, 800]];
    for (let i = 0; i < arc.length - 1; i++) {
      const a = arc[i], b = arc[i + 1], o = function (p, z) { return m([p[0], p[1], z]); };
      const lo = function (p, z) { return m([p[0] * 0.92, p[1] + (p[0] < 500 ? 45 : 10), z]); };
      quad(o(a, 60), o(b, 60), o(b, -80), o(a, -80), SET);
      quad(o(a, 60), o(b, 60), lo(b, 60), lo(a, 60), SET_DARK);
      quad(o(a, -80), o(b, -80), lo(b, -80), lo(a, -80), SET_DARK);
    }
    // oorschelp: zeshoek, net als het vlak achter het poppetje
    const cup = function (x, r) {
      return [0, 1, 2, 3, 4, 5].map(function (i) { const g = Math.PI / 6 + i * Math.PI / 3; return m([x, 930 + Math.sin(g) * r * 1.12, -25 + Math.cos(g) * r]); });
    };
    const inn = cup(385, 175), mid = cup(490, 190), out = cup(570, 135);
    for (let i = 0; i < 6; i++) {
      const k = (i + 1) % 6;
      quad(inn[i], inn[k], mid[k], mid[i], SET_DARK);
      quad(mid[i], mid[k], out[k], out[i], SET);
      tri(m([570, 930, -25]), out[i], out[k], [236, 234, 226]);
    }
  });
  // microfoon aan één kant
  (function () {
    const path = [[-520, 1040, 60], [-500, 1200, 260], [-390, 1300, 480], [-215, 1310, 650]], w = 20;
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i], b = path[i + 1];
      quad([a[0], a[1] - w, a[2]], [b[0], b[1] - w, b[2]], [b[0], b[1] + w, b[2]], [a[0], a[1] + w, a[2]], SET);
      quad([a[0] - w, a[1] - w, a[2]], [b[0] - w, b[1] - w, b[2]], [b[0], b[1] - w, b[2] + w], [a[0], a[1] - w, a[2] + w], SET_DARK);
    }
    const f = [[-250, 1262, 690], [-130, 1262, 730], [-130, 1352, 730], [-250, 1352, 690]];
    const g = f.map(function (p) { return [p[0] + 30, p[1], p[2] - 80]; });
    quad(f[0], f[1], f[2], f[3], SET_DARK);
    for (let i = 0; i < 4; i++) quad(f[i], f[(i + 1) % 4], g[(i + 1) % 4], g[i], SET);
  }());
  wear = null;

  // iets breder en minder lang, en draaien om het midden van het hoofd
  tris.forEach(function (t) {
    t.p = t.p.map(function (p) { return [p[0] * 1.04, 845 + (p[1] - 845) * 0.95, p[2] - 90]; });
    // schaduw van de capuchon: hoe dieper erin, hoe donkerder; de hals het meest
    const mid = [0, 1, 2].map(function (i) { return (t.p[0][i] + t.p[1][i] + t.p[2][i]) / 3; });
    const deep = Math.min(1, Math.max(0, (330 - mid[2]) / 420)), neck = Math.min(1, Math.max(0, (mid[1] - 1290) / 90));
    t.shade = t.wear ? 1 : 1 - 0.5 * Math.max(deep, neck);
  });

  /* ── Renderer: eigen z-buffer, geen anti-aliasing ── */
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  const FOG = cv.dataset.scene === 'fog'; // de 404-pagina
  const SCALE = (FOG ? 215 : W) / 1560, CY = FOG ? 1010 : 960, CAM = 8000;
  const depth = new Float32Array(W * H), isHair = new Uint8Array(W * H), HAIR_DARK = [48, 32, 24];
  // gouden zeshoek; het hoofd steekt er bovenuit
  if (!FOG) ctx.fillStyle = '#dba837';
  ctx.beginPath();
  [[0.5, 0.14], [1, 0.355], [1, 0.785], [0.5, 1], [0, 0.785], [0, 0.355]].forEach(function (q) { ctx.lineTo(q[0] * W, q[1] * H); });
  if (!FOG) ctx.fill();
  const back = ctx.getImageData(0, 0, W, H), img = ctx.createImageData(W, H);
  const LIGHT = norm([-0.55, -0.6, 0.62]);

  let yaw = -0.5, pitch = 0, wantYaw = -0.5, wantPitch = 0, pointerAt = -1e9, jumpAt = -1e9;
  const root = document.documentElement;
  let worn = root.dataset.mode, seen = false; // seen: genoeg in beeld om het omkleden te laten zien

  /* Mist voor de 404: grove stippen in plaats van vloeiende overgangen, net als toen */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const AIR = { attack: [[15, 15, 14], [128, 126, 118]], defense: [[246, 246, 244], [158, 156, 147]] };
  function haze(x, y, t) {
    return 0.5 + 0.2 * Math.sin(x * 0.021 + t * 0.5 + Math.sin(y * 0.03 + t * 0.2) * 1.6) +
      0.18 * Math.sin(y * 0.045 - x * 0.013 + t * 0.33) + 0.12 * Math.sin(x * 0.05 + y * 0.02 - t * 0.7);
  }
  function fog(t, front) {
    const air = AIR[root.dataset.mode] || AIR.attack, px = front ? img.data : back.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, dot = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
      if (front) { // mist kruipt van onderen over het poppetje
        if (depth[i] === -1e9) continue;
        const up = (y / H - 0.6) / 0.3;
        if (up + (haze(x * 1.4, y * 1.4, t * 1.6) - 0.5) * 0.9 < dot) continue;
        for (let c = 0; c < 3; c++) px[i * 4 + c] = back.data[i * 4 + c];
        continue;
      }
      const dx = (x / W - 0.5) * 2, dy = (y / H - 0.5) * 2;
      const d = Math.max(0, 1 - dx * dx - dy * dy * 1.05) * (0.45 + haze(x, y, t) * 0.9);
      const lv = Math.min(1, Math.floor(d * 6 + dot) / 6);
      for (let c = 0; c < 3; c++) px[i * 4 + c] = air[0][c] + (air[1][c] - air[0][c]) * lv;
      px[i * 4 + 3] = 255;
    }
  }

  function view(v, spin, hop, loose) {
    const body = Math.min(1, Math.max(0, (v[1] - 1380) / 300));
    // de capuchon draait maar deels mee: het hoofd beweegt erin
    const a = yaw * (loose ? 0.68 - 0.28 * body : 1 - 0.6 * body) + spin, b = pitch * (1 - body);
    const y = v[1] - 1150;
    const x1 = v[0] * Math.cos(a) + v[2] * Math.sin(a), z1 = v[2] * Math.cos(a) - v[0] * Math.sin(a);
    const y1 = y * Math.cos(b) + z1 * Math.sin(b), z2 = z1 * Math.cos(b) - y * Math.sin(b);
    const f = CAM / (CAM - z2) * SCALE;
    return [Math.round(W / 2 + x1 * f), Math.round(H / 2 + (y1 + 1150 - CY) * f - hop), z2, x1, y1];
  }

  function draw(blink, spin, hop, t) {
    if (FOG) fog(t || 0, false);
    img.data.set(back.data);
    depth.fill(-1e9);
    const px = img.data;
    tris.forEach(function (t) {
      if (t.tag === 'lid' && !blink || t.wear && t.wear !== worn) return;
      const a = view(t.p[0], spin, hop, t.loose), b = view(t.p[1], spin, hop, t.loose), c = view(t.p[2], spin, hop, t.loose);
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
      if (!area) return;
      let n = norm(cross([b[3] - a[3], b[4] - a[4], b[2] - a[2]], [c[3] - a[3], c[4] - a[4], c[2] - a[2]]));
      if (t.tag && Math.abs(n[2]) < 0.12) return; // details niet over de rand laten steken
      const base = t.inside && n[2] < 0 ? t.inside : t.c;
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
      const lit = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const k = (t.tag ? 0.72 + 0.34 * lit : 0.52 + 0.6 * lit) * (worn === 'attack' ? t.shade : 1);
      const col = [0, 1, 2].map(function (i) { return Math.min(255, Math.round(base[i] * (k + (1 - k) * [0.06, 0, 0.08][i]) / 8) * 8); });
      const x0 = Math.max(0, Math.min(a[0], b[0], c[0])), x1 = Math.min(W - 1, Math.max(a[0], b[0], c[0]));
      const y0 = Math.max(0, Math.min(a[1], b[1], c[1])), y1 = Math.min(H - 1, Math.max(a[1], b[1], c[1]));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const u = ((b[0] - x) * (c[1] - y) - (c[0] - x) * (b[1] - y)) / area;
        const v = ((c[0] - x) * (a[1] - y) - (a[0] - x) * (c[1] - y)) / area;
        const w = 1 - u - v;
        if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue;
        const z = u * a[2] + v * b[2] + w * c[2] + t.bias, i = y * W + x;
        if (z <= depth[i]) continue;
        depth[i] = z; isHair[i] = HAIR.indexOf(t.c) >= 0 ? 1 : 0;
        px[i * 4] = col[0]; px[i * 4 + 1] = col[1]; px[i * 4 + 2] = col[2]; px[i * 4 + 3] = 255;
      }
    });
    // smalle kiertjes tussen haarlokken dichten: achtergrond met links en rechts vlakbij haar
    for (let y = 0; y < H * 0.62; y++) for (let x = 0, end = -99; x < W; x++) {
      const i = y * W + x;
      if (depth[i] === -1e9) continue;
      if (x - end > 1 && x - end < 14 && isHair[i] && isHair[y * W + end]) {
        for (let q = end + 1; q < x; q++) for (let c = 0; c < 4; c++) px[(y * W + q) * 4 + c] = c < 3 ? HAIR_DARK[c] : 255;
      }
      end = x;
    }
    if (FOG) fog(t || 0, true);
    ctx.putImageData(img, 0, 0);
  }

  /* ── Beweging ── */
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  addEventListener('pointermove', function (e) {
    const r = cv.getBoundingClientRect();
    wantYaw = Math.max(-0.8, Math.min(0.8, (e.clientX - r.left - r.width / 2) / innerWidth * 1.9));
    wantPitch = Math.max(-0.25, Math.min(0.25, (r.top + r.height * 0.4 - e.clientY) / innerHeight * 0.55));
    pointerAt = performance.now();
  }, { passive: true });
  cv.addEventListener('click', function () { jumpAt = performance.now(); });

  let raf = 0, last = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (now - last < 45) return; // ruim 20 beelden per seconde, net als toen
    last = now;
    if (now - pointerAt > 2500) { wantYaw = Math.sin(now / 1700) * 0.75; wantPitch = Math.sin(now / 2600) * 0.06; }
    // andere kant gekozen: omkleden halverwege de draai, met de rug naar je toe
    if (worn !== root.dataset.mode && seen && now - jumpAt > 900) jumpAt = now;
    yaw += (wantYaw - yaw) * 0.16; pitch += (wantPitch - pitch) * 0.16;
    // klik: sprong met een draai om zijn as
    const j = Math.min(1, (now - jumpAt) / 900), e = j * j * (3 - 2 * j);
    if (j >= 0.5 && j < 1) worn = root.dataset.mode;
    draw(now % 3700 < 140, j < 1 ? e * Math.PI * 2 : 0, j < 1 ? Math.sin(j * Math.PI) * H * 0.035 : 0, now / 1000);
  }
  draw(false, 0, 0);
  document.addEventListener('modechange', function () {
    if (still.matches) { worn = root.dataset.mode; draw(false, 0, 0); }
  });
  new IntersectionObserver(function (en) {
    cancelAnimationFrame(raf);
    seen = en[en.length - 1].intersectionRatio >= 0.5;
    if (en[en.length - 1].isIntersecting && !still.matches) raf = requestAnimationFrame(loop);
  }, { threshold: [0, 0.5] }).observe(cv);
  cv.dataset.tris = tris.length;
}());
