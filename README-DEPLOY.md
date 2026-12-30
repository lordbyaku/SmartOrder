# Panduan Deploy — Smart Outlet Ordering GAHC (cPanel Niagahoster)

## 1. Siapkan subdomain & SSL
1. cPanel → **Domains** (atau *Subdomains*) → buat `order.grandartoshotel.com`.
   Catat *Document Root*-nya (misal `/home/USER/order.grandartoshotel.com` atau `/public_html/order`).
2. cPanel → **SSL/TLS Status** → jalankan **AutoSSL** untuk subdomain tersebut. Pastikan statusnya hijau.
   HTTPS **wajib** untuk PWA, Service Worker, dan Push Notification.

## 2. Atur PHP
cPanel → **Select PHP Version** → pilih **PHP 8.2** (atau 8.3). Lalu centang ekstensi berikut:
`pdo_mysql`, `openssl`, `curl`, `mbstring`, `gd`, `fileinfo`, `exif` (opsional, untuk rotasi foto dari HP).

## 3. Buat database
cPanel → **MySQL Databases**:
1. Buat database (misal `USER_order`).
2. Buat user (misal `USER_orderusr`) dengan password yang kuat.
3. **Add User To Database** → centang **ALL PRIVILEGES**.

## 4. Upload file
Upload seluruh isi folder ini ke *Document Root* subdomain (lewat File Manager → Upload ZIP → Extract).
Pastikan file tersembunyi `.htaccess` ikut ter-upload, baik di root maupun di `config/`, `database/`, dan `uploads/`.

> **Jangan** ikut meng-upload `config/env.php`, `config/vapid.php`, `config/setup.lock`, maupun isi `config/sessions` dan `config/logs`. Semua file itu dibuat otomatis oleh installer di server.

Permission folder: `755`, file: `644` (standar cPanel).

## 5. Jalankan installer
Upload `setup.php` lewat File Manager (deploy otomatis tidak menyertakannya), lalu buka `https://order.grandartoshotel.com/setup.php` dan isi:
- DB Host `localhost`, nama DB, user, dan password dari langkah 3.
- Akun Admin pertama.
- URL Aplikasi: `https://order.grandartoshotel.com`.
- VAPID Subject: `mailto:it@grandartoshotel.com` (email IT hotel).

Setelah berhasil, installer otomatis terkunci (`config/setup.lock`). **Hapus `setup.php`** lewat File Manager.

## 6. Pemakaian
| Halaman | URL |
|---|---|
| Tamu (contoh QR) | `https://order.grandartoshotel.com/?outlet=Pandan%20Coffee%20Shop` |
| Dashboard Kasir/Admin (PWA) | `https://order.grandartoshotel.com/staff.html` |

Kode QR untuk keempat outlet dibuat dan dicetak dari menu **QR Code** di dashboard admin.

### Mengaktifkan notifikasi di HP kasir
- **Android (Chrome):** buka `staff.html` → **Install App di HP** → buka aplikasi → login → **Notifikasi HP** → Izinkan.
- **iPhone/iPad (iOS 16.4+):** buka di Safari → Share → **Add to Home Screen** → buka dari Home Screen → login → **Notifikasi HP**.
- Setelah aktif, coba menu **Akun → Kirim Notifikasi Uji**.
- Ketuk layar sekali setelah membuka dashboard agar alarm suara aktif (aturan autoplay browser).

### Menu: stok & kategori (tab 🍽️ Menu)
- **Stok (opsional per menu):** centang **Batasi stok** di form menu, atau klik angka di kolom **Stok** (semua role bisa, termasuk kasir). Satu angka stok berlaku untuk semua outlet.
  - Stok berkurang otomatis saat tamu memesan dan **kembali** bila pesanan dibatalkan.
  - Stok 0 = menu otomatis tampil **Habis** di HP tamu. Saat stok ditambah, menu kembali tersedia.
  - Tamu melihat label "Sisa N" bila stok tinggal 10 atau kurang, dan tidak bisa memesan melebihi stok.
  - Kosongkan / hilangkan centang = stok tidak dibatasi (∞), seperti sebelumnya.
  - Filter **Stok menipis (≤5)** dan **Habis** di daftar menu membantu cek sebelum jam ramai.
