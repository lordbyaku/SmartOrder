# Audit Smart Order: UX, Bug, Aksesibilitas, Performa (v1.5.1)

Tanggal: 2 Desember 2026. Cakupan: halaman tamu (`index.html` + `guest.js`), dashboard staf (`staff.html` + `staff.js`), `app.css`, `sw.js`, serta API yang terkait.

Status: ✅ = sudah diperbaiki di v1.5.1 dan dites lokal · 📋 = rekomendasi, belum dikerjakan.

---

## 1. UX: hal yang membingungkan atau bikin frustrasi

| # | Temuan | Dampak ke pengguna | Perbaikan | Status |
|---|---|---|---|---|
| U1 | Tab login tamu berlabel "Daftar" / "Masuk (No. HP)" | Tamu yang pernah pesan bingung harus pilih yang mana; sebagian "Daftar" ulang | Label diganti **Tamu Baru** / **Pernah Pesan** (EN: *New Guest* / *Ordered Before*). Nomor yang sudah ada tetap bisa lewat "Tamu Baru", server memperbarui namanya | ✅ |
| U2 | Isian nomor HP & nama **hilang** saat tamu ganti bahasa ID/EN atau pindah tab | Tamu harus mengetik ulang, biasanya di menit pertama | Isian disimpan sementara dan dikembalikan setelah tampilan digambar ulang | ✅ |
| U3 | Chip "Dine In ▾" di header langsung **membalik** tipe pesanan tanpa bertanya, padahal ikon ▾ menjanjikan pilihan | Tipe pesanan berubah tanpa sengaja, lalu kasir menerima tipe yang salah | Ketuk chip membuka pilihan **Dine In / Take Away** yang jelas. Setelah dipilih muncul toast "Tipe pesanan: …" | ✅ |
| U4 | Menu habis tertulis "Sold Out / Sold Out" di bahasa Inggris | Terlihat seperti bug | Hanya menampilkan label sesuai bahasa | ✅ |
| U5 | Header staf di HP berisi 4 tombol (Install, Notifikasi, Suara, Keluar) plus 8 tab | Header memakan ±⅓ layar HP kasir, sehingga daftar pesanan terdorong ke bawah | Di layar < 480px, tombol cukup ikon saja (🔔 🔊 ⎋) dengan label tetap ada untuk pembaca layar. Header juga bisa dibuat tidak *sticky* di tab selain Monitor | 📋 |
| U6 | "Lihat Nanti" di pop-up pesanan baru tidak memberi tahu bahwa pesanan **tetap berkedip** di Monitor | Kasir mengira pesanan hilang | Tambahkan satu baris di pop-up: "Pesanan tetap ada di Monitor (berkedip merah)" | 📋 |
| U7 | Filter tanggal Monitor kosong = hari ini, tapi tidak tertulis | Kasir tidak tahu sedang melihat tanggal berapa | Tampilkan teks "Hari ini" atau tombol "Kembali ke hari ini" saat tanggal lain dipilih | 📋 |
| U8 | Tombol +/− dan "Tambah" di menu tamu nonaktif saat outlet tutup, alasannya hanya ada di banner atas | Kalau banner sudah tergulir ke atas, tamu tidak tahu kenapa tombol mati | Tampilkan toast singkat "Outlet tutup" saat tombol nonaktif diketuk, atau ulangi banner kecil di bilah keranjang | 📋 |

## 2. Bug, kasus ekstrem & potensi error

