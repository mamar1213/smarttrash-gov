# 🏗️ Arsitektur Sistem — SmartTrash Gov

---

## Gambaran Besar

```
┌─────────────────────────────────────────────────────────────────┐
│                         Browser / Client                         │
│                    React 19 + TypeScript + Vite                  │
│              Leaflet.js (Peta)  |  Inertia.js (SPA)             │
└──────────────────────┬──────────────────────────────────────────┘
                       │ HTTP / WebSocket
┌──────────────────────▼──────────────────────────────────────────┐
│                      Nginx (Port 8080)                           │
└──────────────────────┬──────────────────────────────────────────┘
                       │ FastCGI
┌──────────────────────▼──────────────────────────────────────────┐
│                   Laravel 12 (PHP-FPM)                           │
│  ┌─────────────┐  ┌────────────────┐  ┌───────────────────────┐ │
│  │   Routes    │  │  Controllers   │  │      Services         │ │
│  │  web.php    │  │  Warga/Petugas │  │  RouteOptimization    │ │
│  │             │  │  Admin/Auth    │  │  WasteReport          │ │
│  └─────────────┘  └────────────────┘  └───────────────────────┘ │
│  ┌─────────────┐  ┌────────────────┐  ┌───────────────────────┐ │
│  │   Models    │  │   Policies     │  │      Jobs / Queue     │ │
│  │  User/TPS   │  │  Gate + Auth   │  │  ProcessPhotoUpload   │ │
│  │  Report     │  │                │  │  SendNotification     │ │
│  └─────────────┘  └────────────────┘  └───────────────────────┘ │
└───────────┬──────────────────┬────────────────┬─────────────────┘
            │                  │                │
┌───────────▼──┐  ┌────────────▼──┐  ┌──────────▼───────────────┐
│  PostgreSQL  │  │    Redis       │  │        Soketi             │
│  + PostGIS   │  │  Queue+Cache  │  │      WebSocket            │
│  Port: 5433  │  │  Port: 6380   │  │      Port: 6001           │
└──────────────┘  └───────────────┘  └──────────────────────────┘
                                                │
┌──────────────────────────────────────────────▼──────────────────┐
│                    OSRM Route Engine (Port: 5000)                │
│              Data: OpenStreetMap Jawa Timur (.osrm)              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Pola Inertia.js (Cara Kerja)

Tidak ada REST API terpisah. Laravel controller langsung return view React:

```php
// Laravel Controller
class TpsController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Warga/PetaTps', [
            'tpsPoints' => TpsStation::aktif()->get(),
            'userLocation' => auth()->user()->last_location,
        ]);
    }
}
```

```tsx
// React Component (menerima props dari controller)
export default function PetaTps({ tpsPoints, userLocation }: Props) {
    return <MapContainer center={userLocation}>
        {tpsPoints.map(tps => <Marker position={tps.coordinates} />)}
    </MapContainer>
}
```

**Alur request:**
1. Browser request → Nginx → Laravel Router
2. Controller query database → format data → `Inertia::render()`
3. Inertia inject data sebagai props ke React component
4. React render UI dengan data tersebut
5. Navigasi berikutnya: Inertia intercept, fetch JSON diff saja (SPA behavior)

---

## Folder Structure Laravel

```
smarttrash-gov/                         ← Root project Laravel
│
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Auth/
│   │   │   │   └── LoginController.php
│   │   │   ├── Warga/
│   │   │   │   ├── DashboardController.php
│   │   │   │   ├── LaporanController.php
│   │   │   │   └── KuisController.php
│   │   │   ├── Petugas/
│   │   │   │   ├── DashboardController.php
│   │   │   │   ├── RuteController.php
│   │   │   │   └── StatusTpsController.php
│   │   │   └── Admin/
│   │   │       ├── DashboardController.php
│   │   │       ├── TpsController.php
│   │   │       ├── PetugasController.php
│   │   │       └── LaporanController.php
│   │   ├── Middleware/
│   │   │   └── CheckRole.php           ← Cek role warga/petugas/admin
│   │   └── Requests/
│   │       ├── StoreLaporanRequest.php
│   │       └── UpdateTpsRequest.php
│   │
│   ├── Models/
│   │   ├── User.php                    ← dengan role, last_location
│   │   ├── TpsStation.php              ← PostGIS geometry
│   │   ├── WasteReport.php             ← Laporan warga
│   │   ├── CollectionRoute.php         ← Rute harian petugas
│   │   └── UserStats.php              ← Gamifikasi poin
│   │
│   └── Services/
│       ├── RouteOptimizationService.php  ← OSRM → ORS → NearestNeighbor
│       └── WasteReportService.php
│
├── database/
│   ├── migrations/
│   │   ├── 0001_create_users_table.php
│   │   ├── 0002_create_tps_stations_table.php    ← PostGIS geometry
│   │   ├── 0003_create_waste_reports_table.php
│   │   ├── 0004_create_collection_routes_table.php
│   │   └── 0005_create_user_stats_table.php
│   └── seeders/
│       ├── DatabaseSeeder.php
│       ├── TpsStationSeeder.php        ← Data TPS Surabaya nyata
│       └── UserSeeder.php              ← User demo 3 role
│
├── resources/
│   ├── js/                             ← React + TypeScript
│   │   ├── app.tsx                     ← Inertia bootstrap
│   │   ├── types/
│   │   │   ├── index.d.ts              ← Global types
│   │   │   └── models.ts               ← TPS, Report, User interfaces
│   │   ├── components/
│   │   │   ├── ui/                     ← Button, Card, Badge, dll
│   │   │   ├── maps/
│   │   │   │   ├── TpsMap.tsx          ← react-leaflet map
│   │   │   │   └── RoutePolyline.tsx   ← Visualisasi rute OSRM
│   │   │   └── shared/
│   │   │       ├── Navbar.tsx
│   │   │       └── Sidebar.tsx
│   │   └── pages/
│   │       ├── Auth/
│   │       │   └── Login.tsx
│   │       ├── Warga/
│   │       │   ├── Dashboard.tsx       ← Port dari EduGuide.tsx
│   │       │   ├── PetaTps.tsx
│   │       │   ├── Laporan.tsx
│   │       │   └── Kuis.tsx
│   │       ├── Petugas/
│   │       │   ├── Dashboard.tsx       ← Port dari CrewDashboard.tsx
│   │       │   └── Rute.tsx
│   │       └── Admin/
│   │           ├── Dashboard.tsx       ← Port dari AdminDashboard.tsx
│   │           ├── TpsManagement.tsx
│   │           └── Analytics.tsx
│   │
│   └── views/
│       └── app.blade.php               ← Shell HTML Inertia (satu file saja)
│
├── routes/
│   └── web.php                         ← Semua route Laravel
│
├── docker-compose.yml
├── .docker/
│   ├── php/Dockerfile
│   └── nginx/default.conf
└── .env
```

---

## Alur Data Per Role

### Warga → Lapor Sampah

```
Warga klik "Lapor" 
  → LaporanController@store
  → ValidasiRequest (foto, koordinat, kategori)
  → WasteReportService::create()
    → Simpan ke tabel waste_reports (PostGIS point)
    → Dispatch Job: ProcessPhotoUpload
    → Dispatch Event: NewReportCreated
      → Soketi broadcast ke Admin dashboard
  → Redirect ke Warga/Dashboard + poin +10