- **Kelola Kategori** (Admin & FB SPV/Manager): tambah kategori baru, ganti nama, nama Inggris (untuk tamu yang memilih EN), dan urutan tampil di menu tamu. Ganti nama kategori otomatis memindahkan semua menunya. Kategori hanya bisa dihapus bila tidak dipakai menu.

### Favorit, info bahan & catatan cepat (v1.10)
Ketiganya ada di form **Edit Menu** dan bersifat opsional. Bila dikosongkan, bagian itu tidak tampil di menu tamu.
- **★ Favorit**: label emas di daftar dan detail menu. Sebaiknya hanya 5–8 menu.
- **Info bahan / alergen**: tampil sebagai "Mengandung: …". Pisahkan dengan koma. **Wajib dicek dapur dulu** karena menyangkut alergi.
- **Catatan cepat**: pilihan yang bisa diketuk tamu, misalnya `Tidak pedas, Tanpa telur`. Pilihannya masuk ke catatan item pesanan.

Maksimal 8 isian per kolom, tiap isian maksimal 40 huruf.

Di halaman tamu: ketuk foto/nama menu untuk membuka detail, chip kategori melompat ke bagiannya, status pesanan bertahap (Accept = "Diproses", Selesai/Antar = "Selesai"), dan tombol **Pesan lagi**. Tawaran "Tambah minuman?" di keranjang muncul bila belum ada minuman; minuman dikenali dari **nama kategori** (mis. Tea, Coffee, Juice, Mocktail, Milkshake, Minuman) dan yang berlabel Favorit didahulukan.

### Catatan saat Accept order
- Di jendela **Accept & Post to VHP** ada kolom **Catatan (opsional)**. Catatan ini internal: tampil di kartu pesanan, detail, laporan Transaksi, Transaksi CSV (kolom "Catatan Staff"), struk cetak ulang, dan bisa dicari. **Tidak terlihat oleh tamu.**

### Printer Bluetooth (auto print pesanan baru)
- Mendukung printer thermal **BLE ESC/POS** 58 mm & 80 mm. Hanya bisa dari **Google Chrome di HP/tablet Android** atau Chrome/Edge di laptop. **iPhone/iPad tidak bisa** (Safari tidak mendukung Web Bluetooth).
- Cara pakai: nyalakan printer & Bluetooth HP → buka dashboard → tombol **🖨 Printer** di atas → **Sambungkan Printer** → pilih nama printer → **Tes Print** → centang **Auto print** → pilih outlet yang dicetak, lebar kertas, dan jumlah salinan. Tidak perlu pairing di pengaturan Bluetooth HP.
- Setelah aktif, setiap pesanan baru langsung tercetak di perangkat itu (tidak tergantung filter outlet di Monitor). Setiap pesanan hanya dicetak sekali, dan struk bisa dicetak ulang dari **detail pesanan → Cetak Struk**.
- Titik di tombol 🖨: hijau = tersambung, merah = auto print aktif tetapi printer terputus. Setelah HP/halaman dimuat ulang, sebagian browser meminta **Sambungkan** lagi.
- Batasan: auto print hanya berjalan selama dashboard **terbuka** di perangkat itu (layar dijaga tetap menyala). Pesanan yang masuk saat aplikasi tertutup tidak dicetak otomatis. Pengaturan printer disimpan per perangkat.
- Bila printer tidak muncul di daftar atau tidak mencetak: pastikan printer mendukung **BLE** (bukan hanya Bluetooth klasik/SPP), tidak sedang tersambung ke HP/aplikasi lain, lalu matikan-nyalakan printer.

### Tema tampilan (tab 🛠️ Pengaturan, Admin saja)
Pilih **Klasik** (navy & emas, bawaan), **Liquid Glass** (latar biru tua dengan panel kaca bening berkilau & aksen emas), atau **Clean & Modern** (putih bersih, garis tipis, huruf tanpa serif). Klik tema lalu tekan **💾 Simpan Tema**; status **✔ Tersimpan** menandakan tema sudah aktif. Tema berlaku untuk halaman tamu dan dashboard staff (termasuk HP tamu yang baru pertama kali membuka). Perangkat yang sedang terbuka ikut berganti saat halaman dimuat ulang. Kartu QR dan struk cetak tetap memakai gaya klasik.

