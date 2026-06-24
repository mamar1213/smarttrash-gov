# 🗄️ Database Schema — SmartTrash Gov

PostgreSQL 16 + PostGIS 3.4 · EPSG:4326 (WGS84)

---

## Aktifkan PostGIS

```sql
-- Jalankan sekali saat setup awal
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;
```

Via Docker:
```bash
docker compose exec postgres psql -U smarttrash_user -d smarttrash \
  -c "CREATE EXTENSION IF NOT EXISTS postgis;"
```

---

## Diagram Relasi (ERD Ringkas)

```
users
  ├──< waste_reports (reporter_id)
  ├──< collection_routes (petugas_id)
  └──1 user_stats

tps_stations
  ├──< waste_reports (tps_id) [nullable]
  └──< route_tps_stations [pivot] >── collection_routes
```

---

## Tabel: `users`

```sql
CREATE TABLE users (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    email           VARCHAR(255) UNIQUE NOT NULL,
    password        VARCHAR(255) NOT NULL,         -- argon2id
    role            VARCHAR(20) NOT NULL            -- 'warga' | 'petugas' | 'admin'
                    CHECK (role IN ('warga', 'petugas', 'admin')),
    kelurahan       VARCHAR(100),                  -- zona warga/petugas
    kecamatan       VARCHAR(100),
    phone           VARCHAR(20),
    avatar_url      VARCHAR(500),
    last_location   GEOMETRY(Point, 4326),         -- PostGIS: lokasi terakhir
    is_active       BOOLEAN DEFAULT TRUE,
    email_verified_at TIMESTAMPTZ,
    remember_token  VARCHAR(100),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ                    -- soft delete
);

CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_kelurahan ON users(kelurahan);
CREATE INDEX idx_users_location ON users USING GIST(last_location);
```

**Laravel Migration:**
```php
Schema::create('users', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('email')->unique();
    $table->string('password');
    $table->enum('role', ['warga', 'petugas', 'admin'])->default('warga');
    $table->string('kelurahan')->nullable();
    $table->string('kecamatan')->nullable();
    $table->string('phone')->nullable();
    $table->string('avatar_url')->nullable();
    // PostGIS geometry — raw SQL karena Blueprint tidak support geometry
    $table->timestamp('email_verified_at')->nullable();
    $table->rememberToken();
    $table->timestamps();
    $table->softDeletes();
});

// Tambahkan kolom geometry setelah tabel dibuat
DB::statement('ALTER TABLE users ADD COLUMN last_location GEOMETRY(Point, 4326)');
DB::statement('CREATE INDEX idx_users_location ON users USING GIST(last_location)');
```

---

## Tabel: `tps_stations`

Titik Penampungan Sementara — inti dari sistem.

```sql
CREATE TABLE tps_stations (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    code            VARCHAR(20) UNIQUE NOT NULL,   -- mis: TPS-GBG-001
    location        GEOMETRY(Point, 4326) NOT NULL, -- koordinat GPS
    address         TEXT,
    kelurahan       VARCHAR(100),
    kecamatan       VARCHAR(100),
    kapasitas_m3    DECIMAL(8,2),                  -- kapasitas dalam m³
    volume_saat_ini DECIMAL(8,2) DEFAULT 0,
    status          VARCHAR(20) DEFAULT 'normal'
                    CHECK (status IN ('kosong', 'normal', 'penuh', 'overflow', 'nonaktif')),
    jenis_sampah    VARCHAR[] DEFAULT '{"organik","anorganik"}', -- array PostgreSQL
    jadwal_angkut   JSONB,                         -- {"senin": "07:00", "kamis": "07:00"}
    foto_url        VARCHAR(500),
    is_active       BOOLEAN DEFAULT TRUE,
    last_updated_by BIGINT REFERENCES users(id),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tps_location ON tps_stations USING GIST(location);
CREATE INDEX idx_tps_status ON tps_stations(status);
CREATE INDEX idx_tps_kecamatan ON tps_stations(kecamatan);
```

