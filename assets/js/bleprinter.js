/* =====================================================================
 * GAHC Smart Order — Printer thermal Bluetooth BLE (ESC/POS) via Web Bluetooth.
 *
 * - Hanya jalan di Chrome / Edge Android, Windows, macOS, ChromeOS (HTTPS). iPhone/iPad TIDAK didukung
 *   (Safari tidak punya Web Bluetooth).
 * - Mendukung printer thermal 58mm (32 kolom) & 80mm (48 kolom) yang memakai perintah ESC/POS lewat BLE
 *   (umumnya merek Panda, EPPOS, Iware, RPP02N, Xprinter, MTP, Goojprt, dsb.).
 * - Pengaturan disimpan per perangkat (localStorage): auto print, lebar kertas, jumlah salinan, outlet.
 *
 * API: window.GahcPrinter = { supported, connect, disconnect, reconnect, status, onChange, cfg, setCfg,
 *                             printOrder, printTest, autoPrint }
 * ===================================================================== */
(function () {
  'use strict';

  // Service BLE yang umum dipakai printer thermal (harus didaftarkan agar boleh diakses).
  var SERVICES = [
    '000018f0-0000-1000-8000-00805f9b34fb',
    'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
    '49535343-fe7d-4ae5-8fa9-9fafd205e455',
    '0000ff00-0000-1000-8000-00805f9b34fb',
    '0000ffe0-0000-1000-8000-00805f9b34fb',
    '0000fee7-0000-1000-8000-00805f9b34fb',
    '0000ae30-0000-1000-8000-00805f9b34fb',
    '0000ae00-0000-1000-8000-00805f9b34fb',
    '0000ff12-0000-1000-8000-00805f9b34fb',
    '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
  ];
  var LS_CFG = 'gahc_printer_cfg';
  var LS_DONE = 'gahc_printer_done';
  var DEFAULT_CFG = { auto: false, width: 58, copies: 1, outlet: 'ALL', chunk: 100, id: '', name: '' };

  var cfg = load();
  var device = null, chr = null, connecting = null, lastError = '';
  var queue = Promise.resolve();
  var pending = []; // pesanan yang gagal dicetak otomatis (printer belum tersambung)
  var listeners = [];
  var wakeLock = null;

  function load() {
    try { return Object.assign({}, DEFAULT_CFG, JSON.parse(localStorage.getItem(LS_CFG) || '{}')); } catch (e) { return Object.assign({}, DEFAULT_CFG); }
  }
  function save() { try { localStorage.setItem(LS_CFG, JSON.stringify(cfg)); } catch (e) { /* */ } }
  function setCfg(patch) { Object.assign(cfg, patch); save(); emit(); keepAwake(); }
  function supported() { return !!(navigator.bluetooth && window.isSecureContext); }
  function connected() { return !!(device && device.gatt && device.gatt.connected && chr); }
  function status() {
    return { supported: supported(), connected: connected(), connecting: !!connecting, name: cfg.name || (device && device.name) || '',
      error: lastError, pending: pending.length, auto: cfg.auto };
  }
  function onChange(fn) { listeners.push(fn); }
  function emit() { var s = status(); listeners.forEach(function (fn) { try { fn(s); } catch (e) { /* */ } }); }

  /* ---------------- Koneksi ---------------- */
  function onDisconnected() { chr = null; emit(); }

  function attach(dev) {
    if (device && device !== dev) { try { device.removeEventListener('gattserverdisconnected', onDisconnected); } catch (e) { /* */ } }
    device = dev;
    device.removeEventListener('gattserverdisconnected', onDisconnected);
    device.addEventListener('gattserverdisconnected', onDisconnected);
    return device.gatt.connect().then(function (server) {
      return server.getPrimaryServices();
    }).then(function (services) {
      // urutkan: service yang dikenal lebih dulu
      services.sort(function (a, b) {
        var ia = SERVICES.indexOf(a.uuid), ib = SERVICES.indexOf(b.uuid);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
      var found = null;
      return services.reduce(function (p, svc) {
        return p.then(function () {
          if (found) return;
          return svc.getCharacteristics().then(function (list) {
            for (var i = 0; i < list.length && !found; i++) {
              var pr = list[i].properties;
              if (pr.writeWithoutResponse || pr.write) found = list[i];
            }
          }).catch(function () { /* service tanpa akses: lewati */ });
        });
      }, Promise.resolve()).then(function () {
        if (!found) throw new Error('Printer tersambung, tetapi jalur cetak tidak ditemukan. Pastikan ini printer thermal BLE (ESC/POS).');
        chr = found;
        cfg.id = device.id; cfg.name = device.name || 'Printer'; save();
        lastError = '';
        emit();
        flushPending();
        keepAwake();
        return status();
      });
    });
  }

  /** Pilih & sambungkan printer (WAJIB dipanggil dari klik tombol). */
  function connect() {
    if (!supported()) return Promise.reject(new Error('Browser ini tidak mendukung Bluetooth. Gunakan Chrome di Android atau laptop.'));
    connecting = navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: SERVICES })
      .then(attach)
      .catch(function (e) { lastError = niceError(e); throw new Error(lastError); })
      .then(function (s) { connecting = null; emit(); return s; }, function (e) { connecting = null; emit(); throw e; });
    emit();
    return connecting;
  }

  /** Sambung ulang tanpa memilih lagi (printer yang sama). Bisa gagal setelah halaman dimuat ulang di sebagian browser. */
  function reconnect() {
    if (connected()) return Promise.resolve(status());
    if (connecting) return connecting;
    if (!supported() || !cfg.id) return Promise.reject(new Error('Printer belum dipilih.'));
    var getDev = device ? Promise.resolve(device)
      : (navigator.bluetooth.getDevices ? navigator.bluetooth.getDevices().then(function (list) {
          return list.filter(function (d) { return d.id === cfg.id; })[0] || null;
        }) : Promise.resolve(null));
    connecting = getDev.then(function (dev) {
      if (!dev) throw new Error('Printer perlu disambungkan ulang (ketuk 🖨 lalu Sambungkan).');
      return attach(dev);
    }).catch(function (e) { lastError = niceError(e); throw new Error(lastError); })
      .then(function (s) { connecting = null; emit(); return s; }, function (e) { connecting = null; emit(); throw e; });
    emit();
    return connecting;
  }

  function disconnect() {
    pending = [];
    if (device && device.gatt && device.gatt.connected) device.gatt.disconnect();
    device = null; chr = null; cfg.id = ''; cfg.name = ''; save(); releaseWake(); emit();
  }

  function niceError(e) {
    var m = (e && e.message) || String(e);
    if (e && e.name === 'NotFoundError') return 'Tidak ada printer yang dipilih.';
    if (e && e.name === 'SecurityError') return 'Akses Bluetooth ditolak browser.';
    if (/User cancelled|chooser/i.test(m)) return 'Pemilihan printer dibatalkan.';
    if (/Bluetooth adapter not available|Bluetooth is not available/i.test(m)) return 'Bluetooth HP/laptop belum dinyalakan.';
    return m;
  }

  /* ---------------- Kirim data ---------------- */
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function writeAll(bytes) {
    var size = Math.max(20, Math.min(512, cfg.chunk || 100));
    var noResp = chr.properties.writeWithoutResponse && chr.writeValueWithoutResponse;
    var p = Promise.resolve();
    for (var i = 0; i < bytes.length; i += size) {
      (function (part) {
        p = p.then(function () {
          if (noResp) return chr.writeValueWithoutResponse(part).then(function () { return sleep(25); });
          return chr.writeValueWithResponse ? chr.writeValueWithResponse(part) : chr.writeValue(part);
        });
      })(bytes.slice(i, i + size));
    }
    return p;
  }
  function send(bytes) {
    var job = queue.then(function () {
      return (connected() ? Promise.resolve() : reconnect()).then(function () { return writeAll(bytes); });
    });
    queue = job.catch(function () { /* antrean tetap jalan */ });
    return job;
  }

  /* ---------------- ESC/POS ---------------- */
  var ESC = 0x1b, GS = 0x1d;
  function Builder() { this.b = [ESC, 0x40]; } // init
  Builder.prototype = {
    raw: function (arr) { Array.prototype.push.apply(this.b, arr); return this; },
    align: function (a) { return this.raw([ESC, 0x61, a === 'center' ? 1 : a === 'right' ? 2 : 0]); },
    bold: function (on) { return this.raw([ESC, 0x45, on ? 1 : 0]); },
    size: function (w, h) { return this.raw([GS, 0x21, ((w - 1) << 4) | (h - 1)]); },
    text: function (s) { var t = ascii(s); for (var i = 0; i < t.length; i++) this.b.push(t.charCodeAt(i)); return this; },
    line: function (s) { return this.text((s || '') + '\n'); },
    feed: function (n) { return this.raw([ESC, 0x64, n || 1]); },
    cut: function () { return this.raw([GS, 0x56, 0x42, 0x00]); },
    bytes: function () { return new Uint8Array(this.b); },
  };
  /** Printer thermal umumnya hanya ASCII: buang aksen & emoji, ganti tanda baca khusus. */
  function ascii(s) {
    s = String(s == null ? '' : s);
    try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { /* */ }
    return s.replace(/[×]/g, 'x').replace(/[–—]/g, '-').replace(/[‘’`]/g, "'").replace(/[“”]/g, '"').replace(/[•·]/g, '-')
      .replace(/…/g, '...').replace(/\r/g, '').replace(/[^\x20-\x7E\n]/g, '');
  }
  function cols() { return Number(cfg.width) === 80 ? 48 : 32; }
  function wrap(text, width, indent) {
    indent = indent || '';
    var out = [], words = ascii(text).split(/\s+/).filter(Boolean), cur = '';
    words.forEach(function (w) {
      while (w.length > width - indent.length) { // kata sangat panjang
        if (cur) { out.push(cur); cur = ''; }
        out.push(indent + w.slice(0, width - indent.length)); w = w.slice(width - indent.length);
      }
      var next = cur ? cur + ' ' + w : indent + w;
      if (next.length > width) { out.push(cur); cur = indent + w; } else cur = next;
    });
    if (cur) out.push(cur);
    return out.length ? out : [''];
  }
  function lr(left, right, width) {
    left = ascii(left); right = ascii(right);
    var space = width - left.length - right.length;
    if (space >= 1) return left + new Array(space + 1).join(' ') + right;
    return wrap(left, width).join('\n') + '\n' + new Array(Math.max(1, width - right.length) + 1).join(' ') + right;
  }
  function rp(n) { return 'Rp ' + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function dt(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(s || '');
    return m ? m[3] + '/' + m[2] + '/' + m[1] + ' ' + m[4] + ':' + m[5] : String(s || '');
  }

  function nowStr() {
    var d = new Date(), p = function (n) { return ('0' + n).slice(-2); };
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function ticket(o, title) {
    var W = cols(), hr = new Array(W + 1).join('-');
    var b = new Builder();
    b.align('center').bold(true).size(2, 2).line(title || 'PESANAN BARU').size(1, 1).bold(false);
    b.line(o.outlet_name);
    b.bold(true).size(2, 2).line(o.order_code).size(1, 1).bold(false);
    b.align('left').line(hr);
    b.line(lr('Waktu', dt(o.created_at), W));
    var type = o.order_type === 'Room Service' ? 'Room Service - Kamar ' + (o.room_number || '-') : o.order_type;
    if (o.order_type === 'Room Service') b.bold(true);
    wrap('Tipe : ' + type, W).forEach(function (l) { b.line(l); });
    b.bold(false);
    wrap('Tamu : ' + o.guest_name + (o.guest_phone ? ' (' + o.guest_phone + ')' : ''), W).forEach(function (l) { b.line(l); });
    b.line(hr);
    (o.items || []).forEach(function (it) {
      var left = it.qty + 'x ' + it.menu_name;
      var price = rp(it.line_total).replace('Rp ', '');
      var lines = wrap(left, W - price.length - 1);
      b.bold(true).line(lr(lines[0], price, W)).bold(false);
      lines.slice(1).forEach(function (l) { b.line('   ' + l.trim()); });
      if (it.item_note) wrap('* ' + it.item_note, W, '   ').forEach(function (l) { b.line(l); });
    });
    b.line(hr);
    if (o.global_note) { wrap('Catatan: ' + o.global_note, W).forEach(function (l) { b.line(l); }); b.line(hr); }
    if (o.accept_note) { wrap('Catatan staff: ' + o.accept_note, W).forEach(function (l) { b.line(l); }); b.line(hr); }
    b.line(lr('Subtotal', rp(o.subtotal), W));
    b.line(lr('Tax & Service', rp(o.tax_service_amount), W));
    b.bold(true).line(lr('TOTAL', rp(o.grand_total), W)).bold(false);
    if (o.vhp_bill_no) b.line(lr('Bill VHP', o.vhp_bill_no, W));
    b.align('center').line('').line('Dicetak ' + nowStr());
    b.feed(3).cut();
    return b.bytes();
  }

  function printOrder(o, title) {
    var n = Math.max(1, Math.min(3, Number(cfg.copies) || 1)), p = Promise.resolve();
    for (var i = 0; i < n; i++) p = p.then(function () { return send(ticket(o, title)); });
    return p;
  }

  function printTest() {
    var W = cols(), b = new Builder();
    b.align('center').bold(true).size(2, 2).line('TES PRINTER').size(1, 1).bold(false)
      .line('GAHC Smart Order').line(new Array(W + 1).join('-')).align('left')
      .line(lr('Kertas', cfg.width + 'mm (' + W + ' kolom)', W))
      .line(lr('Printer', cfg.name || '-', W))
      .line(new Array(W + 1).join('=')).align('center').line('Jika tulisan ini rapi,').line('printer siap dipakai.').feed(3).cut();
    return send(b.bytes());
  }

  /* ---------------- Auto print pesanan baru ---------------- */
  function doneList() { try { return JSON.parse(localStorage.getItem(LS_DONE) || '[]'); } catch (e) { return []; } }
  function markDone(id) {
    var l = doneList(); if (l.indexOf(id) === -1) l.push(id);
    try { localStorage.setItem(LS_DONE, JSON.stringify(l.slice(-300))); } catch (e) { /* */ }
  }
  function wanted(o) { return cfg.outlet === 'ALL' || o.outlet_name === cfg.outlet; }

  /** Dipanggil saat polling menerima pesanan baru. Mengembalikan jumlah yang dicetak / diantrekan. */
  function autoPrint(orders, onError) {
    if (!cfg.auto || !supported() || !cfg.id) return 0;
    var done = doneList(), list = (orders || []).filter(function (o) { return o && wanted(o) && done.indexOf(o.id) === -1; });
    list.forEach(function (o) {
      markDone(o.id); // tandai di awal: jangan sampai tercetak dobel bila polling berikutnya datang lebih cepat
      printOrder(o, 'PESANAN BARU').catch(function (e) {
        if (!pending.some(function (x) { return x.id === o.id; })) pending.push(o);
        lastError = niceError(e); emit();
        if (onError) onError(o, lastError);
      });
    });
    return list.length;
  }
  function flushPending() {
    var list = pending; pending = [];
    list.forEach(function (o) { printOrder(o, 'PESANAN BARU').catch(function () { pending.push(o); emit(); }); });
    if (list.length) emit();
  }

  /* Layar tetap menyala selama auto print aktif (timer di tab latar belakang bisa diperlambat browser). */
  function keepAwake() {
    if (!cfg.auto || !connected() || !('wakeLock' in navigator) || document.visibilityState !== 'visible') { if (!cfg.auto) releaseWake(); return; }
    if (wakeLock) return;
    navigator.wakeLock.request('screen').then(function (l) {
      wakeLock = l; l.addEventListener('release', function () { wakeLock = null; });
    }).catch(function () { /* tidak didukung / ditolak */ });
  }
  function releaseWake() { if (wakeLock) { try { wakeLock.release(); } catch (e) { /* */ } wakeLock = null; } }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') keepAwake(); });

  window.GahcPrinter = {
    supported: supported, connect: connect, reconnect: reconnect, disconnect: disconnect, status: status, onChange: onChange,
    cfg: function () { return Object.assign({}, cfg); }, setCfg: setCfg, printOrder: printOrder, printTest: printTest,
    autoPrint: autoPrint, resetDone: function () { try { localStorage.removeItem(LS_DONE); } catch (e) { /* */ } }, retryPending: function () { return reconnect().then(flushPending); },
  };
})();