### Keamanan & batas pesanan (v1.9)
- **Batas pesanan tamu:** maksimal **3 pesanan per 1 menit** per HP/perangkat dan per nomor HP. Batas ini **tidak** dihitung per IP, jadi tamu yang memakai Wi-Fi hotel bersama tetap bisa memesan. Kirim ulang pesanan yang sama (misalnya karena jaringan putus) tidak ikut dihitung. Daftar/masuk tamu dibatasi 10 kali per 10 menit per perangkat.
  - Website tidak bisa membaca MAC address HP, jadi setiap HP diberi **ID perangkat acak** yang tersimpan di browser.
- **Keluarkan perangkat:** saat password akun diganti (oleh admin atau pemilik akun), semua HP lain yang memakai akun itu otomatis keluar dalam ±1 menit. Admin juga bisa menekan **Keluarkan** di tab 👥 Akun, misalnya bila HP kasir hilang.
- **Laporan Tamu** (berisi nomor HP semua tamu) hanya bisa dibuka Admin dan FB SPV/Manager.
- **Hapus Data Transaksi / Restore:** HP kasir yang sedang terbuka tetap membunyikan alarm dan auto print untuk pesanan baru, tanpa perlu dimuat ulang.
- **Deploy otomatis** kini mengecek sintaks PHP & JavaScript sebelum upload, mengganti nomor versi file CSS/JS secara otomatis (setiap update pasti termuat di semua HP), dan tidak lagi meng-upload `setup.php` (file lama di server ikut dihapus). Untuk instalasi baru, upload `setup.php` secara manual lewat File Manager.

### Laporan (tab 📊 Laporan)
- Pilih **Periode**: Hari ini, Kemarin, 7/30 hari terakhir, Bulan ini, Bulan lalu, Tahun ini, atau **Pilih tanggal…** (dari–sampai, maksimal 366 hari). Bisa difilter per outlet dan tipe pesanan.
- **Rekap** berisi ringkasan omzet, subtotal, tax & service, rata-rata, item terjual, tamu unik, dan pembatalan. Rincian tersedia per outlet, per hari, per jam (jam tersibuk), per tipe, per kategori, per menu, per staff VHP, alasan batal, serta tamu teratas.
- **Transaksi** berisi daftar pesanan lengkap dengan filter status dan pencarian.
- **Tamu** berisi laporan per tamu (dihitung per nomor HP): jumlah tamu unik, tamu **baru** (pesanan pertamanya di outlet mana pun jatuh di periode ini) vs tamu **kembali**, tamu yang pesan 2x atau lebih, rata-rata belanja per tamu, frekuensi pesan, dan jumlah tamu per outlet. Daftar tamu bisa dicari (nama, no. HP, kamar, menu) dan diurutkan. Klik nama tamu untuk melihat detail (nama lain yang pernah dipakai, outlet & menu favorit, kamar terakhir, total pesanan sepanjang waktu) dan tombol **Lihat Transaksinya**.
- Tersedia **Rekap CSV**, **Transaksi CSV**, **Tamu CSV** (siap dibuka di Excel), dan **Cetak / PDF** (A4 dengan kolom tanda tangan; di tab Tamu yang dicetak adalah laporan tamu). Untuk PDF, pilih "Save as PDF" di dialog cetak.
- Omzet tidak menghitung pesanan yang dibatalkan. Nilai per menu/kategori adalah harga **sebelum** Tax & Service.
- Kasir yang dikunci ke 1 outlet hanya melihat laporan outletnya.