**Seeder Data Nyata Surabaya:**
```php
// database/seeders/TpsStationSeeder.php
$tpsData = [
    [
        'name'      => 'TPS Bratang',
        'code'      => 'TPS-GBG-001',
        'lat'       => -7.2932,
        'lng'       => 112.7508,
        'kelurahan' => 'Ngagelrejo',
        'kecamatan' => 'Wonokromo',
        'status'    => 'normal',
    ],
    [
        'name'      => 'TPS Menur',
        'code'      => 'TPS-SKL-001',
        'lat'       => -7.2821,
        'lng'       => 112.7612,
        'kelurahan' => 'Menur Pumpungan',
        'kecamatan' => 'Sukolilo',
        'status'    => 'penuh',
    ],
    [
        'name'      => 'TPS Keputih',
        'code'      => 'TPS-SKL-002',
        'lat'       => -7.2947,
        'lng'       => 112.7938,
        'kelurahan' => 'Keputih',
        'kecamatan' => 'Sukolilo',
        'status'    => 'normal',
    ],
];

foreach ($tpsData as $data) {
    DB::statement("
        INSERT INTO tps_stations (name, code, location, kelurahan, kecamatan, status)
        VALUES (?, ?, ST_SetSRID(ST_MakePoint(?, ?), 4326), ?, ?, ?)
    ", [$data['name'], $data['code'], $data['lng'], $data['lat'],
        $data['kelurahan'], $data['kecamatan'], $data['status']]);
}
```

---

## Tabel: `waste_reports`

Laporan sampah liar dari warga.

```sql
CREATE TABLE waste_reports (
    id              BIGSERIAL PRIMARY KEY,
    reporter_id     BIGINT NOT NULL REFERENCES users(id),
    tps_id          BIGINT REFERENCES tps_stations(id),  -- nullable: bisa di luar TPS
    location        GEOMETRY(Point, 4326) NOT NULL,
    address_detail  TEXT,
    kategori        VARCHAR(20) NOT NULL
                    CHECK (kategori IN ('organik', 'anorganik', 'b3', 'campuran')),
    deskripsi       TEXT,
    foto_urls       TEXT[] DEFAULT '{}',               -- array URL foto
    status          VARCHAR(20) DEFAULT 'submitted'
                    CHECK (status IN ('submitted', 'verified', 'in_progress', 'resolved', 'rejected')),
    priority        SMALLINT DEFAULT 2                 -- 1=rendah, 2=normal, 3=tinggi, 4=darurat
                    CHECK (priority BETWEEN 1 AND 4),
    verified_by     BIGINT REFERENCES users(id),       -- petugas yang verifikasi
    resolved_by     BIGINT REFERENCES users(id),
    verified_at     TIMESTAMPTZ,
    resolved_at     TIMESTAMPTZ,
    poin_diberikan  INTEGER DEFAULT 0,
    audit_log       JSONB DEFAULT '[]',                -- riwayat perubahan status
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reports_location ON waste_reports USING GIST(location);
CREATE INDEX idx_reports_status ON waste_reports(status);
CREATE INDEX idx_reports_reporter ON waste_reports(reporter_id);
CREATE INDEX idx_reports_created ON waste_reports(created_at DESC);
CREATE INDEX idx_reports_audit ON waste_reports USING GIN(audit_log);
```

---

## Tabel: `collection_routes`

Rute harian petugas yang dihasilkan OSRM.

