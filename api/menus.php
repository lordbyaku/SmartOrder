<?php
/**
 * /api/menus.php
 *  GET ?outlet=Nama                 (publik)  menu aktif untuk 1 outlet + status jam operasional
 *  GET                              (staff)   seluruh Master Menu + outlets + outlet_prices
 *  POST                             (admin/manager) simpan / perbarui Master Menu (+ sinkron menu_outlets)
 *  POST ?action=copy_outlet         (admin/manager) salin menu ke outlet lain (INSERT IGNORE)
 *  POST ?action=category_save      (admin/manager) tambah / ubah kategori {id?, name, name_en, icon}
 *  POST ?action=category_delete    (admin/manager) hapus kategori yang tidak dipakai menu {id}
 *  POST ?action=category_order     (admin/manager) urutan kategori {ids: [..]}
 *  PATCH {id, is_available}         (staff)   quick toggle Tersedia / Habis
 *  PATCH {id, stock_qty}            (staff)   atur stok (null = tidak dibatasi)
 *  DELETE {id}                      (admin/manager) hapus menu
 *
 * Stok (opsional per menu, satu angka untuk semua outlet): berkurang saat tamu memesan, kembali bila pesanan dibatalkan.
 * Stok 0 = otomatis tampil Habis di menu tamu.
 */
declare(strict_types=1);
require __DIR__ . '/../config/database.php';

$method = request_method();
$pdo = db();

const CATEGORY_JOIN_SQL = ' LEFT JOIN menu_categories mc ON mc.name = m.category ';
const CATEGORY_ORDER_SQL = 'COALESCE(mc.sort_order, 9999), m.category';
const STOCK_MAX = 99999;

