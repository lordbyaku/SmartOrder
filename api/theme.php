<?php
/**
 * /api/theme.php — Skrip kecil (JavaScript) yang menerapkan tema tampilan pilihan Admin.
 * Dimuat di <head> index.html & staff.html SEBELUM halaman digambar, sehingga semua perangkat
 * (termasuk HP tamu yang baru pertama kali membuka) langsung memakai tema yang disimpan,
 * tanpa sempat tampil tema Klasik lebih dulu.
 */
declare(strict_types=1);
require __DIR__ . '/../config/database.php';

$theme = 'classic';
try {
    $theme = app_theme(db());
} catch (Throwable $e) {
    // DB bermasalah → biarkan tema yang tersimpan di perangkat / Klasik
}
// Cache 60 detik di perangkat: halaman tampil lebih cepat; perubahan tema berlaku paling lambat 1 menit
// (perangkat admin yang menyimpan langsung berubah lewat staff.js).
header('Cache-Control: private, max-age=60');
header('Content-Type: application/javascript; charset=utf-8');
echo '(function(t){var r=document.documentElement;if(t==="classic")r.removeAttribute("data-theme");else r.setAttribute("data-theme",t);'
    . 'var m=document.querySelector("meta[name=theme-color]");if(m)m.setAttribute("content",t==="modern"?"#ffffff":t==="glass"?"#0c1f4a":"#0b192c");'
    . 'try{localStorage.setItem("gahc_theme",t)}catch(e){}})(' . json_encode($theme) . ');';
