# 📡 API Reference — SmartTrash Gov

> SmartTrash menggunakan **Inertia.js** — bukan REST API murni.  
> Controller return `Inertia::render()` untuk page request, dan `redirect()` / JSON untuk form submission.  
> Endpoint di bawah ini adalah route Laravel `web.php`.

---

## Auth

### `GET /login`
Tampilkan halaman login.  
**Inertia render:** `Auth/Login`

### `POST /login`
Proses login.

**Request body:**
```json
{
  "email": "warga@example.com",
  "password": "password123"
}
```

**Response (success):** Redirect ke `/warga`, `/petugas`, atau `/admin` sesuai role.  
**Response (gagal):** Redirect back dengan error `email` di Inertia shared errors.

### `POST /logout`
Logout dan destroy session.  
**Response:** Redirect ke `/login`.

---

## Warga — `/warga/*`

> Semua route memerlukan: `auth` middleware + `role:warga`

### `GET /warga`
Dashboard warga: statistik poin, laporan terbaru, notifikasi.  
**Inertia render:** `Warga/Dashboard`  
**Props:**
```ts
{
  user: User,
  stats: { total_poin: number, laporan_dibuat: number, laporan_verified: number },
  laporan_terbaru: WasteReport[],   // 5 terbaru
}
```

### `GET /warga/peta`
Peta TPS interaktif.  
**Inertia render:** `Warga/PetaTps`  
**Props:**
```ts
{
  tps_stations: TpsStation[],       // semua TPS aktif dengan koordinat
  user_kelurahan: string,
}
```

**Query params opsional:**
- `?lat=-7.29&lng=112.75&radius=2000` → filter TPS dalam radius (meter)

### `GET /warga/laporan`
Daftar laporan yang dibuat warga ini.  
**Inertia render:** `Warga/Laporan/Index`  
**Props:**
```ts
{
  laporan: PaginatedData<WasteReport>,  // 10 per halaman
  filter: { status?: string }
}
```

### `GET /warga/laporan/create`
Form buat laporan baru.  
**Inertia render:** `Warga/Laporan/Create`

### `POST /warga/laporan`
Submit laporan baru.

**Request (multipart/form-data):**
```
kategori:      organik | anorganik | b3 | campuran
deskripsi:     string (opsional)
latitude:      float  (dari browser geolocation)
longitude:     float
foto[]:        file[] (maks 3 foto, maks 5MB/foto, jpeg/png/webp)
```

**Response (success):** Redirect ke `/warga/laporan` + flash message + poin +10  
**Response (validasi gagal):** Redirect back dengan errors

### `GET /warga/laporan/{id}`
Detail satu laporan.  
**Inertia render:** `Warga/Laporan/Show`

### `GET /warga/kuis`
Daftar modul kuis edukasi.  
**Inertia render:** `Warga/Kuis/Index`  
**Props:**
```ts
{
  modul: QuizModule[],   // organik, anorganik, b3
  progress: { [modul_id: number]: { selesai: boolean, skor: number } }
}
```

### `POST /warga/kuis/{modul}/jawab`
Submit jawaban kuis.

**Request:**
```json
{
  "jawaban": { "1": "b", "2": "c", "3": "a" }
}
```

**Response:**
```json
{
  "skor": 80,
  "lulus": true,
  "poin_didapat": 5,
  "jawaban_benar": { "1": "b", "2": "a", "3": "a" }
}
```

---

## Petugas — `/petugas/*`

> Semua route memerlukan: `auth` middleware + `role:petugas`

### `GET /petugas`
Dashboard petugas: rute hari ini, TPS yang perlu dikunjungi.  
**Inertia render:** `Petugas/Dashboard`  
**Props:**
```ts
{
  user: User,
  rute_hari_ini: CollectionRoute | null,
  tps_selesai: number,
  tps_total: number,
  laporan_masuk: number,   // laporan di zona petugas ini
}
```

### `GET /petugas/rute`
Rute optimal hari ini via OSRM.  
**Inertia render:** `Petugas/Rute`  
**Props:**
```ts
{
  rute: CollectionRoute,
  tps_sequence: TpsWithStatus[],    // urutan TPS hari ini
  polyline: [number, number][],     // koordinat untuk Leaflet
  engine_used: 'osrm' | 'ors' | 'nearest_neighbor',
  total_distance_km: number,
  estimasi_menit: number,
}
```

### `POST /petugas/rute/generate`
Generate rute baru untuk hari ini (panggil OSRM).

**Response:** Redirect ke `/petugas/rute` dengan rute yang baru di-generate.

### `PATCH /petugas/tps/{id}/status`
Update status TPS setelah petugas tiba di lokasi.

**Request:**
```json
{
  "status": "selesai",
  "catatan": "Sampah sudah diangkut semua",
  "latitude": -7.2821,
  "longitude": 112.7612
}
```