### Notifikasi WhatsApp outlet via Fonnte (opsional)
1. Daftar di **fonnte.com**, tambahkan device (nomor WA pengirim), lalu scan QR-nya sampai statusnya *connect*.
2. Salin **Token** device dari dashboard Fonnte.
3. Di aplikasi: login Admin → tab **🛠️ Pengaturan** → isi Token, lalu isi nomor WA kasir atau ID grup WA per outlet (pisahkan dengan koma jika lebih dari satu).
4. Centang **Aktifkan notifikasi WhatsApp** → **Simpan** → klik **Kirim Uji** di tiap outlet, dan **Cek Device** untuk melihat status/kuota.
5. Template pesan bisa diubah dengan kode isian `{kode}`, `{outlet}`, `{items}`, `{total}`, `{link}`, dll. Opsional: kirim WA juga saat pesanan dibatalkan.
- Matikan kapan saja dengan menghapus centang "Aktifkan", atau per outlet lewat centang di depan nama outlet.
- WA dikirim **setelah** tamu menerima konfirmasi, jadi tamu tidak menunggu Fonnte. Riwayat 30 kiriman terakhir (berhasil/gagal) tampil di tab Pengaturan.
- Token disimpan di database dan tidak pernah dikirim balik ke browser (hanya 4 karakter terakhir yang ditampilkan).

### Backup, Restore & Hapus Data Transaksi (tab 🛠️ Pengaturan, Admin saja)
- **Buat Backup Sekarang**: membuat file ZIP berisi seluruh data (menu, harga, jam outlet, akun staff, pengaturan QR & WA, pesanan, data tamu) beserta foto menu/logo QR. File disimpan di server (`config/backups/`, tidak bisa dibuka dari web) dan langsung terunduh ke komputer. Simpan juga salinannya di komputer/Google Drive.
- **Restore**: dari daftar backup di server atau upload file `.zip`/`.json` dari komputer. Restore **mengganti seluruh data** dengan isi backup, termasuk akun staff. Wajib ketik `RESTORE` dan password admin.
- **Hapus Data Transaksi**: mengosongkan pesanan (opsional juga data tamu & log WhatsApp) setelah training. Menu, akun, dan pengaturan tidak tersentuh. Wajib ketik `HAPUS` dan password admin.
- Sebelum restore dan hapus transaksi, sistem **selalu membuat backup otomatis** (15 terakhir disimpan), jadi kesalahan bisa dibatalkan dengan restore file "Otomatis".

Alur training yang disarankan: Buat Backup ("sebelum training") → training transaksi → Hapus Data Transaksi → aplikasi siap dipakai sungguhan.

## 7. Update aplikasi di kemudian hari
- Upload file baru dengan cara menimpa file lama, kecuali folder `config/env.php`, `config/vapid.php`, dan `uploads/`.
- Jika file frontend berubah, naikkan `CACHE_VERSION` di `sw.js` dan `?v=` di `index.html`/`staff.html`.
- **Jangan** menghapus `config/vapid.php`. Jika terhapus, seluruh HP staf harus mengaktifkan ulang notifikasi.
- Update dari versi sebelumnya (sebelum ada Laporan lengkap + WhatsApp): cukup timpa file. Tabel baru (`app_settings`, `wa_logs`) dibuat otomatis saat tab Pengaturan pertama kali dibuka, jadi tidak perlu menjalankan ulang setup.
- Update ke v1.7 (stok, kategori, catatan accept): struktur database diperbarui **otomatis** pada akses pertama setelah deploy (tabel `menu_categories`, kolom `stock_qty`, `accept_note`, `stock_deducted`). Penandanya `config/schema_version.txt`; jika file itu dihapus, pengecekan cukup diulang sekali tanpa mengubah data.

### Deploy otomatis dari GitHub ke cPanel
Setiap `sync.bat` (push ke branch `main`), GitHub Actions akan mengecek sintaks PHP lalu meng-upload file ke cPanel lewat FTPS memakai `lftp` (`.github/workflows/deploy-cpanel.yml`).