| # | Temuan | Akar penyebab | Dampak | Perbaikan | Cara uji | Status |
|---|---|---|---|---|---|---|
| B1 | Klik **"Accept"** di Monitor kadang tidak terjadi apa-apa | Setiap 5 detik seluruh daftar pesanan diganti (`innerHTML`). Kalau polling selesai tepat saat jari menekan, tombol lama sudah hilang sebelum `click` terjadi | Kasir harus menekan dua kali saat ramai; fokus keyboard juga hilang setiap 5 detik | DOM hanya diganti kalau isi daftar **berubah** (perbandingan tanda tangan HTML) | Buka Monitor, tunggu >5 detik → elemen daftar tetap sama (dites: `domKeptAfterPoll = true`) | ✅ |
| B2 | Ganti filter outlet cepat (2 klik) bisa menampilkan pesanan outlet yang **salah** | Dua request berjalan bersamaan dan respon yang lebih lama bisa datang terakhir lalu menimpa | Kasir melihat daftar outlet lain selama 5 detik | Setiap request diberi nomor urut; respon yang sudah usang diabaikan | Klik chip Kemangi lalu Pandan dengan cepat → hanya kartu Pandan (dites) | ✅ |
| B3 | Nomor HP + token tamu dikirim lewat **URL** (`?guest_phone=…&guest_token=…`) | Desain awal GET sederhana | Nomor HP & token tercatat di log akses server/hosting, dan token cukup untuk membaca riwayat pesanan tamu | Dikirim lewat header `X-Guest-Phone` / `X-Guest-Token`. Format lama tetap diterima agar HP yang masih memakai cache versi lama tidak error | Request di tab jaringan: `orders.php?guest=1` tanpa data pribadi. Token salah → 403 (dites) | ✅ |
| B4 | Isian form tamu hilang saat ganti bahasa/tab | `render()` menggambar ulang form dari data tersimpan, bukan dari yang sedang diketik | Lihat U2 | Draft form disimpan dulu sebelum render | Ketik → ganti EN → pindah tab → kembali: isian tetap (dites) | ✅ |
| B5 | Dialog bisa "tertutup" tapi variabel keranjang masih terisi | `closeModal` umum tidak mereset `cartModal` | Saat refresh menu 2 menit, sistem menganggap keranjang masih terbuka sehingga stok/status buka-tutup tidak diperbarui | `closeModal` mereset `cartModal` | Buka keranjang → Esc → refresh latar tetap berjalan | ✅ |
| B6 | Foto menu gagal dimuat diganti emoji lewat atribut `onerror` inline | Handler inline dalam HTML | Rapuh, dan akan diblokir jika nanti memakai Content-Security-Policy | Diganti satu *event listener* global (coba foto asli dulu, lalu ikon kategori) | Foto tanpa thumbnail → otomatis pakai foto asli (dites) | ✅ |
| B7 | Polling Monitor tetap jalan tiap 5 detik di tab latar | `setTimeout` tidak melihat `visibilityState` | Boros baterai & kuota di HP kasir (browser memperlambatnya ke ±1/menit) | **Sengaja dibiarkan**: alarm pesanan baru butuh polling. Push notification sudah menutup kasus layar mati | — | 📋 (keputusan desain) |
| B8 | Jam "x mnt lalu" memakai jam server, tapi tanggal default laporan memakai jam **HP** | `todayStr()` di browser | Kalau jam HP kasir salah, laporan "Hari ini" bisa bergeser 1 hari | Ambil tanggal hari ini dari `server_time` yang sudah dikirim polling | 📋 |

## 3. Aksesibilitas (diurutkan dari yang paling parah)

| Prioritas | Temuan | Perbaikan | Status |
|---|---|---|---|
| **Tinggi** | Dialog (keranjang, batal, accept, dll.) tidak bisa ditutup dengan **Esc**, fokus tidak pindah ke dialog, tidak dikembalikan saat ditutup, dan dialog tidak punya nama | `aria-labelledby` ke judul dialog, fokus otomatis ke dialog/input, Esc menutup dialog (kecuali konfirmasi pesanan tamu & pop-up pesanan baru), fokus kembali ke tombol pemicu. Pop-up pesanan baru memakai `role="alertdialog"` | ✅ |
| **Tinggi** | Tombol +/− menu hanya berlabel "+"/"-", jadi pembaca layar menyebut "plus" tanpa nama menu | `aria-label="Tambah 1 Nasi Goreng …"`, grup jumlah diberi label, dan angka jumlah diumumkan (`aria-live`) | ✅ |
| **Tinggi** | Kode pesanan di kartu Monitor adalah `<div>` yang bisa diklik, sehingga tidak bisa dibuka dengan keyboard | Diganti `<button>` berlabel "Detail pesanan ORD-…" | ✅ |
| **Tinggi** | Kontras teks di bawah 4,5:1: teks abu `--muted` di atas cream (4,33), badge amber (3,88), catatan item (3,96), badge emas (4,39), tombol segmen (4,23), tombol "Ketuk utk Suara" (4,24). Garis tepi kolom isian hanya 1,54:1 | Warna disesuaikan: `--muted #5d6470` (5,3), `--amber #8f5500` (5,5–6,1), badge emas `#7a5c1f` (5,5), garis tepi input `#8f8778` (3,2–3,6). Semuanya dihitung dengan rumus WCAG | ✅ |
| Sedang | Fokus keyboard tidak konsisten: input menghapus outline dan tombol mengandalkan default browser | `:focus-visible` global (cincin emas 3px), input fokus = garis navy + bayangan emas | ✅ |
| Sedang | Kotak pencarian & catatan item hanya punya *placeholder*, tanpa label | `aria-label` + `role="search"`; grup kategori `role="group"` dengan `aria-pressed` | ✅ |
| Sedang | Tombol bahasa ID/EN, tab Daftar/Masuk, chip kategori tidak menyatakan mana yang aktif | `aria-pressed`, dan `aria-current="page"` untuk tab navigasi | ✅ |
| Sedang | Pesan error (login, form tamu, toast merah) tidak diumumkan | `role="alert"` | ✅ |
| Sedang | Tombol keluar staf hanya simbol "⎋" | `aria-label="Keluar"`; tombol ✕ semua dialog diberi label "Tutup"/"Close" | ✅ |
| Sedang | Tidak ada `<h1>` di halaman menu tamu & dashboard | Nama outlet/aplikasi di header kini `<h1>` (tampilan tidak berubah) | ✅ |
| Rendah | Animasi berkedip/berdenyut tidak menghormati pengaturan "kurangi gerakan" | `@media (prefers-reduced-motion: reduce)` | ✅ |
| Rendah | Angka badge "pesanan baru" di tab Monitor hanya angka | Teks tambahan untuk pembaca layar: ", 2 pesanan perlu accept" | ✅ |
| Rendah | Emoji dekoratif (🔍 🍽️) ikut dibacakan | `aria-hidden="true"` pada ikon dekoratif di area utama; sisanya bisa menyusul | ✅ sebagian |
| Rendah | Grafik batang laporan hanya punya *tooltip* `title` | Sediakan tabel data di bawah grafik (data yang sama sudah ada di tabel per hari/jam) | 📋 |

