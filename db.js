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
    listProducts: function () {
      return sb.from('products').select('*').eq('active', true)
        .order('sort', { ascending: true }).order('created_at', { ascending: true }).then(check);
    },
    setPhoto: function (id, photo) {
      return sb.from('products').update({ photo: photo }).eq('id', id).then(check);
    },

    /* ---- Pedidos ---- */
    /* Pedidos de un día (con sus líneas). date = 'AAAA-MM-DD' */
    listOrders: function (date) {
      return sb.from('orders').select('*, order_items(*)').eq('sale_date', date)
        .order('num', { ascending: false }).then(check);
    },
    /* Guarda el pedido y después sus líneas. Si fallan las líneas, borra el pedido para no dejarlo a medias. */
    createOrder: function (order, items) {
      return sb.from('orders').insert(order).select().single().then(check).then(function (saved) {
        var rows = items.map(function (i) {
          return { order_id: saved.id, product_name: i.n, unit_price: i.p, qty: i.q };
        });
        return sb.from('order_items').insert(rows).then(function (res) {
          if (res.error) {
            return sb.from('orders').delete().eq('id', saved.id).then(function () { throw res.error; });
          }
          saved.order_items = rows;
          return saved;
        });
      });
    },
    deleteOrder: function (id) {
      return sb.from('orders').delete().eq('id', id).then(check);
    }
  };
})();