Setup sekali:
1. **cPanel → FTP Accounts**: buat akun khusus, misalnya `deploy@grandartoshotel.com`, dengan *Directory* diarahkan ke Document Root subdomain (misalnya `public_html/order` atau `order.grandartoshotel.com`). Catat juga *FTP Server* yang tertera di "Configure FTP Client".
2. **GitHub → repo SmartOrder → Settings → Secrets and variables → Actions → New repository secret**, isi:

   | Secret | Isi |
   |---|---|
   | `FTP_SERVER` | host FTP, contoh `ftp.grandartoshotel.com` |
   | `FTP_USERNAME` | `deploy@grandartoshotel.com` |
   | `FTP_PASSWORD` | password akun FTP tadi |
   | `FTP_SERVER_DIR` | `./` (karena akun FTP sudah langsung ke folder subdomain). Wajib diakhiri `/` |
   | `FTP_PROTOCOL` *(opsional)* | `ftps` (bawaan). Isi `ftp` hanya jika deploy gagal karena TLS |

3. Jalankan `sync.bat` atau buka tab **Actions → Deploy ke cPanel → Run workflow**. Setiap deploy meng-upload ulang semua file aplikasi (±0,5 MB, kurang dari 1 menit).
4. Setelah deploy pertama, buka `https://<subdomain>/setup.php` jika installer belum pernah dijalankan.

Catatan:
- `config/env.php`, `config/vapid.php`, `setup.lock`, foto upload, sesi, dan log di server **tidak pernah disentuh** oleh deploy.
- `FTP_SERVER` harus alamat server cPanel (lihat *Configure FTP Client* atau *General Information*), **bukan** `ftp.grandartoshotel.com`, karena alamat itu mengarah ke proxy website dan port FTP-nya tertutup.
- Jika deploy gagal, lihat tab **Actions** di GitHub. Langkah yang merah menjelaskan penyebabnya, misalnya secret belum diisi atau error sintaks PHP.

## 8. Catatan aturan bisnis yang perlu diketahui
- **Nomor HP tamu asing** wajib diawali `+` (misal `+81 90...`). Tanpa `+`, angka yang diawali `8` dianggap nomor Indonesia (`08...`).
- **Pajak & servis** dihitung per item, lalu totalnya dibulatkan ke rupiah penuh.
- **Kasir** dapat dikunci ke 1 outlet (menu Pengguna). Kasir hanya bisa melihat pesanan outlet tersebut dan menandai menu Habis/Tersedia. CMS penuh hanya untuk Admin.
- **Role akun** (diatur Admin di tab 👥 Pengguna):

  | Hak akses | Kasir / Waiter | FB SPV / Manager | Admin |
  |---|:-:|:-:|:-:|
  | Monitor pesanan, Laporan, tandai menu Habis/Tersedia, atur stok, printer Bluetooth | ✔ | ✔ | ✔ |
  | Tambah, edit, hapus menu, upload foto menu, salin menu ke outlet lain, kelola kategori | – | ✔ | ✔ |
  | Jam Outlet, QR Code, Pengguna, Pengaturan WhatsApp | – | – | ✔ |

  FB SPV/Manager juga bisa dikunci ke 1 outlet, atau diberi akses "Semua Outlet". Database versi lama otomatis ditambahkan role ini saat Admin pertama kali menyimpan akun FB SPV/Manager.
- **Anti-spam:** maksimal 6 pesanan berstatus "baru" per nomor HP dalam 10 menit.
- **Log error server:** `config/logs/php-error.log` (diblokir dari akses web).

## 9. Troubleshooting
| Gejala | Solusi |
|---|---|
| "Aplikasi belum diinstal" | `config/env.php` belum ada → jalankan `setup.php` |
| Notifikasi HP tidak muncul | Pastikan HTTPS aktif, izin notifikasi diberikan, iOS sudah Add to Home Screen; cek `config/logs/php-error.log` |
| Upload foto gagal | Aktifkan ekstensi `gd` & `fileinfo`; ukuran file maksimal 3 MB |
| Data dashboard tidak update | Matikan cache LiteSpeed untuk subdomain ini (header no-cache sudah dikirim dari kode) |
| WhatsApp tidak terkirim | Tab Pengaturan → lihat kolom *Hasil* di Riwayat Kiriman. Klik **Cek Device**: device harus *connect* dan kuota masih ada. Pastikan ekstensi `curl` aktif |
| Error 403 saat simpan/batal pesanan | Kode sudah memakai POST + `X-HTTP-Method-Override`. Jika masih diblokir, minta CS Niagahoster me-whitelist rule ModSecurity untuk subdomain ini |
