# SIM PASKIBRA Kabupaten Kuningan

Sistem Informasi Manajemen Keanggotaan dan Organisasi PASKIBRA Kabupaten Kuningan.
Aplikasi web responsif dan PWA (bisa dipasang di layar utama HP), dengan database Supabase.

**Isi aplikasi:** login bertingkat (8 peran), dashboard, database personel (cari, filter, import/export Excel, verifikasi, NRA otomatis), kepengurusan, kartu anggota digital ber-QR, iuran, kegiatan dan absensi QR, laporan, surat dan arsip, pengumuman, audit log, serta cadangan data.

## Struktur

```
public/              aplikasi web statis (siap di-hosting)
  index.html
  app.js             seluruh logika aplikasi
  config.js          ← isi alamat & anon key Supabase di sini
  manifest.webmanifest, sw.js, icon.png   (PWA)
supabase/
  supabase.sql       tabel, aturan keamanan (RLS), dan fungsi database
```

## Langkah pemasangan (±15 menit)

### 1. Buat proyek Supabase
1. Daftar atau masuk di https://supabase.com, lalu klik **New project**.
2. Pilih region **Southeast Asia (Singapore)** dan simpan *database password* di tempat aman.

### 2. Jalankan skema database
1. Di proyek Supabase, buka **SQL Editor › New query**.
2. Salin seluruh isi `supabase/supabase.sql`, tempel di editor, lalu klik **Run**. Pastikan muncul pesan *Success*.

### 3. Atur login
1. Buka **Authentication › Sign In / Providers › Email**.
2. **Matikan "Confirm email"**, lalu klik **Save**. Aplikasi memakai nama pengguna yang diubah menjadi email internal, jadi tidak ada email yang dikirim.

### 4. Isi `public/config.js`
1. Buka **Project Settings › API** (atau **Data API**).
2. Salin **Project URL** ke `supabaseUrl`.
3. Salin **anon public key** ke `supabaseAnonKey`.

Anon key memang boleh berada di kode aplikasi, karena keamanan data dijaga aturan RLS di database. Jangan pernah memasukkan **service_role key** ke aplikasi.

### 5. Hosting (pilih salah satu, gratis)
- **Vercel:** https://vercel.com › *Add New Project* › impor repositori ini › *Deploy*. Tidak perlu pengaturan tambahan, karena `vercel.json` sudah menunjuk ke folder `public`.
- **Netlify:** https://app.netlify.com › *Add new site › Import from Git* › pilih repositori ini. `netlify.toml` sudah disiapkan.

### 6. Penggunaan pertama
1. **Segera** buka alamat web yang sudah jadi. Orang pertama yang membuka aplikasi akan membuat akun **Super Admin**, jadi lakukan langkah ini secepatnya.
2. Centang "Isi dengan data contoh" bila ingin mencoba aplikasi dengan data fiktif. Data contoh dan akun contohnya bisa dinonaktifkan nanti di Pengaturan.
3. Buat akun admin kecamatan dan admin sekolah di **Pengaturan › Pengguna & hak akses**.

### Pasang di HP
Buka alamat web di Chrome Android, lalu pilih menu ⋮ › **Tambahkan ke layar utama / Instal aplikasi**.

## Keamanan
- Admin kecamatan hanya bisa membaca dan mengubah personel di kecamatannya, admin sekolah hanya di sekolahnya, dan personel hanya data dirinya sendiri. Aturan ini ditegakkan di database (RLS), bukan hanya di tampilan.
- Super Admin dan Admin Kabupaten dapat menyetujui pendaftaran akun dan data personel dari semua kecamatan. Admin kecamatan hanya dapat menyetujui atau menolak yang berasal dari kecamatannya sendiri, bila diaktifkan di Pengaturan.
- QR kartu hanya berisi token acak. Halaman verifikasi hanya menampilkan data yang diizinkan.
- Berkas SK, surat, dan bukti bayar disimpan di bucket privat `berkas` dan dibuka dengan tautan sementara.
- Lakukan cadangan berkala dari menu **Pengaturan › Cadangan data**. Paket berbayar Supabase juga menyediakan backup otomatis.

## Jika ada kendala
- **"Tidak dapat terhubung ke database"**: periksa `config.js`, dan pastikan `supabase.sql` sudah dijalankan.
- **"Email address is invalid" saat membuat akun**: ganti `emailDomain` di `config.js` dengan domain milik organisasi, misalnya `paskibrakuningan.or.id`.
- **Akun dibuat tetapi tidak bisa masuk**: pastikan "Confirm email" sudah dimatikan (langkah 3).
