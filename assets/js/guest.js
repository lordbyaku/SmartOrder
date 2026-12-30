/* =====================================================================
 * GAHC Smart Outlet Ordering — Halaman Tamu (index.html)
 * Vanilla JS ES2017+, tanpa dependency.
 * ===================================================================== */
(function () {
  'use strict';

  var OUTLETS = ['Pandan Coffee Shop', 'Kemangi Lobby Lounge', 'Limaran Sky Lounge', 'Room Service'];
  var ROOM_SERVICE = 'Room Service';
  // Kategori (urutan, ikon, nama Inggris) diambil dari server; ini hanya cadangan bila server versi lama.
  var CATEGORIES = ['Signature', 'Makanan Utama', 'Minuman', 'Camilan & Pastry'];
  var CAT_EN = {};
  var LS_SESSION = 'gahc_guest';
  var LS_LANG = 'gahc_lang';

  /* ------------------------------ i18n ------------------------------ */
  var I18N = {
    id: {
      hotel: 'Grand Artos Hotel & Convention',
      chooseOutlet: 'Pilih Outlet', chooseOutletSub: 'Silakan pilih outlet tempat Anda memesan.',
      welcome: 'Selamat datang', authSub: 'Isi data singkat untuk mulai memesan. Tanpa password.',
      tabRegister: 'Tamu Baru', tabLogin: 'Pernah Pesan',
      phone: 'Nomor HP', phoneHint: 'Contoh 0812xxxx. Tamu asing: gunakan kode negara, misal +65 9123 4567.',
      name: 'Nama Lengkap', room: 'Nomor Kamar', roomHint: 'Wajib untuk Room Service.',
      continue: 'Lanjutkan', loginBtn: 'Masuk',
      chooseType: 'Pilih Tipe Pesanan', dineIn: 'DINE IN', takeAway: 'TAKE AWAY',
      tabMenu: 'Daftar Menu', tabOrders: 'Pesanan Saya',
      search: 'Cari menu…', all: 'Semua Menu',
      cat: { 'Signature': 'Chef Signature', 'Makanan Utama': 'Makanan Utama', 'Minuman': 'Minuman & Kopi', 'Camilan & Pastry': 'Camilan & Pastry' },
      add: 'Tambah', soldOut: 'Habis', noMenu: 'Menu tidak ditemukan.', stockLeft: function (n) { return 'Sisa ' + n; },
      stockMax: function (n, m) { return 'Stok ' + m + ' tinggal ' + n + '.'; },
      closedForce: 'Outlet sedang tutup sementara. Anda tetap dapat melihat menu.',
      closedHours: function (o, c) { return 'Outlet sedang tutup. Jam operasional ' + o + ' – ' + c + ' WIB. Anda tetap dapat melihat menu.'; },
      viewCart: 'Lihat Keranjang', items: 'item',
      cart: 'Keranjang Pesanan', cartEmpty: 'Keranjang masih kosong.',
      itemNote: 'Catatan item (opsional)', globalNote: 'Catatan untuk pesanan (opsional)',
      subtotal: 'Subtotal Menu', taxService: 'Tax & Service', total: 'Total Estimasi',
      sendOrder: 'Kirim Pesanan', sending: 'Mengirim…', orderType: 'Tipe Pesanan',
      room2: 'Kamar', changeRoom: 'Nomor kamar pengantaran',
      cashierTitle: 'Pesanan Diterima',
      cashierMsg: 'Pesanan telah kami terima. Silahkan ke kasir untuk melakukan pembayaran.',
      ok: 'OK', orderCode: 'Kode Pesanan',
      rsToast: function (r) { return 'Pesanan diterima! Akan kami antar ke Kamar ' + r + '.'; },
      noOrders: 'Belum ada pesanan.', refresh: 'Muat ulang',
      status: { NEW: 'Menunggu Konfirmasi Outlet', VHP_INPUTTED: 'Pesanan Sedang Disiapkan', COMPLETED: 'Pesanan Siap / Diantar', CANCELLED: 'Pesanan Dibatalkan' },
      reason: 'Alasan', logout: 'Ganti Akun', account: 'Akun',
      errNetwork: 'Koneksi bermasalah. Periksa internet lalu coba lagi.',
      errServer: 'Server sedang sibuk. Silakan coba lagi.',
      closedCannotOrder: 'Outlet sedang tutup, pesanan belum dapat dikirim.',
      added: 'ditambahkan ke keranjang', changeType: 'Ubah tipe pesanan', typeChanged: 'Tipe pesanan: ',
      incItem: 'Tambah 1', decItem: 'Kurangi 1', qtyOf: 'Jumlah', close: 'Tutup', searchLabel: 'Cari menu', categories: 'Kategori menu',
      menuChanged: 'Menu diperbarui. Silakan periksa kembali keranjang Anda.',
      invalidOutlet: 'Link outlet tidak dikenal. Silakan pilih outlet.',
      reqName: 'Nama lengkap wajib diisi.', reqPhone: 'Nomor HP tidak valid.', reqRoom: 'Nomor kamar wajib diisi.',
      favorite: 'Favorit', contains: 'Mengandung', quickNote: 'Catatan cepat', detailOf: 'Lihat detail', closedShort: 'Outlet tutup',
      addDrink: 'Tambah minuman?', reorder: 'Pesan lagi',
      reorderNone: 'Menu dari pesanan ini sedang tidak tersedia di outlet ini.',
      reorderSkip: function (n) { return 'Tidak tersedia / stok kurang: ' + n; },
      statusLabel: 'Status pesanan', notYet: 'Belum',
      steps: [['Pesanan terkirim', 'Menunggu konfirmasi outlet'], ['Diproses', 'Pesanan sedang disiapkan'], ['Selesai', 'Pesanan siap / diantar']],
    },
    en: {
      hotel: 'Grand Artos Hotel & Convention',
      chooseOutlet: 'Choose Outlet', chooseOutletSub: 'Please choose the outlet you are ordering from.',
      welcome: 'Welcome', authSub: 'Fill in a few details to start ordering. No password needed.',
      tabRegister: 'New Guest', tabLogin: 'Ordered Before',
      phone: 'Phone Number', phoneHint: 'International guests: include country code, e.g. +65 9123 4567.',
      name: 'Full Name', room: 'Room Number', roomHint: 'Required for Room Service.',
      continue: 'Continue', loginBtn: 'Sign in',
      chooseType: 'Choose Order Type', dineIn: 'DINE IN', takeAway: 'TAKE AWAY',
      tabMenu: 'Menu', tabOrders: 'My Orders',
      search: 'Search menu…', all: 'All Menu',
      cat: { 'Signature': 'Chef Signature', 'Makanan Utama': 'Main Course', 'Minuman': 'Drinks & Coffee', 'Camilan & Pastry': 'Snacks & Pastry' },
      add: 'Add', soldOut: 'Sold Out', noMenu: 'No menu found.', stockLeft: function (n) { return n + ' left'; },
      stockMax: function (n, m) { return 'Only ' + n + ' ' + m + ' left.'; },
      closedForce: 'This outlet is temporarily closed. You can still browse the menu.',
      closedHours: function (o, c) { return 'This outlet is currently closed. Opening hours ' + o + ' – ' + c + ' (WIB). You can still browse the menu.'; },
      viewCart: 'View Cart', items: 'item(s)',
      cart: 'Your Order', cartEmpty: 'Your cart is empty.',
      itemNote: 'Item note (optional)', globalNote: 'Order note (optional)',
      subtotal: 'Menu Subtotal', taxService: 'Tax & Service', total: 'Estimated Total',
      sendOrder: 'Place Order', sending: 'Sending…', orderType: 'Order Type',
      room2: 'Room', changeRoom: 'Delivery room number',
      cashierTitle: 'Order Received',
      cashierMsg: 'We have received your order. Please proceed to the cashier to complete your payment.',
      ok: 'OK', orderCode: 'Order Code',
      rsToast: function (r) { return 'Order received! We will deliver it to Room ' + r + '.'; },
      noOrders: 'No orders yet.', refresh: 'Refresh',
      status: { NEW: 'Waiting Order to Accept', VHP_INPUTTED: 'Order is Being Prepared', COMPLETED: 'Order Ready / On Delivery', CANCELLED: 'Order Cancelled' },
      reason: 'Reason', logout: 'Switch Account', account: 'Account',
      errNetwork: 'Connection problem. Please check your internet and try again.',
      errServer: 'Server is busy. Please try again.',
      closedCannotOrder: 'The outlet is closed, your order cannot be sent yet.',
      added: 'added to cart', changeType: 'Change order type', typeChanged: 'Order type: ',
      incItem: 'Add 1', decItem: 'Remove 1', qtyOf: 'Quantity', close: 'Close', searchLabel: 'Search menu', categories: 'Menu categories',
      menuChanged: 'The menu was updated. Please review your cart.',
      invalidOutlet: 'Unknown outlet link. Please choose an outlet.',
      reqName: 'Full name is required.', reqPhone: 'Invalid phone number.', reqRoom: 'Room number is required.',
      favorite: 'Favorite', contains: 'Contains', quickNote: 'Quick notes', detailOf: 'View details', closedShort: 'Outlet closed',
      addDrink: 'Add a drink?', reorder: 'Order again',
      reorderNone: 'The items in this order are not available at this outlet right now.',
      reorderSkip: function (n) { return 'Not available / low stock: ' + n; },
      statusLabel: 'Order status', notYet: 'Not yet',
      steps: [['Order sent', 'Waiting for outlet confirmation'], ['In progress', 'Your order is being prepared'], ['Done', 'Order ready / on delivery']],
    },
  };

  /* ------------------------------ utils ----------------------------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"'`]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c];
    });
  }
  function lsGet(k, def) { try { var v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* mode privat */ } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* */ } }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* */ } }
  function fmt(n) { return 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(Number(n) || 0)); }
  function rateLabel(r) { return String(Math.round(Number(r) * 100) / 100); }
  function uuid() {
    if (window.crypto && crypto.randomUUID) { try { return crypto.randomUUID(); } catch (e) { /* non-secure ctx */ } }
    var b = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(b);
    b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    var h = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  function dt(s) { // "2026-11-26 17:05:00" -> "26/11 17:05" (tanpa konversi zona waktu)
    if (!s) return '';
    var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
    return m ? m[3] + '/' + m[2] + ' ' + m[4] + ':' + m[5] : s;
  }
  function $(sel, root) { return (root || document).querySelector(sel); }

  /* ------------------------------ state ----------------------------- */
  var params = new URLSearchParams(location.search);
  var rawOutlet = params.get('outlet') || '';
  var outletMatch = OUTLETS.filter(function (o) { return o.toLowerCase() === rawOutlet.trim().toLowerCase(); })[0] || null;

  var state = {
    outlet: outletMatch,
    outletInfo: null,
    menus: [],
    lang: detectLang(),
    session: loadSession(),
    orderType: null,
    cart: [],
    category: 'ALL',
    search: '',
    view: 'menu',
    authTab: 'register',
    submitting: false,
    orders: [],
    ordersLoading: false,
    loadError: null,
  };
  if (state.outlet) {
    state.cart = lsGet('gahc_cart_' + state.outlet, []);
    if (!Array.isArray(state.cart)) state.cart = [];
    var t = ssGet('gahc_type_' + state.outlet);
    state.orderType = state.outlet === ROOM_SERVICE ? 'Room Service' : (t === 'Dine In' || t === 'Take Away' ? t : null);
  }

  /** Terapkan tema tampilan dari server (classic | glass | modern) dan simpan di perangkat agar tidak "berkedip" saat dibuka lagi. */
  function applyTheme(t) {
    if (t !== 'glass' && t !== 'modern') t = 'classic';
    var root = document.documentElement;
    if (t === 'classic') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.setAttribute('content', t === 'modern' ? '#ffffff' : t === 'glass' ? '#0c1f4a' : '#0b192c');
    try { localStorage.setItem('gahc_theme', t); } catch (e) { /* mode privat */ }
  }
  function T() { return I18N[state.lang]; }
  /** Nama kategori sesuai bahasa: nama Inggris dari admin, lalu terjemahan bawaan, lalu nama aslinya. */
  function catLabel(c) {
    var t = T();
    if (state.lang === 'en' && CAT_EN[c]) return CAT_EN[c];
    return (t.cat && t.cat[c]) || c;
  }
  function detectLang() {
    var saved = lsGet(LS_LANG, null);
    if (saved === 'id' || saved === 'en') return saved;
    var nav = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
    return (nav.indexOf('id') === 0 || nav.indexOf('in-') === 0 || nav === 'in') ? 'id' : 'en'; // Android lama memakai kode "in-ID"
  }
  function loadSession() {
    var s = lsGet(LS_SESSION, null);
    return s && s.phone && s.token && s.name ? s : null;
  }
  function saveSession(s) { state.session = s; lsSet(LS_SESSION, s); }
  function saveCart() { if (state.outlet) lsSet('gahc_cart_' + state.outlet, state.cart); }
  function isRS() { return state.outlet === ROOM_SERVICE; }
  function isOpen() { return !!(state.outletInfo && state.outletInfo.is_open); }
  function menuById(id) { return state.menus.filter(function (m) { return m.id === id; })[0] || null; }

  /* ------------------------------ API ------------------------------- */
  /** ID acak per HP/browser (pengganti MAC address yang tidak bisa dibaca website) untuk batas pesanan per perangkat. */
  function deviceId() {
    var k = 'gahc_device_id', v = '';
    try { v = localStorage.getItem(k) || ''; } catch (e) { /* */ }
    if (!/^[A-Za-z0-9\-]{16,64}$/.test(v)) {
      var a = new Uint8Array(16);
      (window.crypto || window.msCrypto).getRandomValues(a);
      v = 'd-' + Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      try { localStorage.setItem(k, v); } catch (e) { /* */ }
    }
    return v;
  }
  function api(url, opts) {
    opts = opts || {};
    var init = { method: opts.method || 'GET', headers: { 'Accept': 'application/json', 'X-Device-Id': deviceId() }, credentials: 'same-origin', cache: 'no-store' };
    if (opts.headers) Object.keys(opts.headers).forEach(function (k) { init.headers[k] = opts.headers[k]; });
    if (opts.body !== undefined) {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(opts.body);
    }
    return fetch(url, init).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (json) {
        if (!json) {
          var e1 = new Error(T().errServer); e1.status = res.status; throw e1;
        }
        if (!json.success) {
          var e2 = new Error(json.message || T().errServer); e2.status = res.status; e2.data = json.data || {}; throw e2;
        }
        return json.data;
      });
    }, function () {
      var e3 = new Error(T().errNetwork); e3.status = 0; throw e3;
    });
  }

  /* ------------------------------ UI helpers ------------------------ */
  function toast(msg, type) {
    var root = $('#toastRoot');
    var el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    if (type === 'err') el.setAttribute('role', 'alert');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { el.remove(); }, type === 'err' ? 5000 : 3200);
  }
  var modalSeq = 0;
  function openModal(html, opts) {
    opts = opts || {};
    var root = $('#modalRoot');
    var wrap = document.createElement('div');
    var id = 'mdl' + (++modalSeq);
    wrap.className = 'modal-backdrop' + (opts.sheet ? ' sheet' : '');
    wrap.innerHTML = '<div class="modal' + (opts.wide ? ' wide' : '') + '" role="dialog" aria-modal="true" tabindex="-1">' + html + '</div>';
    var dlg = wrap.firstChild, h = dlg.querySelector('h3');
    if (h) { h.id = id; dlg.setAttribute('aria-labelledby', id); }
    wrap._locked = !!opts.locked;
    wrap._returnFocus = document.activeElement;
    if (!opts.locked) {
      wrap.addEventListener('click', function (e) { if (e.target === wrap) closeModal(wrap); });
    }
    root.appendChild(wrap);
    document.body.style.overflow = 'hidden';
    // fokus ke dialog (pembaca layar langsung membaca judul; Tab mulai dari dalam dialog)
    setTimeout(function () { try { dlg.focus({ preventScroll: true }); } catch (e) { dlg.focus(); } }, 30);
    return wrap;
  }
  function closeModal(wrap) {
    if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
    if (wrap === cartModal) cartModal = null;
    if (detail && wrap === detail.modal) detail = null;
    if (!$('#modalRoot').children.length) document.body.style.overflow = '';
    var rf = wrap && wrap._returnFocus;
    if (rf && rf.focus && document.contains(rf)) { try { rf.focus({ preventScroll: true }); } catch (e) { /* */ } }
  }
  // Esc menutup dialog teratas (kecuali dialog wajib seperti konfirmasi pesanan)
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var all = $('#modalRoot').children, top = all[all.length - 1];
    if (top && !top._locked) { e.preventDefault(); closeModal(top); }
  });

  /* ------------------------------ Render ---------------------------- */
  var app = $('#app');

  function headerHTML(withNav) {
    var t = T();
    var s = state.session;
    var chips = '';
    if (s && withNav) {
      chips += '<button class="guest-chip" data-action="account">👤 ' + esc(s.name) + '</button>';
      if (isRS()) {
        chips += '<button class="guest-chip" data-action="change-room">🛏️ ' + esc(t.room2) + ' ' + esc(s.lastRoom || '-') + '</button>';
      } else if (state.orderType) {
        chips += '<button class="guest-chip" data-action="change-type" aria-haspopup="dialog" aria-label="' + esc(t.changeType + ': ' + state.orderType) + '">' +
          (state.orderType === 'Dine In' ? '🍽️ Dine In' : '🛍️ Take Away') + ' ▾</button>';
      }
    }
    return '<header class="app-header"><div class="container">' +
      '<div class="bar">' +
        '<div class="brand"><img src="assets/icons/icon-96.png?v=2" alt="" width="36" height="36">' +
          '<div class="brand-text">' + (withNav ? '<h1 class="t1">' : '<div class="t1">') + esc(state.outlet || t.hotel) + (withNav ? '</h1>' : '</div>') + '<div class="t2">' + esc(t.hotel) + '</div></div></div>' +
        '<div class="spacer"></div>' +
        '<div class="lang-toggle" role="group" aria-label="Language">' +
          '<button data-action="lang" data-lang="id" lang="id" aria-label="Bahasa Indonesia" aria-pressed="' + (state.lang === 'id') + '" class="' + (state.lang === 'id' ? 'active' : '') + '">ID</button>' +
          '<button data-action="lang" data-lang="en" lang="en" aria-label="English" aria-pressed="' + (state.lang === 'en') + '" class="' + (state.lang === 'en' ? 'active' : '') + '">EN</button>' +
        '</div>' +
      '</div>' +
      (chips ? '<div class="row wrap" style="padding-bottom:8px">' + chips + '</div>' : '') +
      (withNav ? '<nav class="tabs">' +
        '<button class="tab ' + (state.view === 'menu' ? 'active' : '') + '"' + (state.view === 'menu' ? ' aria-current="page"' : '') + ' data-action="view" data-view="menu">' + esc(t.tabMenu) + '</button>' +
        '<button class="tab ' + (state.view === 'orders' ? 'active' : '') + '"' + (state.view === 'orders' ? ' aria-current="page"' : '') + ' data-action="view" data-view="orders">' + esc(t.tabOrders) + '</button>' +
      '</nav>' : '') +
    '</div></header>';
  }

  function render() {
    var t = T();
    document.documentElement.lang = state.lang;
    document.title = (state.outlet ? state.outlet + ' — ' : '') + 'Smart Outlet Ordering';

    if (!state.outlet) return renderOutletPicker();
    if (state.loadError) {
      app.innerHTML = headerHTML(false) + '<div class="container narrow"><div class="empty"><div class="big">⚠️</div><p>' +
        esc(state.loadError) + '</p><button class="btn" data-action="reload">' + esc(t.refresh) + '</button></div></div>';
      return;
    }
    if (!state.outletInfo) return; // masih loading (skeleton bawaan HTML)
    if (!state.session || (isRS() && !state.session.lastRoom)) return renderAuth();
    if (!isRS() && !state.orderType) return renderTypeChoice();
    renderMain();
  }

  function renderOutletPicker() {
    var t = T();
    app.innerHTML = headerHTML(false) +
      '<div class="container narrow" style="padding-top:18px">' +
        (rawOutlet ? '<div class="banner warn">' + esc(t.invalidOutlet) + '</div>' : '') +
        '<h2 class="section-title">' + esc(t.chooseOutlet) + '</h2><p class="muted">' + esc(t.chooseOutletSub) + '</p>' +
        '<div class="stack">' + OUTLETS.map(function (o) {
          return '<a class="card row" style="text-decoration:none;color:inherit" href="?outlet=' + encodeURIComponent(o) + '">' +
            '<span style="font-size:26px">' + (o === ROOM_SERVICE ? '🛎️' : '☕') + '</span><strong class="spacer">' + esc(o) + '</strong><span>›</span></a>';
        }).join('') + '</div></div>';
  }

  /** Simpan isian form daftar/masuk agar tidak hilang saat ganti bahasa atau tab. */
  function captureAuthDraft() {
    var f = $('#authForm');
    if (!f) return;
    var d = state.authDraft || {};
    ['phone', 'name', 'room_number'].forEach(function (n) { var el = f.elements.namedItem(n); if (el) d[n] = el.value; });
    state.authDraft = d;
  }
  function renderAuth() {
    var t = T();
    var saved = lsGet(LS_SESSION, null) || {}, dr = state.authDraft || {};
    var s = { phone: dr.phone != null ? dr.phone : saved.phone, name: dr.name != null ? dr.name : saved.name, lastRoom: dr.room_number != null ? dr.room_number : saved.lastRoom };
    var isLogin = state.authTab === 'login';
    app.innerHTML = headerHTML(false) +
      '<div class="guest-hero"><div class="container narrow"><p>' + esc(t.welcome) + '</p><h1>' + esc(state.outlet) + '</h1>' +
      '<p class="small">' + esc(t.authSub) + '</p></div></div>' +
      '<div class="container narrow" style="margin-top:-14px">' +
        '<div class="card">' +
          '<div class="seg" style="width:100%;margin-bottom:14px">' +
            '<button type="button" style="flex:1" aria-pressed="' + !isLogin + '" class="' + (!isLogin ? 'active' : '') + '" data-action="auth-tab" data-tab="register">' + esc(t.tabRegister) + '</button>' +
            '<button type="button" style="flex:1" aria-pressed="' + isLogin + '" class="' + (isLogin ? 'active' : '') + '" data-action="auth-tab" data-tab="login">' + esc(t.tabLogin) + '</button>' +
          '</div>' +
          '<form id="authForm" class="stack" novalidate>' +
            '<label class="field"><span>' + esc(t.phone) + '</span><input class="input" name="phone" type="tel" inputmode="tel" autocomplete="tel" required maxlength="25" aria-describedby="phoneHint" value="' + esc(s.phone || '') + '" placeholder="0812 3456 7890"><div class="hint" id="phoneHint">' + esc(t.phoneHint) + '</div></label>' +
            (!isLogin ? '<label class="field"><span>' + esc(t.name) + '</span><input class="input" name="name" autocomplete="name" required maxlength="120" value="' + esc(s.name || '') + '"></label>' : '') +
            (isRS() ? '<label class="field"><span>' + esc(t.room) + '</span><input class="input" name="room_number" required maxlength="20" inputmode="text" autocapitalize="characters" aria-describedby="roomHint" value="' + esc(s.lastRoom || '') + '" placeholder="508"><div class="hint" id="roomHint">' + esc(t.roomHint) + '</div></label>' : '') +
            '<div class="error-text" id="authErr" role="alert" hidden></div>' +
            '<button class="btn gold lg block" type="submit">' + esc(isLogin ? t.loginBtn : t.continue) + '</button>' +
          '</form>' +
        '</div>' +
      '</div>';
    var form = $('#authForm');
    form.addEventListener('submit', onAuthSubmit);
  }

  function onAuthSubmit(e) {
    e.preventDefault();
    var t = T();
    var form = e.target;
    var btn = form.querySelector('button[type=submit]');
    var err = $('#authErr');
    function val(n) { var el = form.elements.namedItem(n); return el && el.value ? el.value.trim() : ''; }
    var data = {
      mode: state.authTab === 'login' ? 'login' : 'register',
      phone: val('phone'),
      name: val('name'),
      outlet: state.outlet,
      room_number: val('room_number').toUpperCase(),
    };
    err.hidden = true;
    if (data.phone.replace(/\D/g, '').length < 8) { err.textContent = t.reqPhone; err.hidden = false; return; }
    if (data.mode === 'register' && data.name.length < 2) { err.textContent = t.reqName; err.hidden = false; return; }
    if (isRS() && !data.room_number) { err.textContent = t.reqRoom; err.hidden = false; return; }
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>';
    api('api/auth_guest.php', { method: 'POST', body: data }).then(function (p) {
      saveSession({ phone: p.phone, name: p.name, lastRoom: data.room_number || p.last_room || null, preferredLang: state.lang, token: p.guest_token });
      state.authDraft = null;
      render();
    }).catch(function (ex) {
      err.textContent = ex.message; err.hidden = false;
      btn.disabled = false; btn.textContent = state.authTab === 'login' ? t.loginBtn : t.continue;
      if (ex.status === 404 && data.mode === 'login') {
        captureAuthDraft();
        state.authTab = 'register';
        setTimeout(function () { render(); var e2 = $('#authErr'); if (e2) { e2.textContent = ex.message; e2.hidden = false; } }, 0);
      }
    });
  }

  function renderTypeChoice() {
    var t = T();
    app.innerHTML = headerHTML(false) +
      '<div class="guest-hero"><div class="container narrow"><p>' + esc(t.welcome) + ', ' + esc(state.session.name) + '</p><h1>' + esc(state.outlet) + '</h1></div></div>' +
      '<div class="container narrow" style="padding-top:18px">' +
        '<h2 class="section-title center">' + esc(t.chooseType) + '</h2>' +
        '<div class="type-choice">' +
          '<button data-action="set-type" data-type="Dine In"><span class="ico">🍽️</span>' + esc(t.dineIn) + '</button>' +
          '<button data-action="set-type" data-type="Take Away"><span class="ico">🛍️</span>' + esc(t.takeAway) + '</button>' +
        '</div>' +
      '</div>';
  }

  function renderMain() {
    var t = T();
    var info = state.outletInfo;
    var closed = '';
    if (!info.is_open) {
      closed = '<div class="closed-banner">🕒 ' + esc(info.is_force_closed ? t.closedForce : t.closedHours(info.open_time, info.close_time)) + '</div>';
    }
    if (state.view === 'orders') {
      app.innerHTML = headerHTML(true) + '<main class="container narrow" style="padding-top:14px">' + closed +
        '<div class="row" style="margin:10px 0"><h2 class="section-title spacer" style="margin:0">' + esc(t.tabOrders) + '</h2>' +
        '<button class="btn ghost sm" data-action="refresh-orders">↻ ' + esc(t.refresh) + '</button></div>' +
        '<div id="ordersList"></div></main>';
      renderOrders();
      renderCartBar();
      return;
    }
    var cats = ['ALL'].concat(CATEGORIES.filter(function (c) { return state.menus.some(function (m) { return m.category === c; }); }));
    app.innerHTML = headerHTML(true) +
      '<main class="container">' + closed +
        '<div class="menu-toolbar">' +
          '<div class="search" role="search"><span class="ico" aria-hidden="true">🔍</span><input class="input" id="searchInput" type="search" aria-label="' + esc(t.searchLabel) + '" placeholder="' + esc(t.search) + '" value="' + esc(state.search) + '" autocomplete="off"></div>' +
          '<div class="chips" style="margin-top:10px" role="group" aria-label="' + esc(t.categories) + '">' + cats.map(function (c) {
            return '<button class="chip ' + (state.category === c ? 'active' : '') + '" aria-pressed="' + (state.category === c) + '" data-action="cat" data-cat="' + esc(c) + '">' +
              esc(c === 'ALL' ? t.all : catLabel(c)) + '</button>';
          }).join('') + '</div>' +
        '</div>' +
        '<div id="menuList"></div>' +
      '</main>';
    $('#searchInput').addEventListener('input', function (e) { state.search = e.target.value; renderMenuList(); spyCategory(); });
    watchHeaderHeight();
    renderMenuList();
    renderCartBar();
    spyCategory();
  }

  function reduceMotion() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }

  /** Batas bawah header + toolbar yang menempel. */
  function stickyBottom() {
    var h = $('.app-header'), tb = $('.menu-toolbar');
    return (h ? h.offsetHeight : 0) + (tb ? tb.offsetHeight : 0);
  }
  function setActiveChip(cat) {
    state.category = cat;
    var box = $('.menu-toolbar .chips');
    if (!box) return;
    box.querySelectorAll('[data-cat]').forEach(function (b) {
      var on = b.getAttribute('data-cat') === cat;
      if (on && !b.classList.contains('active')) box.scrollLeft = b.offsetLeft - box.offsetLeft - (box.clientWidth - b.offsetWidth) / 2;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on);
    });
  }
  /** Chip kategori yang aktif mengikuti bagian yang sedang dilihat tamu. */
  var spyLockUntil = 0;
  function spyCategory() {
    if (Date.now() < spyLockUntil || !$('#menuList')) return;
    var line = stickyBottom() + 24, cur = 'ALL', secs = document.querySelectorAll('[data-sec]');
    if (window.scrollY > 8) {
      secs.forEach(function (s) { if (s.getBoundingClientRect().top <= line) cur = s.getAttribute('data-sec'); });
      if (secs.length && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = secs[secs.length - 1].getAttribute('data-sec');
    }
    if (cur !== state.category) setActiveChip(cur);
  }
  var spyQueued = false;
  window.addEventListener('scroll', function () {
    if (spyQueued) return;
    spyQueued = true;
    requestAnimationFrame(function () { spyQueued = false; spyCategory(); });
  }, { passive: true });
  function jumpToCategory(cat) {
    if (state.search) { state.search = ''; $('#searchInput').value = ''; renderMenuList(); }
    var sec = null;
    document.querySelectorAll('[data-sec]').forEach(function (s) { if (s.getAttribute('data-sec') === cat) sec = s; });
    var y = sec ? sec.getBoundingClientRect().top + window.scrollY - stickyBottom() - 4 : 0;
    spyLockUntil = Date.now() + 800; // selama animasi scroll, chip tidak berkedip melewati kategori lain
    setActiveChip(cat);
    window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion() ? 'auto' : 'smooth' });
  }

  /** Toolbar pencarian menempel tepat di bawah header (tinggi header berubah: chip tamu, tab, lebar layar). */
  var headerRO = null;
  function watchHeaderHeight() {
    var h = $('.app-header');
    if (!h) return;
    var set = function () { document.documentElement.style.setProperty('--hdr-h', h.offsetHeight + 'px'); };
    set();
    if (headerRO) headerRO.disconnect();
    if (window.ResizeObserver) { headerRO = new ResizeObserver(set); headerRO.observe(h); }
  }

  function qtyInCart(id) {
    return state.cart.filter(function (c) { return c.menu_id === id; }).reduce(function (a, c) { return a + c.qty; }, 0);
  }

  /** Batas jumlah yang boleh dipesan (stok bila dibatasi, maks 99). */
  function maxQty(m) { return m.stock != null ? Math.min(99, m.stock) : 99; }

  function menuCardHTML(m) {
    var t = T();
    var q = qtyInCart(m.id);
    var canOrder = isOpen() && m.is_available && q < maxQty(m);
    var action;
    if (!m.is_available) action = '<span class="badge red">' + esc(t.soldOut) + '</span>';
    else if (q > 0) action = '<div class="qty" role="group" aria-label="' + esc(t.qtyOf + ' ' + m.name) + '"><button data-action="dec" data-id="' + m.id + '" aria-label="' + esc(t.decItem + ' ' + m.name) + '">−</button><span aria-live="polite">' + q + '</span><button data-action="inc" data-id="' + m.id + '" aria-label="' + esc(t.incItem + ' ' + m.name) + '"' + (canOrder ? '' : ' disabled') + '>+</button></div>';
    else action = '<button class="add-btn" data-action="inc" data-id="' + m.id + '" aria-label="' + esc(t.add + ' ' + m.name) + '"' + (canOrder ? '' : ' disabled') + '>+ ' + esc(t.add) + '</button>';
    var initial = esc((String(m.name || '').trim().charAt(0) || '•').toUpperCase());
    var img = m.image_url
      ? '<img src="' + esc(thumbUrl(m.image_url)) + '" data-full="' + esc(m.image_url) + '" data-ico="' + initial + '" alt="" loading="lazy" decoding="async" width="92" height="92">'
      : initial;
    return '<div class="menu-card' + (m.is_available ? '' : ' soldout') + '">' +
      '<div class="thumb" aria-hidden="true" data-action="detail" data-id="' + m.id + '">' + img + '</div>' +
      '<div class="info">' + (m.is_favorite ? '<div>' + favHTML() + '</div>' : '') +
        '<button type="button" class="info-btn" data-action="detail" data-id="' + m.id + '" aria-haspopup="dialog" title="' + esc(t.detailOf) + '"><span class="name">' + esc(m.name) + '</span>' +
        (m.description ? '<span class="desc">' + esc(m.description) + '</span>' : '') + '</button>' +
        (m.is_available && m.stock != null && m.stock <= 10 ? '<div class="stock-left">' + esc(t.stockLeft(m.stock)) + '</div>' : '') +
        '<div class="foot"><span class="price">' + fmt(m.price) + '</span>' + action + '</div></div></div>';
  }

  function favHTML() { return '<span class="fav-tag">★ ' + esc(T().favorite) + '</span>'; }

  /* ---------------------- Detail menu (quick view) ------------------- */
  var detail = null; // { id, qty, notes: [], modal }
  function openDetail(id) {
    var m = menuById(id), t = T();
    if (!m || detail) return;
    var initial = esc((String(m.name || '').trim().charAt(0) || '•').toUpperCase());
    detail = { id: id, qty: 1, notes: [], modal: null };
    detail.modal = openModal(
      '<button class="dv-close" data-action="close-detail" aria-label="' + esc(t.close) + '">✕</button>' +
      '<div class="modal-body dv-body">' +
        '<div class="dv-photo' + (m.image_url ? '' : ' empty-photo') + '">' + (m.image_url ? '<img src="' + esc(m.image_url) + '" data-ico="' + initial + '" alt="">' : '<span aria-hidden="true">' + initial + '</span>') + '</div>' +
        '<div class="dv-info">' + (m.is_favorite ? favHTML() : '') +
          '<h3 class="dv-name">' + esc(m.name) + '</h3><div class="dv-price">' + fmt(m.price) + '</div>' +
          (m.description ? '<p class="dv-desc">' + esc(m.description) + '</p>' : '') +
          (m.is_available && m.stock != null && m.stock <= 10 ? '<div class="stock-left">' + esc(t.stockLeft(m.stock)) + '</div>' : '') +
          (m.allergens && m.allergens.length ? '<div class="dv-sec"><span class="label">' + esc(t.contains) + '</span><div class="dv-tags">' + m.allergens.map(function (a) { return '<span class="dv-tag">' + esc(a) + '</span>'; }).join('') + '</div></div>' : '') +
          (m.quick_notes && m.quick_notes.length ? '<div class="dv-sec"><span class="label">' + esc(t.quickNote) + '</span><div class="dv-tags">' + m.quick_notes.map(function (n) { return '<button type="button" class="chip" data-action="dv-note" data-note="' + esc(n) + '" aria-pressed="false">' + esc(n) + '</button>'; }).join('') + '</div></div>' : '') +
        '</div></div>' +
      '<div class="modal-foot dv-foot">' +
        '<div class="qty" role="group" aria-label="' + esc(t.qtyOf + ' ' + m.name) + '"><button data-action="dv-dec" aria-label="' + esc(t.decItem) + '">−</button><span id="dvQty" aria-live="polite">1</span><button data-action="dv-inc" aria-label="' + esc(t.incItem) + '">+</button></div>' +
        '<button class="btn gold lg" id="dvAdd" data-action="dv-add"></button></div>', { sheet: true });
    detail.modal.firstChild.classList.add('dv');
    updateDetail();
  }
  function closeDetail() { if (detail) closeModal(detail.modal); }
  function updateDetail() {
    var m = menuById(detail.id), t = T(), w = detail.modal;
    var left = m && m.is_available && isOpen() ? maxQty(m) - qtyInCart(m.id) : 0;
    detail.qty = Math.max(1, Math.min(detail.qty, Math.max(1, left)));
    $('#dvQty', w).textContent = detail.qty;
    $('[data-action="dv-dec"]', w).disabled = detail.qty <= 1;
    $('[data-action="dv-inc"]', w).disabled = detail.qty >= left;
    var b = $('#dvAdd', w);
    b.disabled = left < 1;
    b.textContent = !isOpen() ? t.closedShort : !m.is_available ? t.soldOut : left < 1 ? t.stockMax(maxQty(m), m.name) : t.add + ' · ' + fmt(m.price * detail.qty);
  }
  function toggleDetailNote(el) {
    if (!detail) return;
    var n = el.getAttribute('data-note'), i = detail.notes.indexOf(n);
    if (i === -1) detail.notes.push(n); else detail.notes.splice(i, 1);
    el.classList.toggle('active', i === -1);
    el.setAttribute('aria-pressed', i === -1);
  }
  function addFromDetail() {
    if (!detail) return;
    var d = detail, src = flySource($('.dv-photo', d.modal));
    if (!addLine(d.id, d.qty, d.notes.join(', '))) { updateDetail(); return; }
    closeDetail();
    renderMenuList();
    renderCartBar();
    var back = document.querySelector('.info-btn[data-id="' + d.id + '"]');
    if (back) back.focus({ preventScroll: true });
    flyToCart(src);
  }
  /** Tambah sejumlah qty dengan catatan (baris dengan catatan sama digabung). false bila tidak bisa / melebihi stok. */
  function addLine(id, qty, note) {
    var m = menuById(id);
    note = String(note || '').slice(0, 255);
    if (!m || !m.is_available || !isOpen() || qtyInCart(id) + qty > maxQty(m)) return false;
    var same = state.cart.filter(function (c) { return c.menu_id === id && (c.note || '') === note; })[0];
    if (same) same.qty += qty; else state.cart.push({ menu_id: id, qty: qty, note: note });
    invalidateRequestId();
    saveCart();
    return true;
  }

  /* ------------------- Animasi foto terbang ke keranjang ------------- */
  /** Ambil posisi & isi foto SEBELUM daftar menu digambar ulang. */
  function flySource(el) {
    if (!el || reduceMotion() || !el.animate) return null;
    var r = el.getBoundingClientRect(), img = el.querySelector('img');
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, src: img ? img.currentSrc || img.src : '', text: img ? '' : el.textContent };
  }
  function pulseCart() {
    var b = $('#cartBar .btn');
    if (b && b.animate && !reduceMotion()) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
  }
  function flyToCart(from) {
    var b = $('#cartBar .btn');
    if (!from || !b) return;
    var t = b.getBoundingClientRect(), e = document.createElement('div');
    e.className = 'fly-thumb';
    e.setAttribute('aria-hidden', 'true');
    if (from.src) { var i = document.createElement('img'); i.alt = ''; i.src = from.src; e.appendChild(i); } else e.textContent = from.text;
    e.style.left = (from.x - 32) + 'px';
    e.style.top = (from.y - 32) + 'px';
    document.body.appendChild(e);
    var dx = t.left + 34 - from.x, dy = t.top + t.height / 2 - from.y;
    var done = function () { if (e.parentNode) { e.remove(); pulseCart(); } };
    e.animate([
      { transform: 'none', opacity: 1 },
      { transform: 'translate(' + dx * 0.5 + 'px,' + (dy * 0.35 - 40) + 'px) scale(.8)', opacity: 1, offset: 0.45 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.3)', opacity: 0.4 },
    ], { duration: 450, easing: 'ease-in' }).onfinish = done;
    setTimeout(done, 900); // cadangan bila tab sempat disembunyikan
  }

  /** Foto menu versi kecil (dibuat otomatis saat upload). Foto lama tanpa versi kecil → otomatis pakai foto asli. */
  var noThumb = {}; // foto lama tanpa thumbnail: cukup sekali 404, selanjutnya langsung pakai foto asli
  function thumbUrl(u) { return !noThumb[u] && /^uploads\/menus\/menu_[A-Za-z0-9_]+\.jpg$/.test(u) && !/_t\.jpg$/.test(u) ? u.replace(/\.jpg$/, '_t.jpg') : u; }
  // Gagal memuat foto: coba foto asli dulu, kalau tetap gagal tampilkan huruf awal nama menu.
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG' || !img.hasAttribute('data-ico')) return;
    var full = img.getAttribute('data-full');
    if (full && img.getAttribute('src') !== full) { noThumb[full] = true; img.setAttribute('src', full); return; }
    if (img.parentNode) img.parentNode.textContent = img.getAttribute('data-ico');
  }, true);

  function renderMenuList() {
    var t = T();
    var el = $('#menuList');
    if (!el) return;
    var q = state.search.trim().toLowerCase();
    var list = state.menus.filter(function (m) {
      if (q && (m.name + ' ' + (m.description || '')).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    if (!list.length) { el.innerHTML = '<div class="empty"><div class="big">🍽️</div>' + esc(t.noMenu) + '</div>'; return; }
    if (!q) {
      el.innerHTML = CATEGORIES.map(function (c) {
        var items = list.filter(function (m) { return m.category === c; });
        if (!items.length) return '';
        return '<h3 class="cat-title" data-sec="' + esc(c) + '">' + esc(catLabel(c)) + '</h3><div class="menu-grid">' + items.map(menuCardHTML).join('') + '</div>';
      }).join('');
      // menu dengan kategori yang belum terdaftar (server lama) tetap tampil
      var rest = list.filter(function (m) { return CATEGORIES.indexOf(m.category) === -1; });
      if (rest.length) el.innerHTML += '<h3 class="cat-title">🍽️ ' + esc(t.all) + '</h3><div class="menu-grid">' + rest.map(menuCardHTML).join('') + '</div>';
    } else {
      el.innerHTML = '<div class="menu-grid" style="margin-top:8px">' + list.map(menuCardHTML).join('') + '</div>';
    }
  }

  function cartTotals() {
    var subtotal = 0, tax = 0, rates = {};
    state.cart.forEach(function (c) {
      var m = menuById(c.menu_id);
      if (!m) return;
      var line = m.price * c.qty;
      subtotal += line;
      tax += line * m.tax_service_rate / 100;
      rates[rateLabel(m.tax_service_rate)] = true;
    });
    tax = Math.round(tax);
    var keys = Object.keys(rates);
    return { subtotal: subtotal, tax: tax, total: subtotal + tax, rateText: keys.length === 1 ? ' (' + keys[0] + '%)' : '', count: state.cart.reduce(function (a, c) { return a + c.qty; }, 0) };
  }

  function renderCartBar() {
    var t = T();
    var bar = $('#cartBar');
    var tot = cartTotals();
    if (!tot.count) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'cartBar';
      bar.className = 'cart-bar';
      document.body.appendChild(bar);
    }
    bar.innerHTML = '<button class="btn gold lg" data-action="open-cart"><span>🧺 ' + tot.count + ' ' + esc(t.items) + ' · ' + esc(t.viewCart) + '</span><span>' + fmt(tot.total) + '</span></button>';
  }

  /* ------------------------------ Cart ------------------------------ */
  function cartSignature() {
    return JSON.stringify([state.outlet, state.orderType, state.cart.map(function (c) { return [c.menu_id, c.qty, c.note || '']; })]);
  }
  function invalidateRequestId() { lsDel('gahc_req_' + state.outlet); }

  function addToCart(id, delta) {
    var m = menuById(id);
    if (!m) return;
    if (delta > 0 && (!m.is_available || !isOpen())) return;
    if (delta > 0 && qtyInCart(id) >= maxQty(m)) { toast(T().stockMax(maxQty(m), m.name), 'err'); return; }
    var lines = state.cart.filter(function (c) { return c.menu_id === id; });
    if (delta > 0) {
      var plain = lines.filter(function (c) { return !c.note; })[0];
      if (plain) plain.qty = Math.min(99, plain.qty + 1);
      else state.cart.push({ menu_id: id, qty: 1, note: '' });
    } else if (lines.length) {
      var last = lines[lines.length - 1];
      last.qty -= 1;
      if (last.qty <= 0) state.cart.splice(state.cart.indexOf(last), 1);
    }
    invalidateRequestId();
    saveCart();
    renderMenuList();
    renderCartBar();
  }

  var cartModal = null;
  function openCart() {
    if (cartModal) closeModal(cartModal);
    cartModal = openModal('<div class="modal-head"><h3>' + esc(T().cart) + '</h3><button class="icon-btn" data-action="close-cart" aria-label="' + esc(T().close) + '">✕</button></div>' +
      '<div class="modal-body" id="cartBody"></div><div class="modal-foot" id="cartFoot"></div>', { sheet: true });
    renderCartContent();
    var send = $('#sendBtn');
    if (send && !send.disabled) send.classList.add('shimmer'); // kilau lewat sekali saat keranjang dibuka
  }
  function closeCart() { if (cartModal) { closeModal(cartModal); cartModal = null; } }

  /** Kategori minuman dikenali dari namanya (Tea Time, Coffee Addict, Fresh Juice, Mocktail, Minuman, …). */
  var DRINK_RE = /\b(tea|teh|coffee|kopi|juice|jus|mocktails?|cocktails?|milk ?shakes?|smoothies?|drinks?|beverages?|minuman|minum)\b/i;
  function isDrink(m) { return DRINK_RE.test(m.category) || DRINK_RE.test(CAT_EN[m.category] || ''); }
  /** Maks 2 minuman (Favorit lebih dulu, beda kategori) bila keranjang belum berisi minuman. */
  function upsellHTML() {
    var t = T();
    if (!isOpen() || state.submitting || state.cart.some(function (c) { var m = menuById(c.menu_id); return m && isDrink(m); })) return '';
    var list = state.menus.filter(function (m) { return isDrink(m) && m.is_available; });
    list = list.filter(function (m) { return m.is_favorite; }).concat(list.filter(function (m) { return !m.is_favorite; }));
    var pick = list.slice(0, 1);
    if (list.length > 1) pick.push(list.slice(1).filter(function (m) { return m.is_favorite || m.category !== pick[0].category; })[0] || list[1]);
    if (!pick.length) return '';
    return '<div class="upsell"><div class="label">' + esc(t.addDrink) + '</div><div class="upsell-row">' + pick.map(function (m) {
      return '<div class="upsell-item"><div class="bold">' + esc(m.name) + '</div><div class="small muted">' + fmt(m.price) + '</div>' +
        '<button type="button" class="add-btn" data-action="upsell" data-id="' + m.id + '" aria-label="' + esc(t.add + ' ' + m.name) + '">+ ' + esc(t.add) + '</button></div>';
    }).join('') + '</div></div>';
  }

  function renderCartContent() {
    var t = T();
    var typedRoom = $('#cartRoom') ? $('#cartRoom').value : null; // jangan hilangkan nomor kamar yang baru diketik
    var body = $('#cartBody'), foot = $('#cartFoot');
    if (!body) return;
    if (!state.cart.length) {
      body.innerHTML = '<div class="empty"><div class="big">🧺</div>' + esc(t.cartEmpty) + '</div>';
      foot.innerHTML = '<button class="btn ghost" data-action="close-cart">' + esc(t.ok) + '</button>';
      return;
    }
    var tot = cartTotals();
    var typeBlock = isRS()
      ? '<label class="field"><span>' + esc(t.changeRoom) + '</span><input class="input" id="cartRoom" maxlength="20" autocapitalize="characters" value="' + esc(typedRoom !== null ? typedRoom : state.session.lastRoom || '') + '"></label>'
      : '<div><span class="label">' + esc(t.orderType) + '</span><div class="seg">' +
          '<button class="' + (state.orderType === 'Dine In' ? 'active' : '') + '" data-action="cart-type" data-type="Dine In">🍽️ Dine In</button>' +
          '<button class="' + (state.orderType === 'Take Away' ? 'active' : '') + '" data-action="cart-type" data-type="Take Away">🛍️ Take Away</button>' +
        '</div></div>';
    body.innerHTML =
      state.cart.map(function (c, i) {
        var m = menuById(c.menu_id);
        if (!m) return '';
        return '<div class="cart-line"><div class="grow"><div class="bold">' + esc(m.name) + '</div>' +
          '<div class="small muted">' + fmt(m.price) + '</div>' +
          '<input class="input sm note" data-note-index="' + i + '" maxlength="255" aria-label="' + esc(t.itemNote + ' — ' + m.name) + '" placeholder="' + esc(t.itemNote) + '" value="' + esc(c.note || '') + '"></div>' +
          '<div class="right"><div class="bold">' + fmt(m.price * c.qty) + '</div><div class="qty" style="margin-top:6px">' +
            '<button data-action="line-dec" data-index="' + i + '" aria-label="' + esc(t.decItem + ' ' + m.name) + '">−</button><span>' + c.qty + '</span>' +
            '<button data-action="line-inc" data-index="' + i + '" aria-label="' + esc(t.incItem + ' ' + m.name) + '"' + (m.is_available && qtyInCart(m.id) < maxQty(m) ? '' : ' disabled') + '>+</button></div></div></div>';
      }).join('') + upsellHTML() +
      '<div class="stack" style="margin-top:12px">' + typeBlock +
        '<label class="field"><span>' + esc(t.globalNote) + '</span><textarea class="input" id="globalNote" maxlength="500">' + esc(lsGet('gahc_note_' + state.outlet, '') || '') + '</textarea></label>' +
      '</div>' +
      '<div class="summary">' +
        '<div class="line"><span>' + esc(t.subtotal) + '</span><span>' + fmt(tot.subtotal) + '</span></div>' +
        '<div class="line"><span>' + esc(t.taxService + tot.rateText) + '</span><span>' + fmt(tot.tax) + '</span></div>' +
        '<div class="line total"><span>' + esc(t.total) + '</span><span>' + fmt(tot.total) + '</span></div>' +
      '</div>' +
      (!isOpen() ? '<div class="closed-banner">' + esc(t.closedCannotOrder) + '</div>' : '');
    foot.innerHTML = '<button class="btn gold lg block" id="sendBtn" data-action="send"' + (isOpen() && !state.submitting ? '' : ' disabled') + '>' +
      (state.submitting ? '<span class="spinner"></span> ' + esc(t.sending) : esc(t.sendOrder) + ' · ' + fmt(tot.total)) + '</button>';

    body.querySelectorAll('[data-note-index]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var line = state.cart[Number(inp.getAttribute('data-note-index'))];
        if (line) { line.note = inp.value.slice(0, 255); invalidateRequestId(); saveCart(); }
      });
    });
    var gn = $('#globalNote');
    gn.addEventListener('input', function () { lsSet('gahc_note_' + state.outlet, gn.value); invalidateRequestId(); });
    var room = $('#cartRoom');
    if (room) room.addEventListener('input', function () { invalidateRequestId(); });
  }

  function submitOrder() {
    var t = T();
    if (state.submitting) return;
    if (!isOpen()) { toast(t.closedCannotOrder, 'err'); return; }
    if (!state.cart.length) return;
    var room = null;
    if (isRS()) {
      room = ($('#cartRoom') ? $('#cartRoom').value : state.session.lastRoom || '').trim().toUpperCase();
      if (!room) { toast(t.reqRoom, 'err'); return; }
    }
    var note = ($('#globalNote') ? $('#globalNote').value : '').trim();

    // client_request_id: dipakai ulang bila keranjang sama (retry setelah jaringan putus = tidak dobel).
    var sig = cartSignature() + '|' + room + '|' + note;
    var saved = lsGet('gahc_req_' + state.outlet, null);
    var requestId = saved && saved.sig === sig ? saved.id : uuid();
    lsSet('gahc_req_' + state.outlet, { id: requestId, sig: sig });

    state.submitting = true;
    renderCartContent();

    api('api/orders.php', {
      method: 'POST',
      body: {
        client_request_id: requestId,
        outlet: state.outlet,
        order_type: isRS() ? 'Room Service' : state.orderType,
        phone: state.session.phone,
        guest_token: state.session.token,
        room_number: room,
        global_note: note,
        items: state.cart.map(function (c) { return { menu_id: c.menu_id, qty: c.qty, note: c.note || '' }; }),
      },
    }).then(function (data) {
      state.submitting = false;
      state.cart = [];
      saveCart();
      lsDel('gahc_req_' + state.outlet);
      lsDel('gahc_note_' + state.outlet);
      closeCart();
      renderCartBar();
      if (isRS()) {
        var s = state.session; s.lastRoom = room; saveSession(s);
        toast(t.rsToast(room), 'ok');
        state.view = 'orders';
        render();
        loadOrders();
      } else {
        render();
        showCashierModal(data.order);
      }
    }).catch(function (e) {
      state.submitting = false;
      var code = e.data && e.data.code;
      if (e.status !== 0 && e.status < 500) lsDel('gahc_req_' + state.outlet); // ditolak server => id baru saat kirim ulang
      if (code === 'GUEST_SESSION') {
        closeCart(); lsDel(LS_SESSION); state.session = null; toast(e.message, 'err'); render(); return;
      }
      if (code === 'MENU_CHANGED' || code === 'SOLD_OUT' || code === 'OUTLET_CLOSED') {
        toast(e.message, 'err');
        loadMenus(true).then(function () {
          state.cart = state.cart.filter(function (c) { var m = menuById(c.menu_id); return m && m.is_available; });
          clampCartToStock();
          saveCart(); renderCartContent(); renderCartBar();
        });
        return;
      }
      toast(e.message, 'err');
      renderCartContent();
    });
  }

  function showCashierModal(order) {
    var t = T();
    var w = openModal('<div class="modal-body center" style="padding-top:24px">' +
      '<div class="success-ico">✓</div><h3 style="margin:0 0 8px;color:var(--heading, var(--navy))">' + esc(t.cashierTitle) + '</h3>' +
      '<p style="font-size:16px;margin:0 0 12px">' + esc(t.cashierMsg) + '</p>' +
      '<div class="badge gold" style="font-size:14px;padding:6px 14px">' + esc(t.orderCode) + ': ' + esc(order.order_code) + '</div>' +
      '<p class="bold" style="margin:12px 0 0">' + esc(t.total) + ': ' + fmt(order.grand_total) + '</p></div>' +
      '<div class="modal-foot"><button class="btn gold lg" data-close>' + esc(t.ok) + '</button></div>', { locked: true });
    w.querySelector('[data-close]').addEventListener('click', function () {
      closeModal(w); state.view = 'orders'; render(); loadOrders();
    });
  }

  /* ------------------------------ Orders ---------------------------- */
  var ordersTimer = null;
  function loadOrders() {
    if (!state.session) return Promise.resolve();
    state.ordersLoading = true;
    return api('api/orders.php?guest=1', { headers: { 'X-Guest-Phone': state.session.phone, 'X-Guest-Token': state.session.token } })
      .then(function (d) { state.orders = d.orders || []; state.ordersLoading = false; renderOrders(); })
      .catch(function (e) {
        state.ordersLoading = false;
        if (e.status === 403) { lsDel(LS_SESSION); state.session = null; render(); return; }
        renderOrders(e.message);
      });
  }
  function statusBadge(s) {
    var t = T();
    var cls = { NEW: 'amber', VHP_INPUTTED: 'blue', COMPLETED: 'green', CANCELLED: 'grey' }[s] || 'grey';
    return '<span class="badge ' + cls + '">' + esc(t.status[s] || s) + '</span>';
  }
  function renderOrders(errMsg) {
    var t = T();
    var el = $('#ordersList');
    if (!el) return;
    if (errMsg) { el.innerHTML = '<div class="banner warn">' + esc(errMsg) + '</div>'; return; }
    if (state.ordersLoading && !state.orders.length) { el.innerHTML = '<div class="skeleton" style="height:120px"></div>'; return; }
    if (!state.orders.length) { el.innerHTML = '<div class="empty"><div class="big">🧾</div>' + esc(t.noOrders) + '</div>'; return; }
    var stepIdx = { NEW: 1, VHP_INPUTTED: 2, COMPLETED: 3, CANCELLED: 0 };
    el.innerHTML = state.orders.map(function (o) {
      var active = o.status === 'NEW' || o.status === 'VHP_INPUTTED';
      var steps = o.status === 'CANCELLED' ? '' : active ? timelineHTML(stepIdx[o.status]) : '<div class="status-steps">' + [1, 2, 3].map(function (i) { return '<i class="' + (stepIdx[o.status] >= i ? 'on' : '') + '"></i>'; }).join('') + '</div>';
      return '<div class="order-card">' +
        '<div class="row"><strong class="spacer">' + esc(o.order_code) + '</strong>' + statusBadge(o.status) + '</div>' +
        '<div class="small muted">' + esc(o.outlet_name) + ' · ' + esc(o.order_type === 'Room Service' ? T().room2 + ' ' + (o.room_number || '') : o.order_type) + ' · ' + esc(dt(o.created_at)) + '</div>' +
        steps +
        '<div style="margin-top:8px">' + o.items.map(function (it) {
          return '<div class="row small"><span class="bold">' + it.qty + '×</span><span class="spacer">' + esc(it.menu_name) +
            (it.item_note ? ' <em class="muted">(' + esc(it.item_note) + ')</em>' : '') + '</span><span>' + fmt(it.line_total) + '</span></div>';
        }).join('') + '</div>' +
        (o.status === 'CANCELLED' && o.cancel_reason ? '<div class="banner warn small">' + esc(t.reason) + ': ' + esc(o.cancel_reason) + '</div>' : '') +
        '<div class="summary small"><div class="line"><span>' + esc(t.subtotal) + '</span><span>' + fmt(o.subtotal) + '</span></div>' +
        '<div class="line"><span>' + esc(t.taxService) + '</span><span>' + fmt(o.tax_service_amount) + '</span></div>' +
        '<div class="line total"><span>' + esc(t.total) + '</span><span>' + fmt(o.grand_total) + '</span></div></div>' +
        '<button type="button" class="btn ghost block reorder" data-action="reorder" data-id="' + o.id + '" aria-label="' + esc(t.reorder + ' ' + o.order_code) + '">↻ ' + esc(t.reorder) + '</button>' +
      '</div>';
    }).join('');
  }
  function timelineHTML(step) {
    var t = T();
    return '<ol class="timeline" aria-label="' + esc(t.statusLabel) + '">' + t.steps.map(function (s, i) {
      var on = i < step;
      return '<li class="' + (on ? 'on' : '') + '"' + (i === step - 1 ? ' aria-current="step"' : '') + '><span class="dot" aria-hidden="true">' + (on ? '✓' : i + 1) + '</span>' +
        '<div><div class="tl-t">' + esc(s[0]) + '</div><div class="tl-s">' + esc(on ? s[1] : t.notYet) + '</div></div></li>';
    }).join('') + '</ol>';
  }
  /** Masukkan lagi isi pesanan lama ke keranjang (harga & stok terbaru), lalu buka keranjang untuk diperiksa tamu. */
  function reorder(id) {
    var t = T(), o = state.orders.filter(function (x) { return x.id === id; })[0];
    if (!o) return;
    if (!isOpen()) { toast(t.closedCannotOrder, 'err'); return; }
    var added = 0, skipped = [];
    o.items.forEach(function (it) {
      if (it.menu_id !== null && addLine(it.menu_id, it.qty, it.item_note)) added++;
      else skipped.push(it.menu_name);
    });
    if (!added) { toast(t.reorderNone, 'err'); return; }
    renderCartBar();
    openCart();
    if (skipped.length) toast(t.reorderSkip(skipped.join(', ')), 'err');
  }
  function startOrdersPolling() {
    clearInterval(ordersTimer);
    ordersTimer = setInterval(function () {
      if (state.view === 'orders' && document.visibilityState === 'visible') loadOrders();
    }, 15000);
  }

  /* ------------------------------ Actions --------------------------- */
  function showAccountMenu() {
    var t = T();
    var s = state.session;
    var w = openModal('<div class="modal-head"><h3>' + esc(t.account) + '</h3><button class="icon-btn" data-close aria-label="' + esc(t.close) + '">✕</button></div>' +
      '<div class="modal-body"><p class="bold" style="margin:0">' + esc(s.name) + '</p><p class="muted" style="margin:2px 0 0">' + esc(s.phone) + '</p></div>' +
      '<div class="modal-foot"><button class="btn ghost" data-close>' + esc(t.ok) + '</button><button class="btn red" data-logout>' + esc(t.logout) + '</button></div>', { sheet: true });
    w.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { closeModal(w); }); });
    w.querySelector('[data-logout]').addEventListener('click', function () {
      closeModal(w);
      var keepPhone = { phone: s.phone };
      lsSet(LS_SESSION, keepPhone); // simpan no. HP sebagai prefill, tetapi sesi dihapus
      state.session = null; state.orders = []; state.view = 'menu';
      render();
    });
  }

  function chooseType() {
    var t = T();
    var w = openModal('<div class="modal-head"><h3>' + esc(t.changeType) + '</h3><button class="icon-btn" data-close aria-label="' + esc(t.close) + '">✕</button></div>' +
      '<div class="modal-body"><div class="type-choice" style="margin:0">' +
        '<button data-type="Dine In" aria-pressed="' + (state.orderType === 'Dine In') + '"' + (state.orderType === 'Dine In' ? ' style="border-color:var(--gold)"' : '') + '><span class="ico" aria-hidden="true">🍽️</span>' + esc(t.dineIn) + '</button>' +
        '<button data-type="Take Away" aria-pressed="' + (state.orderType === 'Take Away') + '"' + (state.orderType === 'Take Away' ? ' style="border-color:var(--gold)"' : '') + '><span class="ico" aria-hidden="true">🛍️</span>' + esc(t.takeAway) + '</button>' +
      '</div></div>', { sheet: true });
    w.querySelector('[data-close]').addEventListener('click', function () { closeModal(w); });
    w.querySelectorAll('[data-type]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-type');
        closeModal(w);
        if (v === state.orderType) return;
        state.orderType = v;
        ssSet('gahc_type_' + state.outlet, v);
        invalidateRequestId();
        render();
        toast(t.typeChanged + v, 'ok');
      });
    });
  }

  function changeRoom() {
    var t = T();
    var w = openModal('<div class="modal-head"><h3>' + esc(t.changeRoom) + '</h3><button class="icon-btn" data-close aria-label="' + esc(t.close) + '">✕</button></div>' +
      '<div class="modal-body"><input class="input" id="roomInp" maxlength="20" autocapitalize="characters" aria-label="' + esc(t.room) + '" value="' + esc(state.session.lastRoom || '') + '"></div>' +
      '<div class="modal-foot"><button class="btn gold" data-save>' + esc(t.ok) + '</button></div>', { sheet: true });
    w.querySelector('[data-close]').addEventListener('click', function () { closeModal(w); });
    w.querySelector('[data-save]').addEventListener('click', function () {
      var v = w.querySelector('#roomInp').value.trim().toUpperCase();
      if (!v) { toast(t.reqRoom, 'err'); return; }
      var s = state.session; s.lastRoom = v; saveSession(s); invalidateRequestId();
      closeModal(w); render();
    });
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var a = el.getAttribute('data-action');
    switch (a) {
      case 'lang':
        captureAuthDraft();
        state.lang = el.getAttribute('data-lang');
        lsSet(LS_LANG, state.lang);
        if (state.session) { state.session.preferredLang = state.lang; saveSession(state.session); }
        render();
        if (cartModal) { closeCart(); openCart(); }
        break;
      case 'auth-tab': captureAuthDraft(); state.authTab = el.getAttribute('data-tab'); render(); break;
      case 'set-type':
        state.orderType = el.getAttribute('data-type');
        ssSet('gahc_type_' + state.outlet, state.orderType);
        render();
        break;
      case 'change-type': chooseType(); break;
      case 'cart-type':
        state.orderType = el.getAttribute('data-type');
        ssSet('gahc_type_' + state.outlet, state.orderType);
        invalidateRequestId();
        renderCartContent();
        var hdr = document.querySelector('[data-action="change-type"]');
        if (hdr) hdr.textContent = (state.orderType === 'Dine In' ? '🍽️ Dine In' : '🛍️ Take Away') + ' ▾';
        break;
      case 'change-room': changeRoom(); break;
      case 'account': showAccountMenu(); break;
      case 'view':
        state.view = el.getAttribute('data-view');
        render();
        if (state.view === 'orders') loadOrders();
        window.scrollTo(0, 0);
        break;
      case 'cat': jumpToCategory(el.getAttribute('data-cat')); break;
      case 'inc': {
        var card = el.closest('.menu-card');
        var before = qtyInCart(Number(el.getAttribute('data-id')));
        var src = flySource(card && card.querySelector('.thumb'));
        addToCart(Number(el.getAttribute('data-id')), 1);
        if (qtyInCart(Number(el.getAttribute('data-id'))) > before) { if (before) pulseCart(); else flyToCart(src); }
        break;
      }
      case 'detail': openDetail(Number(el.getAttribute('data-id'))); break;
      case 'close-detail': closeDetail(); break;
      case 'dv-dec': if (detail) { detail.qty -= 1; updateDetail(); } break;
      case 'dv-inc': if (detail) { detail.qty += 1; updateDetail(); } break;
      case 'dv-note': toggleDetailNote(el); break;
      case 'dv-add': addFromDetail(); break;
      case 'upsell': addToCart(Number(el.getAttribute('data-id')), 1); renderCartContent(); break;
      case 'reorder': reorder(Number(el.getAttribute('data-id'))); break;
      case 'dec': addToCart(Number(el.getAttribute('data-id')), -1); break;
      case 'open-cart': openCart(); break;
      case 'close-cart': closeCart(); break;
      case 'line-inc':
      case 'line-dec': {
        var i = Number(el.getAttribute('data-index'));
        var line = state.cart[i];
        if (!line) break;
        if (a === 'line-inc') {
          var lm = menuById(line.menu_id);
          if (lm && qtyInCart(lm.id) >= maxQty(lm)) { toast(T().stockMax(maxQty(lm), lm.name), 'err'); break; }
          line.qty = Math.min(99, line.qty + 1);
        } else line.qty -= 1;
        if (line.qty <= 0) state.cart.splice(i, 1);
        invalidateRequestId(); saveCart();
        renderCartContent(); renderCartBar(); renderMenuList();
        break;
      }
      case 'send': submitOrder(); break;
      case 'refresh-orders': loadOrders(); break;
      case 'reload': location.reload(); break;
    }
  });

  /* ------------------------------ Boot ------------------------------ */
  function loadMenus(silent) {
    return api('api/menus.php?outlet=' + encodeURIComponent(state.outlet)).then(function (d) {
      state.outletInfo = d.outlet;
      state.menus = d.menus || [];
      if (d.theme) applyTheme(d.theme);
      if (d.categories && d.categories.length) {
        CATEGORIES = d.categories.map(function (c) { return c.name; });
        CAT_EN = {};
        d.categories.forEach(function (c) { if (c.name_en) CAT_EN[c.name] = c.name_en; });
      }
      state.loadError = null;
      // buang item keranjang yang sudah tidak ada di outlet ini
      var before = state.cart.length;
      state.cart = state.cart.filter(function (c) { return c && menuById(c.menu_id) && c.qty > 0; });
      if (clampCartToStock() || state.cart.length !== before) saveCart();
    }).catch(function (e) {
      if (!silent || !state.outletInfo) state.loadError = e.message; // refresh latar: abaikan gangguan sesaat
    });
  }

  /** Kurangi jumlah di keranjang bila melebihi stok terbaru. Mengembalikan true bila ada perubahan. */
  function clampCartToStock() {
    var changed = false, used = {};
    state.cart = state.cart.filter(function (c) {
      var m = menuById(c.menu_id);
      if (!m || m.stock == null) return true;
      var left = maxQty(m) - (used[m.id] || 0);
      if (c.qty > left) { c.qty = left; changed = true; }
      used[m.id] = (used[m.id] || 0) + c.qty;
      return c.qty > 0;
    });
    return changed;
  }

  function boot() {
    if (!state.outlet) { render(); return; }
    loadMenus().then(render);
    startOrdersPolling();
    // segarkan status buka/tutup & stok setiap 2 menit
    setInterval(function () {
      if (document.visibilityState !== 'visible' || state.submitting || cartModal || $('#modalRoot').children.length) return;
      var wasOpen = isOpen();
      loadMenus(true).then(function () {
        if (!state.session || state.loadError) return;
        if (wasOpen !== isOpen()) render(); // status buka/tutup berubah -> perbarui banner
        else if (state.view === 'menu') { renderMenuList(); renderCartBar(); }
      });
    }, 120000);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && state.view === 'orders') loadOrders();
    });
  }
  boot();
})();
