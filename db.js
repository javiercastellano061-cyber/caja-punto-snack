/* Todo lo que habla con la base de datos vive en este archivo.
   El resto de la app solo llama a DB.algo() y no sabe nada de Supabase. */
(function () {
  'use strict';
  var cfg = window.CAJA_CONFIG;
  var sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY);

  /* Supabase responde { data, error }. Si hay error lo lanzamos, así se captura con .catch() */
  function check(res) {
    if (res.error) throw res.error;
    return res.data;
  }

  window.DB = {
    /* ---- Sesión ---- */
    getSession: function () {
      return sb.auth.getSession().then(function (r) { return r.data.session; });
    },
    onAuth: function (cb) {
      sb.auth.onAuthStateChange(function (event, session) { cb(event, session); });
    },
    signIn: function (email, password) {
      return sb.auth.signInWithPassword({ email: email, password: password }).then(check);
    },
    signOut: function () {
      return sb.auth.signOut();
    },

    /* ---- Productos ---- */
    /* Trae todos (también los ocultos); la app decide cuáles mostrar */
    listProducts: function () {
      return sb.from('products').select('*')
        .order('sort', { ascending: true }).order('created_at', { ascending: true }).then(check);
    },
    createProduct: function (fields) {
      return sb.from('products').insert(fields).select().single().then(check);
    },
    updateProduct: function (id, fields) {
      return sb.from('products').update(fields).eq('id', id).then(check);
    },
    setPhoto: function (id, photo) {
      return sb.from('products').update({ photo: photo }).eq('id', id).then(check);
    },
    /* Suma (o resta, con número negativo) stock de una bebida. Devuelve el stock nuevo. */
    adjustStock: function (id, delta) {
      return sb.rpc('adjust_stock', { p_id: id, p_delta: delta }).then(check);
    },

    /* ---- Pedidos ---- */
    /* Pedidos de la caja abierta (los que todavía no se cerraron), con sus líneas */
    listOrders: function () {
      return sb.from('orders').select('*, order_items(*)').is('cierre_id', null)
        .order('num', { ascending: false }).then(check);
    },
    /* Cierres de caja anteriores, el más nuevo primero */
    listCierres: function () {
      return sb.from('cierres').select('*').order('closed_at', { ascending: false }).limit(100).then(check);
    },
    /* Pedidos de un cierre */
    listCierreOrders: function (cierreId) {
      return sb.from('orders').select('*, order_items(*)').eq('cierre_id', cierreId)
        .order('num', { ascending: true }).then(check);
    },
    /* Cerrar caja: la función close_register junta los pedidos abiertos en un cierre */
    closeRegister: function (counted) {
      return sb.rpc('close_register', { p_counted: counted == null ? null : counted }).then(check);
    },
    /* Cobrar: la función create_order de la base guarda el pedido, sus líneas y descuenta el stock
       de las bebidas, todo junto. Si falta stock, no se guarda nada y avisa con "sin_stock:Nombre". */
    createOrder: function (order, items) {
      return sb.rpc('create_order', {
        p_num: order.num,
        p_customer: order.customer,
        p_pay: order.pay,
        p_total: order.total,
        p_paid: order.paid,
        p_change: order.change_amount,
        p_items: items.map(function (i) {
          return { product_id: i.pid || null, name: i.n, price: i.p, qty: i.q };
        })
      }).then(check);
    },
    /* Anular: la función delete_order devuelve el stock de las bebidas y borra el pedido */
    deleteOrder: function (id) {
      return sb.rpc('delete_order', { p_id: id }).then(check);
    }
  };
})();