```

### Petugas → Ambil Rute Optimal

```
Petugas buka dashboard pagi
  → RuteController@today
  → Query TPS status "penuh" dalam zona petugas (ST_DWithin)
  → RouteOptimizationService::optimize(tps_list)
    → Coba OSRM: POST http://osrm:5000/trip/v1/driving/{coordinates}
    → Fallback ORS jika OSRM gagal
    → Fallback NearestNeighbor jika keduanya gagal
  → Return urutan TPS + polyline koordinat
  → Inertia render Petugas/Rute.tsx dengan props rute
  → Leaflet tampilkan polyline rute di peta
```

### Admin → Monitor Real-time

```
Admin buka Dashboard
  → AdminDashboard load data: laporan hari ini, TPS penuh, petugas aktif
  → JavaScript subscribe ke Soketi channel: "admin.updates"
  → Saat Petugas tap "Tiba di Lokasi":
    → StatusTpsController@update → status TPS berubah
    → Broadcast TpsStatusUpdated event
    → Admin dashboard update marker peta otomatis (tanpa refresh)
```

---

## Route Web (web.php)

```php
// Auth
Route::get('/login', [LoginController::class, 'show'])->name('login');
Route::post('/login', [LoginController::class, 'store']);
Route::post('/logout', [LoginController::class, 'destroy']);

// Warga (role: warga)
Route::middleware(['auth', 'role:warga'])->prefix('warga')->group(function () {
    Route::get('/', [Warga\DashboardController::class, 'index']);
    Route::get('/peta', [Warga\DashboardController::class, 'peta']);
    Route::resource('laporan', Warga\LaporanController::class);
    Route::resource('kuis', Warga\KuisController::class);
});

// Petugas (role: petugas)
Route::middleware(['auth', 'role:petugas'])->prefix('petugas')->group(function () {
    Route::get('/', [Petugas\DashboardController::class, 'index']);
    Route::get('/rute', [Petugas\RuteController::class, 'today']);
    Route::patch('/tps/{tps}/status', [Petugas\StatusTpsController::class, 'update']);
});

// Admin DLH (role: admin)
Route::middleware(['auth', 'role:admin'])->prefix('admin')->group(function () {
    Route::get('/', [Admin\DashboardController::class, 'index']);
    Route::resource('tps', Admin\TpsController::class);
    Route::resource('petugas', Admin\PetugasController::class);
    Route::get('/analytics', [Admin\DashboardController::class, 'analytics']);
});
```
