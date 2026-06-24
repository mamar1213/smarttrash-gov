# BRIEF PROYEK — SmartTrash Gov
### (Gunakan file ini sebagai konteks di Claude website untuk keperluan laporan, banner, promosi, dll.)

---

## Identitas Proyek

- **Nama Produk:** SmartTrash Gov
- **Tagline:** *Kelola Sampah Kota, Cerdas Bersama Teknologi*
- **Jenis:** Platform Manajemen Sampah Perkotaan Berbasis Web
- **Konteks:** Tugas Technopreneurship — Universitas Tujuh Belas Agustus 1945 Surabaya (UNTAG)
- **Pengembang:** Ahmad Ammar (ahmadammar@untag-sby.ac.id)
- **Lokasi Fokus:** Kota Surabaya, Jawa Timur

---

## Latar Belakang & Masalah

Kota Surabaya menghasilkan sekitar **1.600 ton sampah per hari**. Masalah utama yang dihadapi:

1. **TPS (Tempat Pembuangan Sementara) sering menumpuk** tanpa diketahui petugas mana yang perlu didahulukan
2. **Petugas kebersihan tidak punya rute optimal** — banyak waktu & BBM terbuang karena urutan angkut tidak efisien
3. **Warga tidak punya saluran resmi** untuk melaporkan tumpukan sampah liar secara digital
4. **Dinas Lingkungan Hidup (DLH)** tidak memiliki dashboard real-time untuk memantau kondisi seluruh TPS
5. **Minimnya edukasi pemilahan sampah** — warga belum paham perbedaan organik, anorganik, dan B3

---

## Solusi: SmartTrash Gov

Platform web terpadu dengan **3 portal berbeda** sesuai peran pengguna:

### Portal Warga
- Lihat peta interaktif semua TPS di Surabaya beserta status kapasitasnya (hijau/kuning/merah)
- Laporkan tumpukan sampah liar dengan foto dan koordinat GPS
- Akses modul edukasi pemilahan sampah (Organik, Anorganik, B3)
- Ikuti kuis dan dapatkan poin/badge (sistem gamifikasi)
- Pantau status laporan yang sudah dikirim

### Portal Petugas Kebersihan
- Terima rute angkut harian yang sudah dioptimalkan secara otomatis oleh sistem (algoritma TSP)
- Lihat rute di peta dengan jalur visual (polyline)
- Update status TPS saat tiba di lokasi (cukup tap tombol)
- Laporkan hambatan jalan atau TPS yang tidak bisa diakses

### Dashboard Admin DLH (Dinas Lingkungan Hidup)
- Pantau semua TPS Surabaya secara real-time (update otomatis tanpa refresh)
- Verifikasi laporan warga dan teruskan ke petugas
- Lihat statistik: volume sampah per kecamatan, heatmap laporan, tren mingguan
- Manajemen data TPS (tambah, edit, nonaktifkan)
- Export laporan ke PDF dan Excel

---

## Nilai Inovasi (USP)

| Keunggulan | Penjelasan |
|---|---|
| **Open-source 100%** | Tidak ada biaya langganan API (Google Maps, routing berbayar) — semuanya self-hosted |
| **Peta berbasis OSM** | Menggunakan OpenStreetMap, tile gratis, tidak perlu API key |
| **Route optimization otomatis** | Mesin OSRM (self-hosted) menghitung rute TSP terbaik, menghemat BBM & waktu petugas |
| **Real-time tanpa refresh** | WebSocket (Soketi) → admin lihat perubahan status TPS seketika |
| **Gamifikasi warga** | Sistem poin dan badge mendorong partisipasi aktif pelaporan |
| **Data spasial akurat** | PostGIS untuk query berbasis jarak (radius, polygon wilayah) |

---

## Target Pengguna

| Segmen | Deskripsi |
|---|---|
| **Warga Surabaya** | Pengguna akhir yang melaporkan dan mengakses informasi TPS |
| **Petugas Kebersihan DLH** | ~500+ petugas lapangan yang mengangkut sampah harian |
| **Admin DLH Surabaya** | Tim Dinas Lingkungan Hidup yang monitor dan koordinasi |
| **Pemerintah Kota** | Pemangku kebijakan yang butuh data berbasis fakta lapangan |

---

## Model Bisnis & Keberlanjutan

- **Fase awal:** Gratis / subsidi pemerintah kota (program smart city)
- **Jangka menengah:** Lisensi SaaS ke pemkot lain di Indonesia yang ingin adopsi sistem ini
- **Jangka panjang:** White-label untuk kota-kota lain (Sidoarjo, Gresik, Malang, dll.)
- **Penghematan nyata:** Rute optimal → hemat BBM petugas, kurangi OT lembur, efisiensi armada angkut

---

## Teknologi yang Digunakan

| Komponen | Teknologi |
|---|---|
| Backend | Laravel 13 (PHP), framework terpopuler di Indonesia |
| Frontend | React 19 + TypeScript (antarmuka modern & responsif) |
| Database | PostgreSQL + PostGIS (data lokasi & spasial) |
| Peta | Leaflet.js + OpenStreetMap (gratis, tanpa API key) |
| Route Engine | OSRM — Open Source Routing Machine (self-hosted) |
| Real-time | Soketi WebSocket (self-hosted) |
| Cache | Redis |
| Infrastruktur | Docker (bisa deploy di server manapun) |

**Filosofi:** Seluruh teknologi yang digunakan adalah open-source dan gratis. Zero biaya infrastruktur berulang.

---

## Fitur Unggulan untuk Presentasi

1. **Peta TPS Interaktif** — marker berwarna real-time, klik untuk detail kapasitas
2. **Laporan Sampah dengan GPS** — warga foto + pin lokasi, langsung masuk DB admin
3. **Rute Optimal Petugas** — dari 10 TPS acak, sistem urutkan mana yang paling efisien
4. **Dashboard Real-time Admin** — status berubah otomatis saat petugas update di lapangan
5. **Kuis Edukasi Sampah** — gamifikasi dengan poin dan leaderboard per kelurahan

---

## Potensi Dampak Sosial

- Kurangi sampah menumpuk di jalan karena TPS penuh tidak terpantau
- Efisiensi operasional petugas DLH (estimasi hemat 20–30% BBM dari rute optimal)
- Tingkatkan kesadaran pemilahan sampah warga melalui edukasi gamifikasi
- Sediakan data berbasis fakta untuk kebijakan pengelolaan sampah kota
- Bisa dikembangkan untuk integrasi bank sampah dan daur ulang

---

## Status Pengembangan Saat Ini

- ✅ Infrastruktur Docker & Database PostgreSQL+PostGIS sudah berjalan
- ✅ Migrasi database (tabel TPS, laporan, rute, user) sudah selesai
- 🔄 Sedang: Eloquent Models + Data Seeder (data TPS Surabaya nyata)
- ⬜ Berikutnya: Autentikasi multi-role → Peta TPS → Portal Warga → Dashboard Petugas → Dashboard Admin

---

## Cara Menggunakan Brief Ini di Claude Website

Salin seluruh isi file ini, lalu paste di awal chat Claude website dengan instruksi seperti:

> "Ini adalah brief proyek SmartTrash Gov yang saya kembangkan untuk tugas technopreneurship. Tolong bantu saya membuat [laporan / banner / pitch deck / business canvas / materi promosi / dll.]"

Claude website akan memahami konteks proyek dan bisa membantu untuk kebutuhan non-teknis.
