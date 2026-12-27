/* Caja Punto Snack — lógica de la pantalla.
   Los datos (productos y pedidos) vienen de la base a través de DB (db.js).
   Solo el borrador del pedido en curso se guarda en este dispositivo. */
(function () {
  'use strict';

  var TZ = 'America/Argentina/Buenos_Aires';
  var DRAFT_KEY = 'puntoSnack.borrador.v1';
  var CATS = [{ id: 'all', t: 'Todo' }, { id: 'pizza', t: 'Pizzas' }, { id: 'papas', t: 'Papas' }, { id: 'bebida', t: 'Bebidas' }];

  /* ---------- Íconos ---------- */
  var IC = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
    bank: '<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>',
    cart: '<path d="M3 4h2l2.5 11h10L20 8H6.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>'
  };
  var icon = function (n, cls) {
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>';
  };

  /* ---------- Utilidades ---------- */
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var fmt = function (n) { return '$ ' + Number(n).toLocaleString('es-AR'); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var fine = function () { return window.matchMedia('(hover: hover) and (pointer: fine)').matches; };
  var payLabel = function (p) { return p === 'transferencia' ? 'Transferencia' : 'Efectivo'; };
  /* Fechas siempre en hora de Argentina, sin importar la configuración del aparato */
  var todayStr = function () { return new Date().toLocaleDateString('en-CA', { timeZone: TZ }); };
  var timeOf = function (iso) { return new Date(iso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: TZ }); };
  var nowHM = function () { return timeOf(new Date().toISOString()); };
  var dmy = function (s) { var p = s.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; };

  /* ---------- Estado ---------- */
  var products = [], byId = {}, PIZZAS = [];
  var orders = [];                       /* pedidos cobrados de hoy */
  var order = { name: '', items: [], pay: 'efectivo', paid: '' };   /* pedido en curso (borrador) */
  var cat = 'all', query = '';
  var halfA = null, halfB = null;
  var receiptRec = null, receiptNew = false;
  var busy = false, lastSync = 0;

  var loadDraft = function () {
    try {
      var d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (d && Array.isArray(d.items)) return { name: d.name || '', items: d.items, pay: d.pay === 'transferencia' ? 'transferencia' : 'efectivo', paid: d.paid || '' };
    } catch (e) {}
    return { name: '', items: [], pay: 'efectivo', paid: '' };
  };
  var saveDraft = function () { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(order)); } catch (e) {} };

  /* ---------- Productos ---------- */
  var shortName = function (p) { return p.name.replace(/^pizza\s+/i, ''); };
  /* Una mitad y mitad se guarda con el id "mm:idPizza1+idPizza2". Su precio es el promedio de las dos pizzas. */
  var P = function (id) {
    if (byId[id]) return byId[id];
    var m = /^mm:([0-9a-f-]{36})\+([0-9a-f-]{36})$/.exec(id);
    if (m) {
      var a = byId[m[1]], b = byId[m[2]];
      if (a && b && a.category === 'pizza' && b.category === 'pizza' && a.id !== b.id) {
        return { id: id, category: 'pizza', half: true, name: 'Mitad ' + shortName(a) + ' y mitad ' + shortName(b), price: Math.round((a.price + b.price) / 2) };
      }
    }
    return null;
  };
  function setProducts(list) {
    products = list; byId = {};
    list.forEach(function (p) { byId[p.id] = p; });
    PIZZAS = list.filter(function (p) { return p.category === 'pizza'; });
    var find = function (word) { return PIZZAS.filter(function (p) { return norm(p.name).indexOf(word) !== -1; })[0]; };
    if (!halfA || !byId[halfA]) halfA = (find('especial') || PIZZAS[0] || {}).id || null;
    if (!halfB || !byId[halfB]) halfB = (find('argentina') || PIZZAS[1] || PIZZAS[0] || {}).id || null;
  }
  var pic = function (p) { return p.photo ? '<img src="' + p.photo + '" alt="' + esc(p.name) + '">' : window.artFor(p.category, p.name); };

  var total = function () { return order.items.reduce(function (s, i) { return s + i.q * P(i.id).price; }, 0); };
  var count = function () { return order.items.reduce(function (s, i) { return s + i.q; }, 0); };
  var qtyOf = function (id) { var it = order.items.filter(function (i) { return i.id === id; })[0]; return it ? it.q : 0; };

  /* ---------- Avisos y utilidades de interfaz ---------- */
  var toastT;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2800);
  }
  function twoClick(btn, textEl, idle, armed, fn) {
    if (btn.dataset.armed) {
      clearTimeout(btn._t); delete btn.dataset.armed; textEl.textContent = idle; fn();
    } else {
      btn.dataset.armed = '1'; textEl.textContent = armed;
      btn._t = setTimeout(function () { delete btn.dataset.armed; textEl.textContent = idle; }, 3000);
    }
  }
  function copyText(t) {
    var done = function () { toast('Ticket copiado'); };
    var fallback = function () {
      try {
        var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); document.body.removeChild(ta);
        ok ? done() : toast('No se pudo copiar');
      } catch (e) { toast('No se pudo copiar'); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
  }
  function ticketText(r) {
    var lines = ['PUNTO SNACK', 'Pedido #' + r.num + ' · ' + r.name, dmy(r.date) + ' ' + r.time, ''];
    r.items.forEach(function (i) { lines.push(i.q + ' x ' + i.n + '  ' + fmt(i.q * i.p)); });
    lines.push('', 'TOTAL: ' + fmt(r.total), 'Pago: ' + payLabel(r.pay));
    if (r.pay === 'efectivo' && r.paid) { lines.push('Paga con: ' + fmt(r.paid)); if (r.change) lines.push('Vuelto: ' + fmt(r.change)); }
    return lines.join('\n');
  }

  /* ---------- Pantallas generales: carga / login / app ---------- */
  function showView(v) {
    $('#boot').hidden = v !== 'boot';
    $('#loginView').hidden = v !== 'login';
    $('#app').hidden = v !== 'app';
    document.body.classList.toggle('inapp', v === 'app');
  }
  function bootMessage(msg, withButtons) {
    showView('boot');
    $('#bootMsg').textContent = msg;
    $('#bootRetry').hidden = !withButtons; $('#bootOut').hidden = !withButtons;
  }
  function friendly(e) {
    var m = String((e && e.message) || e || '');
    if (/invalid login credentials/i.test(m)) return 'Email o contraseña incorrectos.';
    if (/email not confirmed/i.test(m)) return 'El email todavía no está confirmado en Supabase.';
    if (/failed to fetch|networkerror|load failed|retryable/i.test(m) || (e && e.name === 'AuthRetryableFetchError')) return 'No hay conexión con el servidor. Revisá tu internet.';
    return 'Error: ' + (m || 'desconocido');
  }

  /* ---------- Datos: cargar desde la base ---------- */
  function normOrder(r) {
    return {
      id: r.id, num: r.num, name: r.customer, date: r.sale_date, time: timeOf(r.created_at), pay: r.pay,
      total: r.total, paid: r.paid, change: r.change_amount,
      items: (r.order_items || []).map(function (i) { return { n: i.product_name, q: i.qty, p: i.unit_price }; })
    };
  }
  function refresh() {
    return Promise.all([DB.listProducts(), DB.listOrders(todayStr())]).then(function (res) {
      setProducts(res[0]);
      orders = res[1].map(normOrder);
      order.items = order.items.filter(function (i) { return P(i.id); });
      lastSync = Date.now();
    });
  }
  function enter() {
    bootMessage('Cargando tus datos…', false);
    order = loadDraft();
    refresh().then(function () {
      showView('app');
      renderAll();
      var h = location.hash.replace('#', '');
      go(h === 'pedido' || h === 'hoy' ? h : 'productos', true);
    }).catch(function (e) {
      bootMessage(friendly(e), true);
    });
  }

  /* ---------- Catálogo ---------- */
  function ctl(id) {
    var q = qtyOf(id);
    if (!q) return '<button class="add" type="button" data-add="' + id + '">Agregar a compra</button>';
    return '<div class="step"><button type="button" data-dec="' + id + '" aria-label="Quitar uno">' + icon('minus') + '</button><span class="q">' + q + '</span><button type="button" data-inc="' + id + '" aria-label="Agregar uno">' + icon('plus') + '</button></div>';
  }
  function card(p) {
    return '<article class="p' + (qtyOf(p.id) ? ' on' : '') + '"><div class="ph">' + pic(p) +
      '<button class="cam" type="button" data-photo="' + p.id + '" aria-label="Cambiar foto de ' + esc(p.name) + '">' + icon('cam') + '</button></div>' +
      '<div class="pb"><h3>' + esc(p.name) + '</h3><div class="price">' + fmt(p.price) + '</div><div class="ctl" data-ctl="' + p.id + '">' + ctl(p.id) + '</div></div></article>';
  }
  function visible() {
    var q = norm(query.trim());
    return products.filter(function (p) { return (cat === 'all' || p.category === cat) && (!q || norm(p.name).indexOf(q) !== -1); });
  }

  /* Tarjeta de pizza mitad y mitad */
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var halfId = function (a, b) { return PIZZAS.indexOf(byId[a]) <= PIZZAS.indexOf(byId[b]) ? 'mm:' + a + '+' + b : 'mm:' + b + '+' + a; };
  function showHalf() {
    var q = norm(query.trim());
    return PIZZAS.length >= 2 && (cat === 'all' || cat === 'pizza') && (!q || 'mitad y mitad pizza'.indexOf(q) !== -1);
  }
  function opts(sel) {
    return PIZZAS.map(function (p) { return '<option value="' + p.id + '"' + (p.id === sel ? ' selected' : '') + '>' + esc(cap(shortName(p))) + ' · ' + fmt(p.price) + '</option>'; }).join('');
  }
  function halfCard() {
    return '<article class="p half"><div class="ph" id="halfPh"></div><div class="pb"><h3>Pizza mitad y mitad</h3>' +
      '<p class="hint">Elegí dos sabores distintos. El precio es el promedio de las dos pizzas.</p>' +
      '<label class="fl">Primera mitad<select class="sel" data-half="a">' + opts(halfA) + '</select></label>' +
      '<label class="fl">Segunda mitad<select class="sel" data-half="b">' + opts(halfB) + '</select></label>' +
      '<div class="price" id="halfPrice"></div><div class="halfIn" id="halfIn"></div>' +
      '<div class="ctl"><button class="add" type="button" id="halfAdd" data-addhalf="1">Agregar a compra</button></div></div></article>';
  }
  function halfPic() {
    var ph = $('#halfPh'); if (!ph) return;
    var a = byId[halfA], b = byId[halfB];
    ph.innerHTML = '<div class="hw"><span class="hA">' + window.artFor(a.category, a.name) + '</span><span class="hB">' + window.artFor(b.category, b.name) + '</span><i class="cut"></i></div>';
  }
  function updateHalf() {
    if (!$('#halfPrice')) return;
    var same = halfA === halfB, id = halfId(halfA, halfB), p = same ? null : P(id), n = same ? 0 : qtyOf(id);
    $('#halfPrice').textContent = p ? fmt(p.price) : '—';
    $('#halfAdd').disabled = same;
    $('#halfIn').innerHTML = same ? '<span>Elegí dos sabores distintos.</span>'
      : '<span>(' + fmt(byId[halfA].price) + ' + ' + fmt(byId[halfB].price) + ') ÷ 2</span>' + (n ? '<b>× ' + n + ' en el pedido</b>' : '');
  }
  function addHalf() {
    if (halfA === halfB) return;
    var id = halfId(halfA, halfB);
    changeQty(id, 1);
    toast(P(id).name + ' agregado' + (order.name ? ' a ' + order.name : ''));
  }

  function renderGrid() {
    var list = visible(), html = '', done = !showHalf();
    list.forEach(function (p) {
      if (!done && p.category !== 'pizza') { html += halfCard(); done = true; }
      html += card(p);
    });
    if (!done) html += halfCard();
    $('#grid').innerHTML = html;
    $('#noRes').hidden = list.length > 0 || showHalf();
    halfPic(); updateHalf();
  }
  function renderChips() {
    $('#chips').innerHTML = CATS.map(function (c) {
      var n = c.id === 'all' ? products.length : products.filter(function (p) { return p.category === c.id; }).length;
      return '<button class="chip" type="button" data-cat="' + c.id + '" aria-pressed="' + (cat === c.id) + '">' + c.t + '<span>' + n + '</span></button>';
    }).join('');
  }
  function updateCtl() {
    updateHalf();
    $$('[data-ctl]').forEach(function (el) {
      var id = el.dataset.ctl;
      el.innerHTML = ctl(id);
      var c = el.closest('.p'); if (c) c.classList.toggle('on', qtyOf(id) > 0);
    });
  }
  function changeQty(id, d) {
    var it = order.items.filter(function (i) { return i.id === id; })[0];
    if (it) { it.q = Math.min(99, it.q + d); if (it.q <= 0) order.items = order.items.filter(function (i) { return i !== it; }); }
    else if (d > 0) { order.items.push({ id: id, q: 1 }); }
    saveDraft(); updateCtl(); renderOrder();
  }
  function focusCtl(id, pref) {
    if (!fine()) return;
    var el = document.querySelector('[data-ctl="' + id + '"] [' + pref + ']') || document.querySelector('[data-ctl="' + id + '"] button');
    if (el) el.focus({ preventScroll: true });
  }

  /* ---------- Pedido en curso ---------- */
  var nextNum = function () { return orders.reduce(function (m, r) { return Math.max(m, r.num); }, 0) + 1; };
  var quickAmounts = function (t) {
    var out = [t];
    [1000, 2000, 5000, 10000, 20000, 50000].forEach(function (b) { var v = Math.ceil(t / b) * b; if (v > t && out.indexOf(v) < 0) out.push(v); });
    return out.slice(0, 5);
  };
  function updateChange() {
    var el = $('#change'), paid = Number(order.paid) || 0, t = total();
    el.className = 'change';
    if (order.pay !== 'efectivo' || !paid || !t) { el.textContent = ''; return; }
    if (paid >= t) { el.textContent = paid === t ? 'Pago exacto' : 'Vuelto ' + fmt(paid - t); el.classList.add('ok'); }
    else { el.textContent = 'Faltan ' + fmt(t - paid); el.classList.add('short'); }
  }
  function renderOrder() {
    var t = total(), c = count(), empty = !order.items.length, num = nextNum();
    $('#orderNum').textContent = '#' + num;
    $('#lines').innerHTML = empty
      ? '<li class="emptyCart">' + icon('cart', 'big') + '<b>Todavía no hay productos</b><span>Tocá Agregar a compra en cualquier producto.</span><button class="btn sm" type="button" data-go="productos">Ver productos</button></li>'
      : order.items.map(function (i) {
        var p = P(i.id);
        return '<li class="line"><span class="ln">' + esc(p.name) + '</span><span class="lp">' + fmt(i.q * p.price) + '</span><span class="un">' + fmt(p.price) + ' c/u</span>' +
          '<span class="mini-step"><button type="button" data-ldec="' + p.id + '" aria-label="Quitar uno de ' + esc(p.name) + '">' + icon('minus') + '</button><span class="q">' + i.q + '</span><button type="button" data-linc="' + p.id + '" aria-label="Agregar uno de ' + esc(p.name) + '">' + icon('plus') + '</button></span></li>';
      }).join('');
    $$('input[name="pay"]').forEach(function (r) { r.checked = r.value === order.pay; });
    $('#cashBox').hidden = order.pay !== 'efectivo' || empty;
    if ($('#paidWith') !== document.activeElement) $('#paidWith').value = order.paid;
    if ($('#orderName') !== document.activeElement && $('#orderName').value !== order.name) $('#orderName').value = order.name;
    $('#quick').innerHTML = t ? quickAmounts(t).map(function (v, i) { return '<button type="button" class="qbtn" data-paid="' + v + '">' + (i === 0 ? 'Exacto' : fmt(v)) + '</button>'; }).join('') : '';
    updateChange();
    $('#tTotal').textContent = fmt(t);
    $('#itemsCount').textContent = c + (c === 1 ? ' ítem' : ' ítems');
    var paid = Number(order.paid) || 0, short = order.pay === 'efectivo' && paid > 0 && paid < t;
    var ch = $('#charge'); ch.disabled = empty || short || busy; ch.textContent = busy ? 'Guardando…' : empty ? 'Cobrar' : 'Cobrar ' + fmt(t);
    $('#clear').disabled = empty && !order.name;
    $('#miniTitle').textContent = 'Pedido #' + num;
    $('#miniName').textContent = order.name ? order.name + ' · ' + c + (c === 1 ? ' ítem' : ' ítems') : 'Sin nombre · tocá para nombrarlo';
    $('#miniTotal').textContent = fmt(t);
    var nb = $('#navBadge'); nb.hidden = !c; nb.textContent = c;
    renderChrome();
  }
  function renderChrome() {
    $('#mini').hidden = !order.items.length || $('#app').dataset.screen !== 'productos';
    $('#topTotal').textContent = fmt(orders.reduce(function (a, r) { return a + r.total; }, 0));
    $('#clock').textContent = nowHM();
  }
  function resetOrder() {
    order = { name: '', items: [], pay: 'efectivo', paid: '' };
    $('#orderName').value = ''; $('#paidWith').value = '';
    saveDraft();
  }

  /* Cobrar: guarda el pedido en la base. Si falla, el pedido en curso NO se pierde. */
  function charge() {
    if (busy || !order.items.length) return;
    var t = total(), paid = order.pay === 'efectivo' ? (Number(order.paid) || 0) : 0;
    if (order.pay === 'efectivo' && paid > 0 && paid < t) return;
    var row = {
      num: nextNum(), customer: order.name.trim() || 'Sin nombre', pay: order.pay,
      total: t, paid: paid, change_amount: paid > t ? paid - t : 0
    };
    var items = order.items.map(function (i) { var p = P(i.id); return { n: p.name, q: i.q, p: p.price }; });
    busy = true; renderOrder();
    DB.createOrder(row, items).then(function (saved) {
      var rec = normOrder(saved);
      orders.unshift(rec);
      resetOrder(); busy = false;
      updateCtl(); renderOrder(); renderHoy(); openReceipt(rec, true);
    }).catch(function (e) {
      busy = false; renderOrder();
      toast('No se pudo guardar el pedido. ' + friendly(e));
    });
  }

  /* ---------- Ticket ---------- */
  function receiptHTML(r) {
    var rows = r.items.map(function (i) { return '<div class="rl"><span>' + i.q + ' × ' + esc(i.n) + '</span><span>' + fmt(i.q * i.p) + '</span></div>'; }).join('');
    var pay = '<div class="r-pay">Pago: <b>' + payLabel(r.pay) + '</b>';
    if (r.pay === 'efectivo' && r.paid) { pay += '<br>Paga con: <b>' + fmt(r.paid) + '</b>'; if (r.change) pay += '<br>Vuelto: <b>' + fmt(r.change) + '</b>'; }
    pay += '</div>';
    return '<div class="r-brand"><img src="logo.jpg" alt=""><b>PUNTO SNACK</b></div>' +
      '<div class="r-meta"><strong>Pedido #' + r.num + ' · ' + esc(r.name) + '</strong><br>' + dmy(r.date) + ' · ' + esc(r.time) + '</div>' +
      '<div class="r-lines">' + rows + '</div>' +
      '<div class="r-total"><span>TOTAL</span><strong>' + fmt(r.total) + '</strong></div>' + pay +
      '<div class="r-foot">¡Gracias por tu compra!</div>';
  }
  function openReceipt(rec, isNew) {
    receiptRec = rec; receiptNew = isNew;
    $('#mHead').innerHTML = isNew ? '<div class="okbox">' + icon('check') + '<div><b>Pedido cobrado</b><small>Guardado en la base de datos</small></div></div>' : '';
    $('#receipt').innerHTML = receiptHTML(rec);
    $('#mClose').textContent = isNew ? 'Nuevo pedido' : 'Cerrar';
    $('#modal').hidden = false;
    if (fine()) $('#mClose').focus({ preventScroll: true });
  }
  function closeModal() {
    if ($('#modal').hidden) return;
    $('#modal').hidden = true;
    if (receiptNew) { receiptNew = false; go('productos'); }
  }

  /* ---------- Resumen de hoy ---------- */
  var kpi = function (label, value, hero) { return '<div class="kpi' + (hero ? ' hero' : '') + '"><span>' + label + '</span><strong>' + value + '</strong></div>'; };
  function renderHoy() {
    var list = orders;
    var tot = 0, cash = 0, tr = 0, items = 0, prod = {}, hours = {};
    list.forEach(function (r) {
      tot += r.total; if (r.pay === 'transferencia') tr += r.total; else cash += r.total;
      r.items.forEach(function (i) { items += i.q; var a = prod[i.n] || (prod[i.n] = { n: i.n, q: 0, a: 0 }); a.q += i.q; a.a += i.q * i.p; });
      var h = parseInt(r.time.slice(0, 2), 10); hours[h] = (hours[h] || 0) + r.total;
    });
    var n = list.length;
    $('#kpis').innerHTML = kpi('Ventas del día', fmt(tot), true) + kpi('Pedidos', n) + kpi('Ticket promedio', fmt(n ? Math.round(tot / n) : 0)) + kpi('Ítems vendidos', items);

    if (!tot) { $('#paySplit').innerHTML = '<p class="muted">Todavía no hay ventas hoy.</p>'; }
    else {
      var pc = Math.round(cash / tot * 100), pt = 100 - pc;
      $('#paySplit').innerHTML = '<div class="stack" role="img" aria-label="Efectivo ' + pc + '%, transferencia ' + pt + '%"><i class="s-c" style="width:' + pc + '%"></i><i class="s-t" style="width:' + pt + '%"></i></div>' +
        '<ul class="legend"><li><i class="dot c"></i><span>Efectivo</span><b>' + fmt(cash) + '</b><em>' + pc + '%</em></li><li><i class="dot t"></i><span>Transferencia</span><b>' + fmt(tr) + '</b><em>' + pt + '%</em></li></ul>';
    }

    var arr = Object.keys(prod).map(function (k) { return prod[k]; }).sort(function (a, b) { return b.q - a.q || b.a - a.a; }).slice(0, 5);
    $('#top').innerHTML = arr.length ? '<ol class="top5">' + arr.map(function (a) {
      return '<li><div class="tp1"><span>' + esc(a.n) + '</span><b>× ' + a.q + '</b></div><div class="tp-bar"><i style="width:' + Math.round(a.q / arr[0].q * 100) + '%"></i></div><span class="tp-amt">' + fmt(a.a) + '</span></li>';
    }).join('') + '</ol>' : '<p class="muted">Todavía no hay ventas hoy.</p>';

    var hs = Object.keys(hours).map(Number);
    if (!hs.length) { $('#hourly').innerHTML = '<p class="muted">Todavía no hay ventas hoy.</p>'; }
    else {
      var lo = Math.min.apply(null, hs), hi = Math.max.apply(null, hs), maxV = Math.max.apply(null, hs.map(function (h) { return hours[h]; }));
      if (hi - lo < 5) hi = Math.min(23, lo + 5);
      if (hi - lo < 5) lo = Math.max(0, hi - 5);
      var cols = '';
      for (var h = lo; h <= hi; h++) {
        var v = hours[h] || 0;
        cols += '<div class="hb" title="' + pad(h) + ' h: ' + fmt(v) + '"><span class="hv">' + (v ? Math.round(v / 1000) + 'k' : '') + '</span><div class="track">' + (v ? '<i style="height:' + Math.max(4, Math.round(v / maxV * 100)) + '%"></i>' : '') + '</div><span class="hl">' + pad(h) + '</span></div>';
      }
      $('#hourly').innerHTML = '<div class="hour" role="img" aria-label="Ventas por hora, en miles de pesos">' + cols + '</div>';
    }

    $('#ordCount').textContent = n ? n + (n === 1 ? ' pedido' : ' pedidos') : '';
    $('#orders').innerHTML = n ? list.map(function (r) {
      var txt = r.items.map(function (i) { return i.q + ' × ' + i.n; }).join(', ');
      return '<li class="ord"><div class="o1"><span class="num">#' + r.num + '</span><strong>' + esc(r.name) + '</strong><span class="time">' + esc(r.time) + '</span></div>' +
        '<p class="o2">' + esc(txt) + '</p>' +
        '<div class="o3"><span class="badge ' + r.pay + '">' + payLabel(r.pay) + '</span><span class="tot">' + fmt(r.total) + '</span>' +
        '<span class="acts"><button type="button" data-view="' + r.id + '">Ver ticket</button><button type="button" data-copy="' + r.id + '">Copiar</button><button type="button" data-del="' + r.id + '">Anular</button></span></div></li>';
    }).join('') : '<li class="none"><div class="noRes">Todavía no cobraste pedidos hoy. Cuando cobres uno aparece acá.</div></li>';
    renderChrome();
  }
  var findRec = function (id) { return orders.filter(function (r) { return String(r.id) === String(id); })[0]; };

  function renderAll() { renderChips(); renderGrid(); renderOrder(); renderHoy(); }

  /* ---------- Navegación entre pantallas ---------- */
  function go(s, fromHash) {
    var app = $('#app');
    if (fromHash && app.dataset.screen === s && app.dataset.ready) return;
    app.dataset.screen = s; app.dataset.ready = '1';
    $$('.tabs [data-go]').forEach(function (b) { b.setAttribute('aria-current', (b.dataset.go === 'hoy') === (s === 'hoy') ? 'page' : 'false'); });
    $$('.bnav [data-go]').forEach(function (b) { b.setAttribute('aria-current', b.dataset.go === s ? 'page' : 'false'); });
    if (!fromHash) { try { location.hash = s; } catch (e) {} }
    window.scrollTo(0, 0);
    if (s === 'hoy') renderHoy();
    renderChrome();
  }

  /* ---------- Eventos: login ---------- */
  $('#lShow').addEventListener('click', function () {
    var pw = $('#lPass'), show = pw.type === 'password';
    pw.type = show ? 'text' : 'password';
    this.textContent = show ? 'Ocultar' : 'Mostrar'; this.setAttribute('aria-pressed', String(show));
  });
  $('#loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var email = $('#lEmail').value.trim(), pass = $('#lPass').value, err = $('#lErr'), btn = $('#lGo');
    err.textContent = '';
    if (!email || !pass) { err.textContent = 'Completá el email y la contraseña.'; return; }
    btn.disabled = true; btn.textContent = 'Entrando…';
    DB.signIn(email, pass).then(function () {
      $('#lPass').value = '';
      enter();
    }).catch(function (ex) {
      err.textContent = friendly(ex);
    }).then(function () { btn.disabled = false; btn.textContent = 'Entrar'; });
  });
  function leave() {
    DB.signOut().catch(function () {}).then(function () {
      products = []; byId = {}; orders = []; closeModalQuiet();
      showView('login'); $('#lErr').textContent = '';
    });
  }
  function closeModalQuiet() { $('#modal').hidden = true; receiptNew = false; }
  $('#logout').addEventListener('click', leave);
  $('#bootOut').addEventListener('click', leave);
  $('#bootRetry').addEventListener('click', enter);

  /* ---------- Eventos: app ---------- */
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (g) go(g.dataset.go);
  });
  $('#q').addEventListener('input', function () { query = this.value; renderGrid(); });
  $('#chips').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]'); if (!b) return;
    cat = b.dataset.cat; renderChips(); renderGrid();
  });
  var photoFor = null;
  $('#grid').addEventListener('click', function (e) {
    var a = e.target.closest('[data-add]'), i = e.target.closest('[data-inc]'), d = e.target.closest('[data-dec]'), f = e.target.closest('[data-photo]'), h = e.target.closest('[data-addhalf]');
    if (h) { addHalf(); }
    else if (a) { changeQty(a.dataset.add, 1); focusCtl(a.dataset.add, 'data-inc'); toast(P(a.dataset.add).name + ' agregado' + (order.name ? ' a ' + order.name : '')); }
    else if (i) { changeQty(i.dataset.inc, 1); focusCtl(i.dataset.inc, 'data-inc'); }
    else if (d) { changeQty(d.dataset.dec, -1); focusCtl(d.dataset.dec, 'data-dec'); }
    else if (f) { photoFor = f.dataset.photo; $('#fileIn').click(); }
  });
  $('#grid').addEventListener('change', function (e) {
    var s = e.target.closest('[data-half]'); if (!s) return;
    if (s.dataset.half === 'a') halfA = s.value; else halfB = s.value;
    halfPic(); updateHalf();
  });
  /* Cambiar foto: se achica a 480x360 y se guarda en la base (columna photo) */
  $('#fileIn').addEventListener('change', function () {
    var f = this.files[0], input = this;
    if (!f || !photoFor) return;
    var id = photoFor, rd = new FileReader();
    rd.onload = function () {
      var img = new Image();
      img.onload = function () {
        var W = 480, H = 360, c = document.createElement('canvas'); c.width = W; c.height = H;
        var ctx = c.getContext('2d'), r = Math.max(W / img.width, H / img.height), w = img.width * r, h = img.height * r;
        ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
        var data = c.toDataURL('image/jpeg', 0.8);
        DB.setPhoto(id, data).then(function () {
          if (byId[id]) byId[id].photo = data;
          renderGrid(); toast('Foto actualizada');
        }).catch(function (e) { toast('No se pudo guardar la foto. ' + friendly(e)); });
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(f); input.value = '';
  });
  $('#lines').addEventListener('click', function (e) {
    var i = e.target.closest('[data-linc]'), d = e.target.closest('[data-ldec]');
    if (i) changeQty(i.dataset.linc, 1); else if (d) changeQty(d.dataset.ldec, -1);
  });
  $('#orderName').addEventListener('input', function () { order.name = this.value; saveDraft(); renderOrder(); });
  $$('input[name="pay"]').forEach(function (r) { r.addEventListener('change', function () { order.pay = r.value; saveDraft(); renderOrder(); }); });
  $('#paidWith').addEventListener('input', function () { order.paid = this.value.replace(/\D/g, '').slice(0, 9); this.value = order.paid; saveDraft(); renderOrder(); });
  $('#quick').addEventListener('click', function (e) {
    var b = e.target.closest('[data-paid]'); if (!b) return;
    order.paid = b.dataset.paid; saveDraft(); renderOrder();
  });
  $('#charge').addEventListener('click', charge);
  $('#clear').addEventListener('click', function () {
    twoClick(this, $('#clearTxt'), 'Vaciar', 'Tocá de nuevo', function () {
      resetOrder(); updateCtl(); renderOrder(); toast('Pedido vaciado');
    });
  });
  $('#orders').addEventListener('click', function (e) {
    var v = e.target.closest('[data-view]'), c = e.target.closest('[data-copy]'), d = e.target.closest('[data-del]');
    if (v) { var r = findRec(v.dataset.view); if (r) openReceipt(r, false); }
    else if (c) { var r2 = findRec(c.dataset.copy); if (r2) copyText(ticketText(r2)); }
    else if (d) {
      twoClick(d, d, 'Anular', '¿Anular?', function () {
        var id = d.dataset.del;
        DB.deleteOrder(id).then(function () {
          orders = orders.filter(function (x) { return String(x.id) !== String(id); });
          renderHoy(); renderOrder(); toast('Pedido anulado');
        }).catch(function (ex) { toast('No se pudo anular. ' + friendly(ex)); });
      });
    }
  });
  $('#mCopy').addEventListener('click', function () { if (receiptRec) copyText(ticketText(receiptRec)); });
  $('#mClose').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', function (e) { if (e.target === this) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
    if (e.key === '/' && fine() && !$('#app').hidden && document.activeElement && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'SELECT') { e.preventDefault(); $('#q').focus(); go('productos'); }
  });
  window.addEventListener('hashchange', function () {
    var s = location.hash.replace('#', '');
    if (!$('#app').hidden && (s === 'productos' || s === 'pedido' || s === 'hoy')) go(s, true);
  });

  /* Al volver a la app (o a la pestaña), si pasaron más de 30 s, se actualizan los datos: así se sincronizan los dispositivos */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible' || $('#app').hidden || busy || Date.now() - lastSync < 30000) return;
    refresh().then(function () { renderAll(); }).catch(function () {});
  });
  setInterval(function () { if (!$('#app').hidden) $('#clock').textContent = nowHM(); }, 20000);

  /* Si la sesión se cierra (vence o se cierra en otra pestaña), vuelve al login */
  DB.onAuth(function (event) {
    if (event === 'SIGNED_OUT') setTimeout(function () { if (!$('#app').hidden) { showView('login'); } }, 0);
  });

  /* ---------- Inicio ---------- */
  $$('[data-ic]').forEach(function (el) { el.innerHTML = icon(el.dataset.ic); });
  DB.getSession().then(function (session) {
    if (session) enter(); else showView('login');
  }).catch(function () { showView('login'); });
})();
