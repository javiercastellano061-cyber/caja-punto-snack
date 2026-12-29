/* Dibujos de los productos (SVG dibujados con código). Define window.artFor(categoria, nombre). */
(function () {
  /* ---------- Dibujos de los productos ---------- */
  var svg = function (label, inner) {
    return '<svg viewBox="0 0 200 150" role="img" aria-label="' + label + '" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  };
  var shadow = '<ellipse cx="100" cy="134" rx="70" ry="6" fill="#000" opacity=".14"/>';
  var pizzaBase = shadow +
    '<circle cx="100" cy="72" r="64" fill="#D8A25A"/><circle cx="100" cy="72" r="64" fill="none" stroke="#B9803A" stroke-width="2"/>' +
    '<circle cx="100" cy="72" r="55" fill="#C53A22"/><circle cx="100" cy="72" r="52" fill="#F2C75B"/>';
  var pep = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#B3261E"/><circle cx="' + (x - 3) + '" cy="' + (y - 2) + '" r="1.3" fill="#7E1712"/><circle cx="' + (x + 3) + '" cy="' + (y + 3) + '" r="1.3" fill="#7E1712"/><circle cx="' + (x + 2) + '" cy="' + (y - 4) + '" r="1.1" fill="#7E1712"/>'; };
  var olive = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="#2B2B2B"/><circle cx="' + x + '" cy="' + y + '" r="1.6" fill="#F2C75B"/>'; };
  var gOlive = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="#7A9A2B"/><circle cx="' + x + '" cy="' + y + '" r="1.7" fill="#C8412B"/>'; };
  var leaf = function (x, y, a) { return '<g transform="rotate(' + a + ' ' + x + ' ' + y + ')"><ellipse cx="' + x + '" cy="' + y + '" rx="9" ry="4.5" fill="#2F7D3A"/><path d="M' + (x - 8) + ' ' + y + 'H' + (x + 8) + '" stroke="#1F5A28" stroke-width="1"/></g>'; };
  var tom = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="8" fill="#CF3B24"/><circle cx="' + x + '" cy="' + y + '" r="4.5" fill="#E8604A"/>'; };
  var onion = function (x, y, a) { return '<g transform="rotate(' + a + ' ' + x + ' ' + y + ')" fill="none" stroke="#FFF1C9" stroke-linecap="round"><ellipse cx="' + x + '" cy="' + y + '" rx="11" ry="5" stroke-width="2.6"/><ellipse cx="' + x + '" cy="' + y + '" rx="6" ry="2.4" stroke-width="2"/></g>'; };
  var pepper = function (x, y, a) { return '<path transform="rotate(' + a + ' ' + x + ' ' + y + ')" d="M' + (x - 9) + ' ' + y + 'q9 -8 18 0" fill="none" stroke="#3E8E3E" stroke-width="4" stroke-linecap="round"/>'; };
  var redPepper = function (x, y, a) { return '<path transform="rotate(' + a + ' ' + x + ' ' + y + ')" d="M' + (x - 9) + ' ' + y + 'q9 -8 18 0" fill="none" stroke="#D2321F" stroke-width="4" stroke-linecap="round"/>'; };
  var ham = function (x, y, a) { return '<rect x="' + (x - 9) + '" y="' + (y - 6) + '" width="18" height="12" rx="4" fill="#E9948E" transform="rotate(' + a + ' ' + x + ' ' + y + ')"/>'; };
  var garlic = function (x, y, a) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="3" ry="4.5" fill="#FFF7DE" transform="rotate(' + a + ' ' + x + ' ' + y + ')"/>'; };
  var speck = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="1.5" fill="#4C7A26"/>'; };
  var blob = function (x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#FAE39B" opacity=".85"/>'; };
  var many = function (list, fn) { return list.map(function (a) { return fn.apply(null, a); }).join(''); };
  var cheeseBlobs = many([[80, 54, 10], [120, 62, 11], [96, 92, 12], [66, 88, 8], [130, 96, 7], [104, 44, 7]], blob);

  var corn = '';
  for (var ci = 0; ci < 34; ci++) {
    var cr = 47 * Math.sqrt((ci + 0.5) / 34), ct = ci * 2.39996;
    corn += '<circle cx="' + (100 + cr * Math.cos(ct)).toFixed(1) + '" cy="' + (72 + cr * Math.sin(ct)).toFixed(1) + '" r="3.8" fill="#FFD52E" stroke="#E5A800" stroke-width="1"/>';
  }

  /* papas */
  var fryCols = ['#F2C14B', '#E8AE2F'];
  var fries = function (extra) {
    var s = shadow;
    [-36, -27, -18, -9, 0, 9, 18, 27, 36].forEach(function (a, i) {
      s += '<rect x="-3.5" y="-64" width="7" height="66" rx="2.5" fill="' + fryCols[i % 2] + '" transform="translate(' + (100 + a * 0.8) + ' 84) rotate(' + a + ')"/>';
    });
    s += extra || '';
    s += '<path d="M54 80H146L136 138H64Z" fill="#D3362B"/><path d="M58 102H142L139 118H61Z" fill="#F2B52B"/><rect x="50" y="76" width="100" height="8" rx="3" fill="#B72A20"/>';
    return s;
  };
  var cheeseLump = function (x, y, rx, ry) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#FAE39B"/><ellipse cx="' + (x + 2) + '" cy="' + (y - 1) + '" rx="' + (rx * 0.35) + '" ry="' + (ry * 0.3) + '" fill="#D9A441" opacity=".8"/>'; };
  var sausage = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="8" fill="#8E3A25"/><circle cx="' + x + '" cy="' + y + '" r="6" fill="#B5543A"/>'; };
  var dino = function (x, y, s, flip) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')" fill="#E7AE3C" stroke="#B87F1C" stroke-width="1.4" stroke-linejoin="round">' +
      '<path d="M-14 2L-34 12L-12 9Z"/><rect x="-10" y="4" width="6" height="12" rx="2"/><rect x="5" y="4" width="6" height="12" rx="2"/>' +
      '<ellipse cx="0" cy="0" rx="17" ry="11"/><path d="M12 -6L18 -18" stroke-width="7" stroke-linecap="round"/><circle cx="20" cy="-18" r="6"/>' +
      '<path d="M-10 -9L-7 -16L-3 -10L1 -17L5 -10L9 -15L10 -8Z"/><circle cx="22" cy="-20" r="1.3" fill="#7A4A12" stroke="none"/></g>';
  };

  /* bebidas */
  var bottle = function (label, body, cap, labelBg, labelText, text, scaleX) {
    return svg(label, '<ellipse cx="100" cy="136" rx="40" ry="5" fill="#000" opacity=".14"/>' +
      '<g transform="translate(100 0) scale(' + scaleX + ' 1) translate(-100 0)">' +
      '<rect x="92" y="12" width="16" height="10" rx="3" fill="' + cap + '"/>' +
      '<path d="M93 22h14v16c0 8 17 12 17 26v58c0 6-4 9-9 9H85c-5 0-9-3-9-9V64c0-14 17-18 17-26z" fill="' + body + '"/>' +
      '<rect x="76" y="70" width="48" height="36" fill="' + labelBg + '"/>' +
      '<text x="100" y="93" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="14" fill="' + labelText + '">' + text + '</text>' +
      '<path d="M84 66v54" stroke="#fff" opacity=".2" stroke-width="4" stroke-linecap="round"/></g>');
  };

  var ART = {
    comun: svg('Pizza común', pizzaBase + cheeseBlobs + many([[74, 60], [118, 52], [100, 84], [70, 96], [126, 90], [92, 44], [110, 70]], speck)),
    especial: svg('Pizza especial', pizzaBase + many([[72, 56], [120, 52], [98, 80], [68, 92], [128, 92], [98, 36]], pep) + many([[86, 62], [134, 72], [84, 108], [112, 106], [54, 72]], olive) + many([[92, 58, -20], [112, 92, 25], [60, 84, 60], [134, 56, -35]], pepper)),
    argentina: svg('Pizza Argentina', pizzaBase + cheeseBlobs + many([[76, 58, -15], [122, 54, 20], [98, 86, 5], [66, 94, 35], [130, 92, -25]], ham) + many([[96, 62, -10], [112, 100, 20], [62, 78, 70], [136, 74, -40]], redPepper) + many([[88, 74], [120, 80], [82, 104], [104, 44]], gOlive)),
    napolitana: svg('Pizza napolitana', pizzaBase + cheeseBlobs + many([[76, 60], [122, 56], [98, 84], [68, 94], [128, 94], [98, 38]], tom) + many([[88, 70, 20], [112, 66, -30], [84, 100, 70], [118, 104, 10]], garlic) + many([[100, 62, 70], [60, 80, 20], [138, 80, -20]], leaf)),
    choclo: svg('Pizza de choclo', pizzaBase + cheeseBlobs + corn + many([[100, 56, 70], [74, 90, 20]], leaf)),
    fugazza: svg('Pizza fugazzeta', pizzaBase + many([[80, 54, 10], [120, 62, 11], [96, 92, 12]], blob) + many([[78, 56, -20], [122, 60, 25], [100, 84, -8], [70, 92, 35], [128, 96, -30], [100, 40, 10]], onion) + many([[90, 70], [116, 76]], olive)),
    'papas-simples': svg('Papas simples', fries('')),
    'papas-gratinadas': svg('Papas gratinadas', fries(many([[82, 50, 15, 10], [112, 42, 14, 9], [98, 62, 16, 10], [126, 62, 12, 8], [74, 68, 12, 8]], cheeseLump))),
    'papas-cheddar': svg('Papas con cheddar', fries('<path d="M58 50q10 -12 20 0t20 0t20 0t20 0" fill="none" stroke="#F08A1C" stroke-width="7" stroke-linecap="round"/><path d="M64 68q10 -10 20 0t20 0t20 0t16 0" fill="none" stroke="#F08A1C" stroke-width="7" stroke-linecap="round"/><path d="M82 52v10M118 52v8" stroke="#F08A1C" stroke-width="5" stroke-linecap="round"/>')),
    'papas-argentinas': svg('Papas argentinas', fries('<path d="M78 56q-6 -12 8 -16q10 -8 22 -2q16 0 14 14q-2 12 -18 12q-10 8 -20 0q-10 -2 -6 -8Z" fill="#FFFDF4"/><circle cx="100" cy="52" r="9" fill="#F4B31F"/><circle cx="97" cy="49" r="2.5" fill="#FBE08A"/>' + many([[70, 46, 20], [128, 44, -30], [84, 70, 50], [120, 72, 10]], function (x, y, a) { return '<rect x="' + x + '" y="' + y + '" width="7" height="2.6" rx="1" fill="#3E8E3E" transform="rotate(' + a + ' ' + x + ' ' + y + ')"/>'; }))),
    salchipapas: svg('Salchipapas', fries(many([[78, 56], [106, 46], [96, 68], [126, 64], [66, 70]], sausage) + '<path d="M60 42q14 -8 28 0t28 0t28 0" fill="none" stroke="#C22A1E" stroke-width="4" stroke-linecap="round"/><path d="M66 78q14 -8 28 0t28 0" fill="none" stroke="#FFF6D8" stroke-width="4" stroke-linecap="round"/>')),
    dinopapas: svg('Dinopapas', shadow + '<circle cx="100" cy="76" r="62" fill="#F5F3EC" stroke="#D5D1C3" stroke-width="2"/>' + dino(76, 62, 1.15, false) + dino(124, 82, 1.1, true) + dino(70, 110, 0.95, true) + dino(130, 116, 0.8, false)),
    pepsi2: bottle('Botella de 2 litros', '#2A1B14', '#1E5FB3', '#1E5FB3', '#FFFFFF', '2 L', 1),
    pepsi3: bottle('Botella de 3 litros', '#2A1B14', '#1E5FB3', '#1E5FB3', '#FFFFFF', '3 L', 1.18),
    sevenup: bottle('Botella de gaseosa lima limón', '#4FB04A', '#2E7D32', '#FFFFFF', '#2E7D32', 'LIMÓN', 1),
    norte: svg('Cerveza rubia', '<ellipse cx="100" cy="136" rx="40" ry="5" fill="#000" opacity=".14"/><rect x="93" y="8" width="14" height="7" rx="2" fill="#D8B24A"/><path d="M94 15h12v30c0 10 16 14 16 30v52c0 6-4 8-9 8H87c-5 0-9-2-9-8V75c0-16 16-20 16-30z" fill="#A8631A"/><rect x="78" y="80" width="44" height="34" fill="#F4EFDD"/><text x="100" y="101" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="11" fill="#7A4A12">RUBIA</text><path d="M85 76v44" stroke="#fff" opacity=".22" stroke-width="4" stroke-linecap="round"/>')
  };

  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  /* Dibujos genéricos para productos nuevos de las categorías Comida y Otros */
  ART.comida = svg('Comida', shadow +
    '<path d="M48 70 Q48 30 100 30 Q152 30 152 70 Z" fill="#D9963B"/>' +
    '<ellipse cx="80" cy="46" rx="4" ry="2.2" fill="#F3D9A4"/><ellipse cx="102" cy="40" rx="4" ry="2.2" fill="#F3D9A4"/><ellipse cx="124" cy="48" rx="4" ry="2.2" fill="#F3D9A4"/>' +
    '<path d="M44 74 Q56 66 68 74 T92 74 T116 74 T140 74 T156 74 L156 82 L44 82 Z" fill="#6DAE3F"/>' +
    '<rect x="46" y="80" width="108" height="16" rx="8" fill="#6B3E26"/>' +
    '<path d="M50 96 L150 96 L140 106 L120 98 L100 108 L80 98 L60 106 Z" fill="#F2B632"/>' +
    '<path d="M48 106 H152 Q152 126 132 126 H68 Q48 126 48 106 Z" fill="#D9963B"/>');
  ART.otros = svg('Producto', shadow +
    '<path d="M60 52 H140 L148 126 H52 Z" fill="#3B82A0"/>' +
    '<path d="M80 54 V44 Q80 28 100 28 Q120 28 120 44 V54" fill="none" stroke="#2B607A" stroke-width="6" stroke-linecap="round"/>' +
    '<rect x="82" y="82" width="36" height="24" rx="4" fill="#F4F1E8"/>');
  /* Elige el dibujo según la categoría y el nombre del producto, así funciona aunque cambies nombres o agregues productos nuevos. */
  window.artFor = function (category, name) {
    var n = norm(name), k;
    if (category === 'comida' || category === 'otros') return ART[category];
    if (category === 'pizza') {
      k = /especial/.test(n) ? 'especial' : /argentina/.test(n) ? 'argentina' : /napolit/.test(n) ? 'napolitana' : /choclo/.test(n) ? 'choclo' : /fugaz/.test(n) ? 'fugazza' : 'comun';
    } else if (category === 'papas') {
      k = /gratin/.test(n) ? 'papas-gratinadas' : /cheddar/.test(n) ? 'papas-cheddar' : /argentin/.test(n) ? 'papas-argentinas' : /salchi/.test(n) ? 'salchipapas' : /dino/.test(n) ? 'dinopapas' : 'papas-simples';
    } else {
      k = /seven|lima/.test(n) ? 'sevenup' : /cerveza|norte/.test(n) ? 'norte' : /3\s*l/.test(n) ? 'pepsi3' : 'pepsi2';
    }
    return ART[k];
  };
})();