```sql
CREATE TABLE collection_routes (
    id              BIGSERIAL PRIMARY KEY,
    petugas_id      BIGINT NOT NULL REFERENCES users(id),
    tanggal         DATE NOT NULL,
    status          VARCHAR(20) DEFAULT 'pending'
                    CHECK (status IN ('pending', 'active', 'completed', 'cancelled')),
    tps_sequence    JSONB NOT NULL,    -- [{tps_id, urutan, status, tiba_at}]
    route_geometry  GEOMETRY(LineString, 4326),  -- polyline rute dari OSRM
    total_distance_m INTEGER,
    estimasi_durasi  INTEGER,          -- dalam menit
    engine_used     VARCHAR(20),       -- 'osrm' | 'ors' | 'nearest_neighbor'
    started_at      TIMESTAMPTZ,
    completed_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(petugas_id, tanggal)        -- satu rute per petugas per hari
);

CREATE INDEX idx_routes_petugas ON collection_routes(petugas_id, tanggal);
CREATE INDEX idx_routes_geometry ON collection_routes USING GIST(route_geometry);
CREATE INDEX idx_routes_sequence ON collection_routes USING GIN(tps_sequence);
```

---

## Tabel: `user_stats` (Gamifikasi)

```sql
CREATE TABLE user_stats (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT UNIQUE NOT NULL REFERENCES users(id),
    total_poin      INTEGER DEFAULT 0,
    laporan_dibuat  INTEGER DEFAULT 0,
    laporan_verified INTEGER DEFAULT 0,
    kuis_selesai    INTEGER DEFAULT 0,
    badge_ids       INTEGER[] DEFAULT '{}',
    rank_kelurahan  INTEGER,
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE point_transactions (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES users(id),
    poin        INTEGER NOT NULL,              -- positif atau negatif
    tipe        VARCHAR(50) NOT NULL,          -- 'laporan_submit', 'laporan_verified', 'kuis'
    referensi_id BIGINT,                      -- ID laporan/kuis yang memicu
    keterangan  TEXT,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Query PostGIS yang Umum Digunakan

```sql
-- TPS dalam radius 2km dari lokasi warga
SELECT id, name, status,
       ST_Distance(location::geography, ST_MakePoint(112.75, -7.29)::geography) AS jarak_meter
FROM tps_stations
WHERE ST_DWithin(
    location::geography,
    ST_MakePoint(112.75, -7.29)::geography,  -- (longitude, latitude)
    2000                                      -- radius dalam meter
)
AND is_active = TRUE
ORDER BY jarak_meter;

-- TPS yang penuh, diurutkan dari yang paling berat
SELECT id, name, kecamatan,
       (volume_saat_ini / kapasitas_m3 * 100) AS persen_penuh
FROM tps_stations
WHERE status IN ('penuh', 'overflow')
ORDER BY persen_penuh DESC;

-- Laporan dalam bounding box kecamatan (untuk heatmap)
SELECT ST_X(location) AS lng, ST_Y(location) AS lat, kategori, status
FROM waste_reports
WHERE ST_Within(
    location,
    ST_MakeEnvelope(112.70, -7.35, 112.80, -7.25, 4326)  -- bbox Surabaya tengah
);
```

---

## Eloquent Model dengan Spatial Scope

```php
// app/Models/TpsStation.php
class TpsStation extends Model
{
    protected $casts = [
        'jadwal_angkut' => 'array',
        'jenis_sampah'  => 'array',
    ];

    // Scope: TPS dalam radius X meter
    public function scopeDekatDengan(Builder $query, float $lat, float $lng, int $radiusM = 2000): Builder
    {
        return $query->whereRaw(
            'ST_DWithin(location::geography, ST_MakePoint(?, ?)::geography, ?)',
            [$lng, $lat, $radiusM]
        )->selectRaw(
            '*, ST_Distance(location::geography, ST_MakePoint(?, ?)::geography) AS jarak_meter',
            [$lng, $lat]
        )->orderBy('jarak_meter');
    }

    // Scope: Hanya yang statusnya butuh diangkut
    public function scopeButuhAngkut(Builder $query): Builder
    {
        return $query->whereIn('status', ['penuh', 'overflow']);
    }

    // Accessor: Koordinat sebagai array [lat, lng]
    public function getKoordinatAttribute(): array
    {
        // Parse dari PostGIS format
        $result = DB::selectOne(
            'SELECT ST_X(location) as lng, ST_Y(location) as lat FROM tps_stations WHERE id = ?',
            [$this->id]
        );
        return [$result->lat, $result->lng];
    }
}
```
