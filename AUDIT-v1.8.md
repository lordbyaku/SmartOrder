# Audit Lengkap v1.8.3 — UI/UX & Engineering (14 Des 2026)

> **Status (v1.9.0):** H3, H4, M1–M8, L1–L5 sudah diperbaiki. H4 diubah sesuai keputusan pemilik: batas **3 pesanan/menit per perangkat & per nomor HP** (bukan per IP, karena Wi-Fi hotel dipakai bersama). L2: pemecahan `staff.js` per modul ditunda; sebagai gantinya ditambah cek sintaks JS & smoke test di GitHub Actions. M3: backup kini streaming; restore file yang sangat besar masih dibaca utuh ke memori. **H1 & H2 belum dikerjakan** (perlu keputusan alur OTP / SOP verifikasi kamar).

Cakupan: seluruh API PHP, config, frontend JS/CSS, server live (header, file sensitif), dan uji di HP (375px) di lokal.

## Yang sudah baik (pertahankan)
- Semua query memakai prepared statement; tidak ada SQL injection yang ditemukan.
- Sesi staff aman: cookie HttpOnly/Secure/SameSite, regenerate saat login, CSRF di semua aksi non-GET, kunci 5 menit setelah 5x salah password, validasi ulang akun tiap 60 detik.
- Harga & pajak dihitung ulang di server; pesanan idempotent (anti double-tap); stok dikunci `FOR UPDATE` dan dikembalikan saat batal.
- Upload foto: cek MIME + dimensi + re-encode GD; folder uploads tidak bisa mengeksekusi skrip.
- Output frontend di-escape (`esc()`); CSV aman dari formula injection.
- Live: file sensitif (`config/`, backup, SQL, dokumen .md) terblokir 403; `setup.php` terkunci; aset dikompres Brotli dan di-cache 7 hari.

## TINGGI
| # | Temuan | Dampak | Rekomendasi |
|---|---|---|---|
| H1 | **Login tamu hanya dengan nomor HP** mengembalikan nama, **nomor kamar**, dan token riwayat pesanan. Tidak ada rate limit, jadi nomor HP bisa dicoba-coba. | Siapa pun yang tahu nomor HP tamu bisa melihat nomor kamar & riwayat pesanan 30 hari, dan memesan atas nama tamu itu. | (a) OTP WhatsApp via Fonnte (sudah terpasang) untuk "Pernah Pesan" di perangkat baru; minimal (b) jangan kirim `last_room`, samarkan nama, dan (c) batasi percobaan per IP. |
| H2 | **Room Service bisa dipesan ke nomor kamar mana pun** tanpa verifikasi. | Risiko tagihan masuk ke folio kamar orang lain. Ini proses bisnis: kasir mem-posting ke VHP berdasarkan nomor kamar dari tamu. | SOP: kasir cocokkan nama tamu dengan data VHP sebelum Accept. Aplikasi bisa menampilkan peringatan "Tamu baru di kamar ini" dan kolom "Nama sesuai VHP ✔" di modal Accept. |
| H3 | **Bug: setelah "Hapus Data Transaksi" atau restore backup lama**, HP kasir yang sedang terbuka **tidak membunyikan alarm/pop-up/auto print** pesanan baru sampai halaman dimuat ulang (`lastId` tidak pernah turun, padahal nomor pesanan di-reset ke 1). | Pesanan bisa terlewat tanpa alarm. | Satu baris di `staff.js`: jika `max_id` server < `lastId`, set ulang `lastId`. |
| H4 | **Tidak ada rate limit per IP** untuk registrasi tamu & pembuatan pesanan (batas 6 pesanan/10 menit hanya per nomor HP). | Orang iseng bisa membanjiri outlet dengan pesanan palsu memakai nomor HP acak → alarm terus berbunyi. | Batasi per IP (mis. 10 pesanan/10 menit, 20 registrasi/jam) dengan tabel seperti `login_attempts`. |

## SEDANG
| # | Temuan | Rekomendasi |
|---|---|---|
| M1 | Admin mengganti password / role kasir tidak mengeluarkan sesi lama; HP kasir yang hilang tetap login sampai 7 hari. | Tambah `session_version` di `staff_users`; naik saat password diganti → sesi lama ditolak. Tombol "Keluarkan semua perangkat". |
| M2 | Laporan Tamu (nomor HP semua tamu + CSV) bisa dibuka **kasir**. | Batasi Laporan Tamu & export CSV ke Admin/Manager (data pribadi). |
| M3 | Backup memuat semua tabel ke memori sekaligus → akan gagal saat data besar (puluhan ribu pesanan). File backup berisi hash password & token Fonnte tanpa enkripsi. | Tulis backup per tabel secara streaming; ingatkan admin menyimpan file backup di tempat aman. |
| M4 | **HP kasir:** header setinggi 171px (21% layar). Tombol bertumpuk 3 baris, nama aplikasi terpotong "GA...". KPI 2×2 memakan ±260px sehingga kartu pesanan baru terlihat setelah scroll. | Header ringkas (tombol ikon + menu ⋯), KPI jadi 1 strip horizontal di HP. |
| M5 | Tombol **"Accept & Post to VHP" berwarna merah**. Merah lazimnya berarti bahaya/batal; aksi positif utama justru tampak berbahaya. | Accept = emas/hijau (aksi utama), merah khusus Batalkan. |
| M6 | Di HP hanya 3 dari 8 tab terlihat, tanpa petunjuk bahwa tab bisa digeser. | Bayangan/gradasi di tepi kanan tab, atau tab "Lainnya ⋯". |
| M7 | Filter tanggal Monitor kosong tampil "mm/dd/yyyy" (padahal artinya hari ini). | Isi default tanggal hari ini + label "Hari ini". |
| M8 | `api/theme.php` memblokir tampilan ±130 ms + 1 query DB di setiap buka halaman. | Cache 60 detik (`max-age=60`); perubahan tema tetap berlaku ≤ 1 menit. |

## RENDAH / PERAWATAN KODE
| # | Temuan | Rekomendasi |
|---|---|---|
| L1 | `setup.php` tetap ter-deploy & bisa dibuka publik (terkunci, tapi menampilkan versi PHP/ekstensi). | Exclude `setup.php` dari deploy otomatis. |
| L2 | `staff.js` 2.200 baris dalam satu file; tidak ada tes otomatis. Tes selama ini manual. | Pecah per modul (monitor, laporan, menu, pengaturan); tambah smoke test (PHP lint, `node --check`, alur pesan→accept) di GitHub Actions sebelum deploy. |
| L3 | Nomor versi dinaikkan manual di 4 tempat (`?v=`, `sw.js`, `GAHC_VERSION`). Lupa satu = HP memakai file lama. | Ganti otomatis saat deploy (pakai hash commit). |
| L4 | Hosting menambahkan `Access-Control-Allow-Origin: *` pada respon. Tidak berbahaya untuk API staff (berbasis cookie), sekadar info. | Opsional: timpa di `.htaccess`. |
| L5 | Badge jumlah di tab (11px) sedikit di bawah ukuran minimum keterbacaan. | 12px. |