**Response:** JSON `{ success: true, tps: TpsStation }`  
**Side effect:** Broadcast event `TpsStatusUpdated` ke Soketi channel `admin.updates`

### `POST /petugas/hambatan`
Laporkan hambatan di lapangan.

**Request:**
```json
{
  "tps_id": 5,
  "jenis": "jalan_ditutup | tps_tidak_akses | armada_rusak | lainnya",
  "deskripsi": "Jalan Menur ditutup karena galian kabel",
  "latitude": -7.282,
  "longitude": 112.761
}
```

---

## Admin DLH — `/admin/*`

> Semua route memerlukan: `auth` middleware + `role:admin`

### `GET /admin`
Dashboard admin: ringkasan kota.  
**Inertia render:** `Admin/Dashboard`  
**Props:**
```ts
{
  stats: {
    laporan_hari_ini: number,
    tps_penuh: number,
    petugas_aktif: number,
    laporan_selesai: number,
  },
  tps_stations: TpsStation[],         // semua TPS untuk peta
  laporan_terbaru: WasteReport[],     // 10 terbaru belum diverifikasi
  petugas_aktif: User[],
}
```

### `GET /admin/tps`
Manajemen TPS.  
**Inertia render:** `Admin/Tps/Index`

### `POST /admin/tps`
Tambah TPS baru.

**Request:**
```json
{
  "name": "TPS Manyar",
  "code": "TPS-GBG-002",
  "latitude": -7.2756,
  "longitude": 112.7434,
  "kelurahan": "Manyar Sabrangan",
  "kecamatan": "Gubeng",
  "kapasitas_m3": 12.5,
  "jadwal_angkut": { "senin": "07:00", "kamis": "07:00" }
}
```

### `PATCH /admin/tps/{id}`
Update data atau status TPS.

### `DELETE /admin/tps/{id}`
Nonaktifkan TPS (soft delete).

### `GET /admin/laporan`
Semua laporan dengan filter.  
**Query params:** `?status=submitted&kecamatan=Sukolilo&dari=2025-01-01&sampai=2025-01-31`

### `PATCH /admin/laporan/{id}/verifikasi`
Verifikasi laporan warga.

**Request:**
```json
{
  "status": "verified",
  "catatan": "Lokasi dikonfirmasi, akan ditindaklanjuti"
}
```

**Side effect:** Poin warga +20, notifikasi email ke warga.

### `GET /admin/analytics`
Data analitik untuk chart.  
**Inertia render:** `Admin/Analytics`  
**Props:**
```ts
{
  volume_harian: { tanggal: string, organik: number, anorganik: number, b3: number }[],
  laporan_per_kecamatan: { kecamatan: string, total: number }[],
  kinerja_petugas: { nama: string, tps_selesai: number, rata_waktu: number }[],
  heatmap_data: { lat: number, lng: number, berat: number }[],   // untuk Leaflet.heat
}
```

### `GET /admin/analytics/export`
Export laporan ke PDF atau Excel.  
**Query params:** `?format=pdf|excel&dari=2025-01-01&sampai=2025-01-31`  
**Response:** File download

---

## TypeScript Type Definitions

```ts
// resources/js/types/models.ts

interface User {
  id: number;
  name: string;
  email: string;
  role: 'warga' | 'petugas' | 'admin';
  kelurahan?: string;
  kecamatan?: string;
  avatar_url?: string;
}

interface TpsStation {
  id: number;
  name: string;
  code: string;
  latitude: number;
  longitude: number;
  kelurahan: string;
  kecamatan: string;
  status: 'kosong' | 'normal' | 'penuh' | 'overflow' | 'nonaktif';
  kapasitas_m3: number;
  volume_saat_ini: number;
  jadwal_angkut: Record<string, string>;
  jarak_meter?: number;           // diisi jika query dekatDengan
}

interface WasteReport {
  id: number;
  reporter_id: number;
  reporter: User;
  tps_id?: number;
  tps?: TpsStation;
  latitude: number;
  longitude: number;
  address_detail?: string;
  kategori: 'organik' | 'anorganik' | 'b3' | 'campuran';
  deskripsi?: string;
  foto_urls: string[];
  status: 'submitted' | 'verified' | 'in_progress' | 'resolved' | 'rejected';
  priority: 1 | 2 | 3 | 4;
  poin_diberikan: number;
  created_at: string;
}

interface CollectionRoute {
  id: number;
  petugas_id: number;
  tanggal: string;
  status: 'pending' | 'active' | 'completed' | 'cancelled';
  tps_sequence: {
    tps_id: number;
    urutan: number;
    status: 'pending' | 'selesai' | 'skip';
    tiba_at?: string;
  }[];
  total_distance_m: number;
  estimasi_durasi: number;
  engine_used: 'osrm' | 'ors' | 'nearest_neighbor';
}

interface PaginatedData<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}
```
