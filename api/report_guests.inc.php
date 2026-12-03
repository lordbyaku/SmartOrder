<?php
/**
 * Laporan Tamu — di-include oleh /api/reports.php (action=guests | guests_export).
 * Memakai $pdo, $staff, $from, $to, $days, $outlet, $type, $where, $params, $valid, q(), n() dari reports.php.
 *
 * Per tamu (nomor HP) pada periode & filter terpilih:
 *   nama, alias, pesanan valid, batal, omzet, rata-rata, hari kunjungan, pertama/terakhir pesan di periode,
 *   outlet favorit, tipe pesanan, kamar terakhir, menu favorit, total pesanan sepanjang waktu,
 *   status Baru (pesanan pertama sepanjang waktu jatuh di periode ini) / Kembali.
 * Omzet hanya dari pesanan yang tidak dibatalkan.
 */
declare(strict_types=1);

if (!isset($pdo, $where, $params)) {
    http_response_code(404);
    exit;
}

const GUEST_REPORT_LIMIT = 5000;

$periodStart = $from . ' 00:00:00';

/* ---------- Agregat per tamu (semua tamu yang memesan di periode, termasuk yang hanya batal) ---------- */
$rows = q($pdo, "SELECT g.*, c.name AS c_name, c.aliases, c.last_room AS c_room, f.first_ever, f.ever_valid
    FROM (
        SELECT o.guest_phone,
            SUM($valid) AS valid_cnt,
            SUM(o.status = 'CANCELLED') AS cancelled,
            COALESCE(SUM(CASE WHEN $valid THEN o.grand_total END), 0) AS omzet,
            COALESCE(MAX(CASE WHEN $valid THEN o.grand_total END), 0) AS max_order,
            COUNT(DISTINCT CASE WHEN $valid THEN DATE(o.created_at) END) AS visit_days,
            MIN(o.created_at) AS first_at, MAX(o.created_at) AS last_at,
            SUM($valid AND o.order_type = 'Dine In') AS t_dine,
            SUM($valid AND o.order_type = 'Take Away') AS t_take,
            SUM($valid AND o.order_type = 'Room Service') AS t_room
        FROM orders o WHERE $where GROUP BY o.guest_phone
    ) g
    LEFT JOIN customers c ON c.phone = g.guest_phone
    LEFT JOIN (
        SELECT guest_phone, MIN(created_at) AS first_ever, SUM(status <> 'CANCELLED') AS ever_valid
        FROM orders GROUP BY guest_phone
    ) f ON f.guest_phone = g.guest_phone
    ORDER BY g.omzet DESC, g.valid_cnt DESC
    LIMIT " . (GUEST_REPORT_LIMIT + 1), $params);

$truncated = count($rows) > GUEST_REPORT_LIMIT;
if ($truncated) {
    array_pop($rows);
}

/* ---------- Nama terakhir yang dipakai di periode, kamar terakhir, outlet & menu favorit ---------- */
$lastName = [];
$lastRoom = [];
foreach (q($pdo, "SELECT o.guest_phone, o.guest_name, o.room_number FROM orders o
    WHERE $where ORDER BY o.created_at ASC, o.id ASC", $params) as $r) {
    $lastName[$r['guest_phone']] = $r['guest_name'];
    if ($r['room_number'] !== null && trim((string) $r['room_number']) !== '') {
        $lastRoom[$r['guest_phone']] = $r['room_number'];
    }
}
$favOutlet = [];
foreach (q($pdo, "SELECT o.guest_phone, o.outlet_name, COUNT(*) AS cnt, SUM(o.grand_total) AS omzet
    FROM orders o WHERE $where AND $valid GROUP BY o.guest_phone, o.outlet_name", $params) as $r) {
    $p = $r['guest_phone'];
    $cur = $favOutlet[$p] ?? null;
    if (!$cur || $r['cnt'] > $cur['cnt'] || ($r['cnt'] == $cur['cnt'] && $r['omzet'] > $cur['omzet'])) {
        $favOutlet[$p] = ['name' => $r['outlet_name'], 'cnt' => (int) $r['cnt'], 'omzet' => (float) $r['omzet']];
    }
}
$favMenu = [];
$itemsQty = [];
foreach (q($pdo, "SELECT o.guest_phone, oi.menu_name, SUM(oi.qty) AS qty
    FROM order_items oi INNER JOIN orders o ON o.id = oi.order_id
    WHERE $where AND $valid GROUP BY o.guest_phone, oi.menu_name", $params) as $r) {
    $p = $r['guest_phone'];
    $itemsQty[$p] = ($itemsQty[$p] ?? 0) + (int) $r['qty'];
    $cur = $favMenu[$p] ?? null;
    if (!$cur || $r['qty'] > $cur['qty']) {
        $favMenu[$p] = ['name' => $r['menu_name'], 'qty' => (int) $r['qty']];
    }
}

/* ---------- Susun daftar tamu ---------- */
$guests = [];
$sum = ['guests' => 0, 'new' => 0, 'returning' => 0, 'repeat' => 0, 'cancel_only' => 0, 'orders' => 0, 'omzet' => 0.0];
$freq = ['1' => 0, '2' => 0, '3-5' => 0, '6+' => 0];
$byOutletGuests = [];
foreach ($rows as $r) {
    $p = $r['guest_phone'];
    $cnt = (int) $r['valid_cnt'];
    $isNew = $r['first_ever'] !== null && $r['first_ever'] >= $periodStart;
    $aliases = [];
    if (!empty($r['aliases'])) {
        $dec = json_decode((string) $r['aliases'], true);
        if (is_array($dec)) {
            $aliases = array_values(array_filter(array_map('strval', $dec), static fn($a) => trim($a) !== ''));
        }
    }
    $types = [];
    foreach (['Dine In' => 't_dine', 'Take Away' => 't_take', 'Room Service' => 't_room'] as $label => $k) {
        if ((int) $r[$k] > 0) {
            $types[$label] = (int) $r[$k];
        }
    }
    $name = $lastName[$p] ?? ($r['c_name'] ?? '');
    $aliases = array_values(array_unique(array_filter($aliases, static fn($a) => $a !== $name)));
    $g = [
        'phone' => $p,
        'name' => $name,
        'master_name' => $r['c_name'] ?? '',
        'aliases' => $aliases,
        'orders' => $cnt,
        'cancelled' => (int) $r['cancelled'],
        'omzet' => n($r['omzet']),
        'avg_order' => $cnt ? n($r['omzet'] / $cnt) : 0.0,
        'max_order' => n($r['max_order']),
        'items_qty' => $itemsQty[$p] ?? 0,
        'visit_days' => (int) $r['visit_days'],
        'first_at' => $r['first_at'],
        'last_at' => $r['last_at'],
        'types' => $types ?: new stdClass(),
        'fav_outlet' => isset($favOutlet[$p]) ? $favOutlet[$p]['name'] : null,
        'fav_menu' => $favMenu[$p]['name'] ?? null,
        'fav_menu_qty' => $favMenu[$p]['qty'] ?? 0,
        'last_room' => $lastRoom[$p] ?? null,
        'first_ever' => $r['first_ever'],
        'lifetime_orders' => (int) $r['ever_valid'],
        'is_new' => $isNew,
    ];
    $guests[] = $g;

    if ($cnt > 0) {
        $sum['guests']++;
        $sum[$isNew ? 'new' : 'returning']++;
        $sum['orders'] += $cnt;
        $sum['omzet'] += (float) $r['omzet'];
        if ($cnt >= 2) {
            $sum['repeat']++;
        }
        $freq[$cnt === 1 ? '1' : ($cnt === 2 ? '2' : ($cnt <= 5 ? '3-5' : '6+'))]++;
    } else {
        $sum['cancel_only']++;
    }
}

foreach (q($pdo, "SELECT o.outlet_name, COUNT(DISTINCT o.guest_phone) AS g FROM orders o
    WHERE $where AND $valid GROUP BY o.outlet_name", $params) as $r) {
    $byOutletGuests[$r['outlet_name']] = (int) $r['g'];
}
$outletGuests = [];
foreach (OUTLETS as $name) {
    if (($outlet === 'ALL' || $name === $outlet) && isset($byOutletGuests[$name])) {
        $outletGuests[] = ['outlet' => $name, 'guests' => $byOutletGuests[$name]];
    }
}

$top = null;
foreach ($guests as $g) {
    if ($g['orders'] > 0 && (!$top || $g['omzet'] > $top['omzet'])) {
        $top = $g;
    }
}
$summary = [
    'guests' => $sum['guests'],
    'new_guests' => $sum['new'],
    'returning_guests' => $sum['returning'],
    'repeat_guests' => $sum['repeat'],
    'cancel_only_guests' => $sum['cancel_only'],
    'orders' => $sum['orders'],
    'omzet' => n($sum['omzet']),
    'avg_orders_per_guest' => $sum['guests'] ? round($sum['orders'] / $sum['guests'], 2) : 0.0,
    'avg_spend_per_guest' => $sum['guests'] ? n($sum['omzet'] / $sum['guests']) : 0.0,
    'new_rate' => $sum['guests'] ? round($sum['new'] * 100 / $sum['guests'], 1) : 0.0,
    'top_guest' => $top ? ['name' => $top['name'], 'phone' => $top['phone'], 'omzet' => $top['omzet'], 'orders' => $top['orders']] : null,
];

$report = [
    'date_from' => $from, 'date_to' => $to, 'days' => $days,
    'outlet' => $outlet, 'order_type' => $type,
    'generated_at' => date('Y-m-d H:i:s'), 'generated_by' => $staff['full_name'] ?? $staff['username'] ?? '',
    'summary' => $summary,
    'frequency' => $freq,
    'by_outlet' => $outletGuests,
    'guests' => $guests,
    'truncated' => $truncated,
];

if ($action === 'guests') {
    json_ok($report);
}

/* ============================ Export CSV Tamu ============================ */
$delim = ($_GET['delim'] ?? 'semicolon') === 'comma' ? ',' : ';';
header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="laporan-tamu-' . $from . '_sd_' . $to . '.csv"');
send_no_cache_headers();
$fh = fopen('php://output', 'w');
fwrite($fh, "\xEF\xBB\xBF");
$put = static function (array $row) use ($fh, $delim): void {
    $row = array_map(static function ($v) use ($delim) {
        if (is_float($v) || is_int($v)) {
            if (is_float($v) && floor($v) != $v) {
                return $delim === ';' ? str_replace('.', ',', (string) $v) : (string) $v;
            }
            return (string) (int) round((float) $v);
        }
        $v = (string) $v;
        return preg_match('/^[=+\-@\t\r]/', $v) ? "'" . $v : $v;
    }, $row);
    fputcsv($fh, $row, $delim, '"', '');
};
$put(['LAPORAN TAMU SMART OUTLET ORDERING — GRAND ARTOS HOTEL & CONVENTION']);
$put(['Periode', $from . ' s/d ' . $to . ' (' . $days . ' hari)']);
$put(['Outlet', $outlet === 'ALL' ? 'Semua Outlet' : $outlet]);
$put(['Tipe Pesanan', $type === 'ALL' ? 'Semua' : $type]);
$put(['Dibuat', $report['generated_at'] . ' oleh ' . $report['generated_by']]);
$put([]);
$put(['RINGKASAN']);
foreach ([
    ['Tamu unik (punya pesanan valid)', $summary['guests']],
    ['Tamu baru (pesanan pertama di periode ini)', $summary['new_guests']],
    ['Tamu kembali (pernah pesan sebelumnya)', $summary['returning_guests']],
    ['Tamu pesan 2x atau lebih di periode', $summary['repeat_guests']],
    ['Tamu yang pesanannya batal semua', $summary['cancel_only_guests']],
    ['Rata-rata pesanan per tamu', $summary['avg_orders_per_guest']],
    ['Rata-rata belanja per tamu', $summary['avg_spend_per_guest']],
    ['Omzet dari tamu', $summary['omzet']],
] as $row) {
    $put($row);
}
$put([]);
$put(['FREKUENSI PESAN DI PERIODE']);
$put(['Frekuensi', 'Jumlah Tamu']);
foreach (['1' => '1x', '2' => '2x', '3-5' => '3-5x', '6+' => '6x atau lebih'] as $k => $label) {
    $put([$label, $freq[$k]]);
}
$put([]);
$put(['DAFTAR TAMU']);
$put(['No', 'Nama', 'No. HP', 'Nama Lain (alias)', 'Status', 'Pesanan Valid', 'Batal', 'Item (qty)', 'Omzet', 'Rata-rata/Pesanan',
    'Hari Kunjungan', 'Pesanan Pertama (periode)', 'Pesanan Terakhir (periode)', 'Outlet Favorit', 'Tipe Pesanan', 'Kamar Terakhir',
    'Menu Favorit', 'Total Pesanan Sepanjang Waktu', 'Pertama Kali Pesan']);
foreach ($guests as $i => $g) {
    $types = [];
    foreach ((array) $g['types'] as $t => $c) {
        $types[] = $t . ' ' . $c;
    }
    $put([
        $i + 1, $g['name'], $g['phone'], implode(', ', $g['aliases']),
        $g['orders'] === 0 ? 'Batal semua' : ($g['is_new'] ? 'Baru' : 'Kembali'),
        $g['orders'], $g['cancelled'], $g['items_qty'], $g['omzet'], $g['avg_order'], $g['visit_days'],
        $g['first_at'], $g['last_at'], $g['fav_outlet'] ?? '', implode(', ', $types), $g['last_room'] ?? '',
        $g['fav_menu'] ? $g['fav_menu'] . ' (' . $g['fav_menu_qty'] . ')' : '', $g['lifetime_orders'], $g['first_ever'] ?? '',
    ]);
}
if ($truncated) {
    $put([]);
    $put(['Catatan: hanya ' . GUEST_REPORT_LIMIT . ' tamu dengan omzet terbesar yang ditampilkan.']);
}
fclose($fh);
exit;