## 4. Performa

### Terkonfirmasi (diukur)

| # | Temuan | Bukti | Perbaikan | Dampak | Usaha | Status |
|---|---|---|---|---|---|---|
| P1 | Foto menu 800px dipakai untuk thumbnail 92px | Foto contoh 17 KB vs versi 240px **6 KB** (±65% lebih kecil); foto kamera asli biasanya 60–120 KB vs ±10 KB | Upload kini otomatis membuat `…_t.jpg` 240×240. Halaman tamu memakai thumbnail, foto lama tanpa thumbnail otomatis kembali ke foto asli (404 hanya sekali per foto) | **Tinggi** (tamu di data seluler, 20–40 menu) | Rendah | ✅ |
| P2 | Monitor membangun ulang seluruh DOM pesanan tiap 5 detik | Lihat B1 | Render hanya saat berubah | Sedang (HP kasir kelas bawah, daftar panjang) | Rendah | ✅ |
| P3 | Logo header 36px memakai icon 192px (23 KB) di **setiap** halaman tamu | Ukuran file | `icon-96.png` (9,9 KB) untuk header | Rendah–sedang | Rendah | ✅ |

### Potensial (belum diukur di produksi)

| # | Temuan | Rekomendasi | Dampak | Usaha |
|---|---|---|---|---|
| P4 | Foto lama (sebelum v1.5.1) belum punya thumbnail | Upload ulang foto menu favorit, atau buat skrip sekali jalan untuk membuat `_t.jpg` dari semua foto di `uploads/menus` | Sedang | Rendah |
| P5 | Pencarian menu tamu menggambar ulang daftar di setiap ketikan | Tambah *debounce* 150 ms jika menu > 100 item (saat ini ±10–40, belum perlu) | Rendah | Rendah |
| P6 | Tabel menu di tab Menu staf memuat foto 800px untuk ikon 44px | Pakai thumbnail yang sama seperti halaman tamu | Rendah (hanya staf) | Rendah |
| P7 | `guest.js`/`staff.js`/`app.css` belum diperkecil (minify) | Dengan kompresi `mod_deflate` yang sudah aktif, ukurannya ±10–20 KB. Minify hanya menghemat beberapa KB, tidak sebanding dengan repotnya proses build | Rendah | Sedang |
| P8 | Library QR dimuat dari CDN di tab QR | Sudah *lazy* (hanya di tab QR) dan ada cadangan unpkg. Bisa di-*self-host* agar tidak bergantung CDN | Rendah | Rendah |
| P9 | Service worker *network-first* untuk semua aset | Aset ber-`?v=` bisa *cache-first* agar dashboard terbuka instan saat sinyal lemah | Sedang (sinyal lemah di area hotel) | Rendah |

### Rencana optimasi berikutnya (urut dampak ÷ usaha)
1. **P4**: buat thumbnail untuk foto lama (sekali jalan, bisa dari menu Pengaturan).
2. **P9**: aset statis ber-versi *cache-first* di `sw.js`.
3. **P6**: thumbnail di tabel menu staf.
4. **P8**: *self-host* library QR.
5. P5/P7: hanya jika jumlah menu bertambah drastis.

---

## Pengujian yang sudah dijalankan (lokal, v1.5.1)
- Tamu: isi form → ganti bahasa → pindah tab → isian tetap; daftar → pilih Dine In → label tombol +/− berisi nama menu; "Sold Out" tidak dobel.
- Tamu: chip tipe pesanan membuka dialog; Esc menutup dialog; dialog konfirmasi pesanan **tidak** tertutup Esc; pesanan terkirim; riwayat memakai `orders.php?guest=1` tanpa data pribadi di URL.
- Thumbnail: upload membuat `_t.jpg`; foto lama tanpa thumbnail kembali ke foto asli.
- Staf: `<h1>`, `aria-label` tombol keluar, `aria-current` tab; DOM Monitor tidak diganti saat polling tanpa perubahan; pop-up pesanan baru muncul (`alertdialog`), tidak tertutup oleh Esc; dialog Batalkan punya judul & tombol "Tutup", tertutup oleh Esc; ganti filter outlet cepat menampilkan outlet yang benar.

## Pengujian manual yang disarankan setelah deploy
1. Di HP Android & iPhone: pesan dari QR, ganti bahasa saat mengisi form, ubah tipe pesanan dari chip header.
2. Di dashboard kasir saat ramai: tekan "Accept" berkali-kali tepat saat daftar diperbarui, harus selalu merespons.
3. Dengan keyboard saja (Tab/Enter/Esc) di komputer kasir: buka detail pesanan, accept, batalkan.
4. Upload satu foto menu baru, lalu cek halaman tamu memuat file `…_t.jpg` (DevTools → Network).