/** Daftar kategori berurutan + jumlah menu yang memakainya. */
function fetch_categories(PDO $pdo): array
{
    $rows = $pdo->query('SELECT c.id, c.name, c.name_en, c.icon, c.sort_order,
            (SELECT COUNT(*) FROM menus m WHERE m.category = c.name) AS menu_count
        FROM menu_categories c ORDER BY c.sort_order, c.name')->fetchAll();
    return array_map(static fn($c) => [
        'id' => (int) $c['id'], 'name' => $c['name'], 'name_en' => $c['name_en'], 'icon' => $c['icon'],
        'sort_order' => (int) $c['sort_order'], 'menu_count' => (int) $c['menu_count'],
    ], $rows);
}

function stock_value($v): ?int
{
    return $v === null ? null : (int) $v;
}

/** Validasi input stok: null/'' = tidak dibatasi, selain itu bilangan bulat 0..STOCK_MAX. */
function parse_stock($v): ?int
{
    if ($v === null || $v === '') {
        return null;
    }
    if (!is_numeric($v) || (float) $v != (int) $v || (int) $v < 0 || (int) $v > STOCK_MAX) {
        json_error('Stok harus bilangan bulat 0–' . STOCK_MAX . ' (kosongkan bila tidak dibatasi).', 422);
    }
    return (int) $v;
}

/** "Udang, Telur" → ['Udang', 'Telur'] (kosong → []). */
function split_tags($v): array
{
    return array_values(array_filter(array_map('trim', explode(',', (string) $v)), static fn($x) => $x !== ''));
}

/** Rapikan input daftar dipisah koma / baris baru: buang kosong & dobel, maks 8 isian @40 huruf. Kosong → NULL. */
function parse_tags($v, string $label): ?string
{
    $out = [];
    foreach (preg_split('/[,\r\n]+/u', is_string($v) ? $v : '') ?: [] as $t) {
        $t = str_input($t, 200);
        if ($t === '') {
            continue;
        }
        if (mb_strlen($t, 'UTF-8') > 40) {
            json_error($label . ': tiap isian maksimal 40 huruf (pisahkan dengan koma).', 422);
        }
        $out[mb_strtolower($t, 'UTF-8')] ??= $t;
    }
    if (count($out) > 8) {
        json_error($label . ': maksimal 8 isian.', 422);
    }
    return $out ? implode(', ', $out) : null;
}

function load_outlet_setting(PDO $pdo, string $outlet): array
{
    $st = $pdo->prepare('SELECT * FROM outlet_settings WHERE outlet_name = ?');
    $st->execute([$outlet]);
    $row = $st->fetch();
    if (!$row) { // fallback aman bila baris belum ada
        $row = ['outlet_name' => $outlet, 'open_time' => '00:00:00', 'close_time' => '23:59:59', 'is_24_hours' => 1, 'is_force_closed' => 0];
    }
    return format_outlet_row($row);
}

function fetch_master_menus(PDO $pdo, ?int $onlyId = null): array
{
    $sql = 'SELECT m.* FROM menus m' . CATEGORY_JOIN_SQL . ($onlyId ? ' WHERE m.id = ?' : '') . ' ORDER BY ' . CATEGORY_ORDER_SQL . ', m.name';
    $st = $pdo->prepare($sql);
    $st->execute($onlyId ? [$onlyId] : []);
    $menus = $st->fetchAll();
    if (!$menus) {
        return [];
    }
    $ids = array_column($menus, 'id');
    $in = implode(',', array_fill(0, count($ids), '?'));
    $mo = $pdo->prepare("SELECT menu_id, outlet_name, custom_price FROM menu_outlets WHERE menu_id IN ($in)");
    $mo->execute($ids);
    $map = [];
    foreach ($mo->fetchAll() as $r) {
        $map[(int) $r['menu_id']][$r['outlet_name']] = $r['custom_price'] === null ? null : money($r['custom_price']);
    }
    $out = [];
    foreach ($menus as $m) {
        $id = (int) $m['id'];
        $prices = $map[$id] ?? [];
        // urutkan sesuai urutan resmi OUTLETS
        $outlets = array_values(array_filter(OUTLETS, static fn($o) => array_key_exists($o, $prices)));
        $outletPrices = [];
        foreach ($outlets as $o) {
            $outletPrices[$o] = $prices[$o];
        }
        $out[] = [
            'id' => $id,
            'vhp_code' => $m['vhp_code'],
            'name' => $m['name'],
            'category' => $m['category'],
            'base_price' => money($m['base_price']),
            'tax_service_rate' => money($m['tax_service_rate']),
            'description' => $m['description'],
            'image_url' => $m['image_url'],
            'is_available' => (int) $m['is_available'] === 1,
            'stock_qty' => stock_value($m['stock_qty']),
            'is_favorite' => (int) $m['is_favorite'] === 1,
            'allergens' => $m['allergens'],
            'quick_notes' => $m['quick_notes'],
            'outlets' => $outlets,
            'outlet_prices' => (object) $outletPrices,
            'updated_at' => $m['updated_at'],
        ];
    }
    return $out;
}

/** Validasi & normalisasi array outlets dari CMS: [{outlet_name, custom_price|null}] */
function parse_outlet_list($list): array
{
    if (!is_array($list)) {
        return [];
    }
    $result = [];
    foreach ($list as $item) {
        if (is_string($item)) {
            $item = ['outlet_name' => $item, 'custom_price' => null];
        }
        if (!is_array($item)) {
            continue;
        }
        $name = (string) ($item['outlet_name'] ?? '');
        if (!is_valid_outlet($name)) {
            json_error('Outlet tidak dikenal: ' . $name, 422);
        }
        $cp = $item['custom_price'] ?? null;
        if ($cp === '' || $cp === null) {
            $cp = null;
        } else {
            if (!is_numeric($cp) || (float) $cp < 0 || (float) $cp > 999999999) {
                json_error('Harga khusus untuk ' . $name . ' tidak valid.', 422);
            }
            $cp = money($cp);
        }
        $result[$name] = $cp;
    }
    return $result;
}

/* ============================== GET ============================== */
if ($method === 'GET') {
    $outlet = isset($_GET['outlet']) ? (string) $_GET['outlet'] : '';

    if ($outlet !== '') {
        if (!is_valid_outlet($outlet)) {
            json_error('Outlet tidak dikenal.', 404);
        }
        $st = $pdo->prepare('SELECT m.id, m.name, m.category, m.description, m.image_url, m.is_available, m.stock_qty,
                                    m.is_favorite, m.allergens, m.quick_notes, m.tax_service_rate, COALESCE(mo.custom_price, m.base_price) AS effective_price
                             FROM menus m
                             INNER JOIN menu_outlets mo ON mo.menu_id = m.id AND mo.outlet_name = ?' . CATEGORY_JOIN_SQL . '
                             ORDER BY ' . CATEGORY_ORDER_SQL . ', m.name');
        $st->execute([$outlet]);
        $menus = array_map(static function ($m) {
            $stock = stock_value($m['stock_qty']);
            return [
                'id' => (int) $m['id'],
                'name' => $m['name'],
                'category' => $m['category'],
                'description' => $m['description'],
                'image_url' => $m['image_url'],
                // stok 0 = habis otomatis
                'is_available' => (int) $m['is_available'] === 1 && ($stock === null || $stock > 0),
                'stock' => $stock,
                'is_favorite' => (int) $m['is_favorite'] === 1,
                'allergens' => split_tags($m['allergens']),
                'quick_notes' => split_tags($m['quick_notes']),
                'price' => money($m['effective_price']),
                'tax_service_rate' => money($m['tax_service_rate']),
            ];
        }, $st->fetchAll());
        $used = array_flip(array_column($menus, 'category'));
        $cats = array_values(array_map(static fn($c) => ['name' => $c['name'], 'name_en' => $c['name_en'], 'icon' => $c['icon']],
            array_filter(fetch_categories($pdo), static fn($c) => isset($used[$c['name']]))));
        json_ok(['outlet' => load_outlet_setting($pdo, $outlet), 'menus' => $menus, 'categories' => $cats, 'theme' => app_theme($pdo), 'server_time' => date('H:i')]);
    }

    require_staff();
    json_ok(['menus' => fetch_master_menus($pdo), 'outlets' => OUTLETS, 'categories' => fetch_categories($pdo)]);
}

/* ============================== POST ============================= */
if ($method === 'POST' || $method === 'PUT') {
    require_staff('menu');
    $in = read_json();
    $action = (string) ($_GET['action'] ?? ($in['action'] ?? 'save'));

    /* ---------- Kategori menu ---------- */
    if ($action === 'category_save') {
        $cid = (int) ($in['id'] ?? 0);
        $cname = preg_replace('/\s+/u', ' ', str_input($in['name'] ?? '', 60));
        $cen = preg_replace('/\s+/u', ' ', str_input($in['name_en'] ?? '', 60));
        $icon = str_input($in['icon'] ?? '', 16);
        if (mb_strlen($cname, 'UTF-8') < 2) {
            json_error('Nama kategori minimal 2 karakter.', 422);
        }
        if (mb_strlen($icon, 'UTF-8') > 4) {
            json_error('Ikon cukup 1 emoji.', 422);
        }
        $dup = $pdo->prepare('SELECT id FROM menu_categories WHERE name = ? AND id <> ?');
        $dup->execute([$cname, $cid]);
        if ($dup->fetchColumn()) {
            json_error('Kategori "' . $cname . '" sudah ada.', 409);
        }
        $pdo->beginTransaction();
        if ($cid > 0) {
            $old = $pdo->prepare('SELECT name FROM menu_categories WHERE id = ? FOR UPDATE');
            $old->execute([$cid]);
            $oldName = $old->fetchColumn();
            if ($oldName === false) {
                $pdo->rollBack();
                json_error('Kategori tidak ditemukan.', 404);
            }
            $pdo->prepare('UPDATE menu_categories SET name = ?, name_en = ?, icon = ? WHERE id = ?')
                ->execute([$cname, $cen !== '' ? $cen : null, $icon !== '' ? $icon : null, $cid]);
            if ($oldName !== $cname) { // ganti nama → semua menu di kategori ini ikut pindah
                $pdo->prepare('UPDATE menus SET category = ? WHERE category = ?')->execute([$cname, $oldName]);
            }
            $msg = 'Kategori diperbarui.';
        } else {
            $max = (int) $pdo->query('SELECT COALESCE(MAX(sort_order), 0) FROM menu_categories')->fetchColumn();
            $pdo->prepare('INSERT INTO menu_categories (name, name_en, icon, sort_order) VALUES (?, ?, ?, ?)')
                ->execute([$cname, $cen !== '' ? $cen : null, $icon !== '' ? $icon : null, $max + 10]);
            $msg = 'Kategori ditambahkan.';
        }
        $pdo->commit();
        json_ok(['categories' => fetch_categories($pdo)], $msg);
    }
    if ($action === 'category_delete') {
        $cid = (int) ($in['id'] ?? 0);
        $c = $pdo->prepare('SELECT name FROM menu_categories WHERE id = ?');
        $c->execute([$cid]);
        $cname = $c->fetchColumn();
        if ($cname === false) {
            json_error('Kategori tidak ditemukan.', 404);
        }
        $used = $pdo->prepare('SELECT COUNT(*) FROM menus WHERE category = ?');
        $used->execute([$cname]);
        if (($n = (int) $used->fetchColumn()) > 0) {
            json_error('Kategori "' . $cname . '" masih dipakai ' . $n . ' menu. Pindahkan menunya ke kategori lain dulu.', 409);
        }
        if ((int) $pdo->query('SELECT COUNT(*) FROM menu_categories')->fetchColumn() <= 1) {
            json_error('Minimal harus ada 1 kategori.', 409);
        }
        $pdo->prepare('DELETE FROM menu_categories WHERE id = ?')->execute([$cid]);
        json_ok(['categories' => fetch_categories($pdo)], 'Kategori dihapus.');
    }
    if ($action === 'category_order') {
        $ids = array_values(array_filter(array_map('intval', is_array($in['ids'] ?? null) ? $in['ids'] : []), static fn($x) => $x > 0));
        if (!$ids) {
            json_error('Urutan kategori tidak valid.', 422);
        }
        $up = $pdo->prepare('UPDATE menu_categories SET sort_order = ? WHERE id = ?');
        $pdo->beginTransaction();
        foreach ($ids as $i => $cid) {
            $up->execute([($i + 1) * 10, $cid]);
        }
        $pdo->commit();
        json_ok(['categories' => fetch_categories($pdo)], 'Urutan kategori disimpan.');
    }

    if ($action === 'copy_outlet') {
        $menuId = (int) ($in['menu_id'] ?? 0);
        $targets = parse_outlet_list($in['target_outlets'] ?? []);
        if ($menuId <= 0 || !$targets) {
            json_error('Pilih menu dan minimal 1 outlet tujuan.', 422);
        }
        $exists = $pdo->prepare('SELECT id FROM menus WHERE id = ?');
        $exists->execute([$menuId]);
        if (!$exists->fetchColumn()) {
            json_error('Menu tidak ditemukan.', 404);
        }
        $ins = $pdo->prepare('INSERT IGNORE INTO menu_outlets (menu_id, outlet_name, custom_price) VALUES (?, ?, ?)');
        $added = 0;
        $pdo->beginTransaction();
        foreach ($targets as $o => $cp) {
            $ins->execute([$menuId, $o, $cp]);
            $added += $ins->rowCount();
        }
        $pdo->commit();
        $menu = fetch_master_menus($pdo, $menuId)[0] ?? null;
        json_ok(['menu' => $menu, 'added' => $added], "Menu berhasil disalin ke {$added} outlet.");
    }

    // ---- simpan / update master menu ----
    $id = (int) ($in['id'] ?? 0);
    $name = str_input($in['name'] ?? '', 150);
    $vhp = str_input($in['vhp_code'] ?? '', 30);
    $category = str_input($in['category'] ?? '', 60);
    $stock = parse_stock(!empty($in['track_stock']) ? ($in['stock_qty'] ?? 0) : null);
    $basePrice = $in['base_price'] ?? null;
    $rate = $in['tax_service_rate'] ?? 21;
    $desc = str_input($in['description'] ?? '', 2000);
    $image = sanitize_image_url($in['image_url'] ?? '');
    $available = !empty($in['is_available']) ? 1 : 0;
    $outlets = parse_outlet_list($in['outlets'] ?? []);
    // Kolom opsional: hanya diubah bila dikirim (dashboard versi lama yang masih terbuka tidak menghapus isinya).
    $extra = [];
    if (array_key_exists('is_favorite', $in)) {
        $extra['is_favorite'] = !empty($in['is_favorite']) ? 1 : 0;
    }
    if (array_key_exists('allergens', $in)) {
        $extra['allergens'] = parse_tags($in['allergens'], 'Info bahan');
    }
    if (array_key_exists('quick_notes', $in)) {
        $extra['quick_notes'] = parse_tags($in['quick_notes'], 'Catatan cepat');
    }

    if (mb_strlen($name, 'UTF-8') < 2) {
        json_error('Nama menu wajib diisi.', 422);
    }
    $catOk = $pdo->prepare('SELECT 1 FROM menu_categories WHERE name = ?');
    $catOk->execute([$category]);
    if (!$catOk->fetchColumn()) {
        json_error('Kategori tidak valid. Muat ulang halaman lalu pilih kategori.', 422);
    }
    if (!is_numeric($basePrice) || (float) $basePrice < 0 || (float) $basePrice > 999999999) {
        json_error('Harga dasar tidak valid.', 422);
    }
    if (!is_numeric($rate) || (float) $rate < 0 || (float) $rate > 100) {
        json_error('Tarif Tax & Service harus 0–100%.', 422);
    }
    if (!$outlets) {
        json_error('Pilih minimal 1 outlet untuk menu ini.', 422);
    }
    if (isset($in['image_url']) && $in['image_url'] !== '' && $in['image_url'] !== null && $image === null) {
        json_error('URL foto tidak valid.', 422);
    }

    $pdo->beginTransaction();
    if ($id > 0) {
        $chk = $pdo->prepare('SELECT id FROM menus WHERE id = ? FOR UPDATE');
        $chk->execute([$id]);
        if (!$chk->fetchColumn()) {
            $pdo->rollBack();
            json_error('Menu tidak ditemukan.', 404);
        }
        $pdo->prepare('UPDATE menus SET vhp_code = ?, name = ?, category = ?, base_price = ?, tax_service_rate = ?,
                              description = ?, image_url = ?, is_available = ?, stock_qty = ? WHERE id = ?')
            ->execute([$vhp ?: null, $name, $category, money($basePrice), money($rate), $desc ?: null, $image, $available, $stock, $id]);
    } else {
        $pdo->prepare('INSERT INTO menus (vhp_code, name, category, base_price, tax_service_rate, description, image_url, is_available, stock_qty)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
            ->execute([$vhp ?: null, $name, $category, money($basePrice), money($rate), $desc ?: null, $image, $available, $stock]);
        $id = (int) $pdo->lastInsertId();
    }
    if ($extra) {
        $pdo->prepare('UPDATE menus SET ' . implode(', ', array_map(static fn($c) => $c . ' = ?', array_keys($extra))) . ' WHERE id = ?')
            ->execute([...array_values($extra), $id]);
    }

    // Sinkronkan menu_outlets: hapus yang tidak dicentang, upsert yang dicentang.
    $names = array_keys($outlets);
    $in2 = implode(',', array_fill(0, count($names), '?'));
    $pdo->prepare("DELETE FROM menu_outlets WHERE menu_id = ? AND outlet_name NOT IN ($in2)")
        ->execute(array_merge([$id], $names));
    $up = $pdo->prepare('INSERT INTO menu_outlets (menu_id, outlet_name, custom_price) VALUES (?, ?, ?)
                         ON DUPLICATE KEY UPDATE custom_price = VALUES(custom_price)');
    foreach ($outlets as $o => $cp) {
        $up->execute([$id, $o, $cp]);
    }
    $pdo->commit();

    json_ok(['menu' => fetch_master_menus($pdo, $id)[0] ?? null], 'Menu berhasil disimpan.');
}

/* ============================== PATCH ============================ */
if ($method === 'PATCH') {
    require_staff();
    $in = read_json();
    $id = (int) ($in['id'] ?? 0);
    if ($id > 0 && array_key_exists('stock_qty', $in)) {
        $stock = parse_stock($in['stock_qty']);
        $st = $pdo->prepare('UPDATE menus SET stock_qty = ? WHERE id = ?');
        $st->execute([$stock, $id]);
        if ($st->rowCount() === 0) {
            json_error('Menu tidak ditemukan.', 404);
        }
        json_ok(['id' => $id, 'stock_qty' => $stock], $stock === null ? 'Stok tidak dibatasi.' : 'Stok diatur menjadi ' . $stock . '.');
    }
    if ($id <= 0 || !array_key_exists('is_available', $in)) {
        json_error('Data tidak lengkap.', 422);
    }
    $val = !empty($in['is_available']) ? 1 : 0;
    $st = $pdo->prepare('UPDATE menus SET is_available = ? WHERE id = ?');
    $st->execute([$val, $id]);
    if ($st->rowCount() === 0) {
        json_error('Menu tidak ditemukan.', 404);
    }
    json_ok(['id' => $id, 'is_available' => $val === 1], $val ? 'Menu ditandai Tersedia.' : 'Menu ditandai Habis / Sold Out.');
}

/* ============================== DELETE =========================== */
if ($method === 'DELETE') {
    require_staff('menu');
    $in = read_json();
    $id = (int) ($in['id'] ?? ($_GET['id'] ?? 0));
    if ($id <= 0) {
        json_error('ID menu tidak valid.', 422);
    }
    $st = $pdo->prepare('DELETE FROM menus WHERE id = ?'); // menu_outlets CASCADE, order_items SET NULL
    $st->execute([$id]);
    if ($st->rowCount() === 0) {
        json_error('Menu tidak ditemukan.', 404);
    }
    json_ok(['id' => $id], 'Menu berhasil dihapus.');
}

json_error('Method tidak didukung.', 405);
