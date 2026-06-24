# 🐳 Docker Setup Guide — SmartTrash Gov

Panduan ini akan membantu kamu menjalankan SmartTrash Gov menggunakan Docker di laptop yang sudah terinstall XAMPP. **XAMPP tidak perlu dimatikan.**

---

## Prasyarat

| Software | Versi Minimum | Download |
|---|---|---|
| Docker Desktop | 4.x | https://www.docker.com/products/docker-desktop |
| Git | 2.x | https://git-scm.com |
| Composer | 2.x | https://getcomposer.org |
| Node.js | 20 LTS | https://nodejs.org |

> **Catatan:** Kamu tidak perlu install PHP, PostgreSQL, atau Redis secara lokal — semua berjalan di dalam Docker.

---

## Kenapa Docker? (Bukan langsung pakai XAMPP)

| Aspek | XAMPP | Docker (SmartTrash) |
|---|---|---|
| Database | MySQL | **PostgreSQL + PostGIS** (tidak ada di XAMPP) |
| Port | 80, 3306 | **8080, 5433** (tidak bentrok) |
| OSRM | ❌ Tidak ada | ✅ Container terpisah |
| Soketi | ❌ Tidak ada | ✅ Container terpisah |
| Isolasi environment | ❌ Global | ✅ Per project |

---

## Peta Port (XAMPP-Safe)

```
XAMPP yang berjalan:          Docker SmartTrash:
┌─────────────────┐           ┌──────────────────────┐
│ Apache  → :80   │           │ Nginx    → :8080      │
│ MySQL   → :3306 │           │ Postgres → :5433      │
│                 │           │ Redis    → :6380      │
│                 │           │ Soketi   → :6001      │
│                 │           │ OSRM     → :5000      │
└─────────────────┘           └──────────────────────┘
        ↑                               ↑
  Tidak ada konflik port!         Semua aman
```

---

## Struktur File Docker

```
smarttrash-gov/                 ← root project Laravel
├── docker-compose.yml
├── .docker/
│   ├── php/
│   │   └── Dockerfile          ← PHP 8.2 + ekstensi
│   └── nginx/
│       └── default.conf        ← Konfigurasi Nginx
└── .env                        ← Variabel environment
```

---

## File Konfigurasi Docker

### `docker-compose.yml`

```yaml
services:

  # ─── Laravel Application ────────────────────────────────
  app:
    build:
      context: .
      dockerfile: .docker/php/Dockerfile
    container_name: smarttrash_app
    restart: unless-stopped
    working_dir: /var/www
    volumes:
      - .:/var/www
      - /var/www/vendor
      - /var/www/node_modules
    environment:
      - APP_ENV=local
    networks:
      - smarttrash_net
    depends_on:
      - postgres
      - redis

  # ─── Nginx Web Server ────────────────────────────────────
  nginx:
    image: nginx:alpine
    container_name: smarttrash_nginx
    restart: unless-stopped
    ports:
      - "8080:80"              # ← Akses di localhost:8080 (bukan 80, aman untuk XAMPP)
    volumes:
      - .:/var/www
      - ./.docker/nginx/default.conf:/etc/nginx/conf.d/default.conf
    networks:
      - smarttrash_net
    depends_on:
      - app

  # ─── PostgreSQL + PostGIS ────────────────────────────────
  postgres:
    image: postgis/postgis:16-3.4
    container_name: smarttrash_postgres
    restart: unless-stopped
    ports:
      - "5433:5432"            # ← Port host 5433 (bukan 5432, hindari konflik jika ada PG lokal)
    environment:
      POSTGRES_DB: smarttrash
      POSTGRES_USER: smarttrash_user
      POSTGRES_PASSWORD: smarttrash_secret
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - smarttrash_net

  # ─── Redis (Queue + Cache) ───────────────────────────────
  redis:
    image: redis:7-alpine
    container_name: smarttrash_redis
    restart: unless-stopped
    ports:
      - "6380:6379"            # ← Port host 6380
    volumes:
      - redis_data:/data
    networks:
      - smarttrash_net

  # ─── Soketi (WebSocket) ──────────────────────────────────
  soketi:
    image: quay.io/soketi/soketi:latest-16-alpine
    container_name: smarttrash_soketi
    restart: unless-stopped
    ports:
      - "6001:6001"
      - "9601:9601"            # ← Soketi metrics
    environment:
      SOKETI_DEBUG: "1"
      SOKETI_DEFAULT_APP_ID: smarttrash
      SOKETI_DEFAULT_APP_KEY: smarttrash_key
      SOKETI_DEFAULT_APP_SECRET: smarttrash_secret
    networks:
      - smarttrash_net

  # ─── OSRM Route Engine ───────────────────────────────────
  # Catatan: OSRM membutuhkan data OSM pre-processed
  # Lihat bagian "Setup OSRM" di bawah untuk instruksi lengkap
  osrm:
    image: osrm/osrm-backend:latest
    container_name: smarttrash_osrm
    restart: unless-stopped
    ports:
      - "5000:5000"
    volumes:
      - ./osrm-data:/data
    command: osrm-routed --algorithm mld /data/jawa-timur.osrm
    networks:
      - smarttrash_net

volumes:
  postgres_data:
  redis_data:

networks:
  smarttrash_net:
    driver: bridge
```

---

### `.docker/php/Dockerfile`

```dockerfile
FROM php:8.2-fpm

# System dependencies
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libpq-dev \
    libzip-dev \
    zip \
    unzip \
    nodejs \
    npm \
    && rm -rf /var/lib/apt/lists/*

# PHP extensions yang dibutuhkan
RUN docker-php-ext-install \
    pdo \
    pdo_pgsql \
    pgsql \
    zip \
    gd \
    bcmath \
    pcntl

# Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Working directory
WORKDIR /var/www

# Fix permissions
RUN chown -R www-data:www-data /var/www
```

---

### `.docker/nginx/default.conf`

```nginx
server {
    listen 80;
    server_name localhost;
    root /var/www/public;
    index index.php index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass app:9000;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.ht {
        deny all;
    }

    # Upload size untuk foto laporan
    client_max_body_size 10M;
}
```

---

### `.env` (variabel yang perlu diubah)

```env
APP_NAME="SmartTrash Gov"
APP_ENV=local
APP_KEY=                        # Di-generate: php artisan key:generate
APP_DEBUG=true
APP_URL=http://localhost:8080

# ─── Database PostgreSQL (bukan MySQL) ───────────────────
DB_CONNECTION=pgsql
DB_HOST=postgres                # ← nama service Docker, bukan localhost
DB_PORT=5432                    # ← port internal container
DB_DATABASE=smarttrash
DB_USERNAME=smarttrash_user
DB_PASSWORD=smarttrash_secret

# ─── Redis ───────────────────────────────────────────────
REDIS_HOST=redis                # ← nama service Docker
REDIS_PORT=6379
CACHE_STORE=redis
QUEUE_CONNECTION=redis
SESSION_DRIVER=redis

# ─── Broadcasting (Soketi) ───────────────────────────────
BROADCAST_DRIVER=pusher
PUSHER_APP_ID=smarttrash
PUSHER_APP_KEY=smarttrash_key
PUSHER_APP_SECRET=smarttrash_secret
PUSHER_HOST=soketi              # ← nama service Docker
PUSHER_PORT=6001
PUSHER_SCHEME=http

# ─── OSRM Route Engine ───────────────────────────────────
OSRM_HOST=http://osrm:5000

# ─── Storage ─────────────────────────────────────────────
FILESYSTEM_DISK=local
```

---

## Langkah Setup Lengkap

### Step 1 — Install Docker Desktop

Download dari https://www.docker.com/products/docker-desktop dan install. Setelah install, pastikan Docker Desktop berjalan (ada icon di system tray).

Verifikasi:
```bash
docker --version
docker compose version
```

### Step 2 — Buat Project Laravel

```bash
composer create-project laravel/laravel smarttrash-gov
cd smarttrash-gov
```

### Step 3 — Tambahkan File Docker

Buat folder dan file berikut di root project:

```bash
mkdir -p .docker/php .docker/nginx
```

Lalu copy isi file dari dokumen ini:
- `docker-compose.yml` → root project
- `.docker/php/Dockerfile` → `.docker/php/Dockerfile`
- `.docker/nginx/default.conf` → `.docker/nginx/default.conf`

### Step 4 — Konfigurasi Environment

```bash
cp .env.example .env
```

Edit `.env` sesuai nilai di atas (terutama bagian `DB_CONNECTION=pgsql`).

### Step 5 — Setup OSRM (Route Engine)

OSRM membutuhkan data peta OSM yang sudah di-pre-process. Ini perlu dilakukan **sekali saja**:

```bash
# Buat folder untuk data OSRM
mkdir osrm-data
cd osrm-data

# Download data OSM Jawa Timur (~200MB)
curl -O https://download.geofabrik.de/asia/indonesia/java-latest.osm.pbf

# Pre-process dengan Docker OSRM (jalankan 3 perintah ini berurutan)
docker run -t -v $(pwd):/data osrm/osrm-backend osrm-extract -p /opt/car.lua /data/java-latest.osm.pbf
docker run -t -v $(pwd):/data osrm/osrm-backend osrm-partition /data/java-latest.osrm
docker run -t -v $(pwd):/data osrm/osrm-backend osrm-customize /data/java-latest.osrm

# Rename agar sesuai docker-compose.yml
mv java-latest.osrm jawa-timur.osrm
mv java-latest.osrm.* .   # pindahkan semua file .osrm.*

cd ..
```

> ⚠️ Proses ini memakan waktu 5–15 menit tergantung spesifikasi laptop. Cukup dilakukan sekali.

### Step 6 — Jalankan Semua Container

```bash
# Dari root project
docker compose up -d

# Cek semua container berjalan
docker compose ps
```

Output yang diharapkan:
```
NAME                    STATUS
smarttrash_app          running
smarttrash_nginx        running
smarttrash_postgres     running
smarttrash_redis        running
smarttrash_soketi       running
smarttrash_osrm         running
```

### Step 7 — Install Dependensi & Migrasi

```bash
# Install PHP dependencies
docker compose exec app composer install

# Generate app key
docker compose exec app php artisan key:generate

# Install Inertia + React
docker compose exec app composer require inertiajs/inertia-laravel
docker compose exec app npm install

# Install packages frontend
docker compose exec app npm install react react-dom @inertiajs/react
docker compose exec app npm install react-leaflet leaflet
docker compose exec app npm install -D @types/leaflet

# Aktifkan PostGIS di database
docker compose exec postgres psql -U smarttrash_user -d smarttrash -c "CREATE EXTENSION IF NOT EXISTS postgis;"

# Jalankan migrasi
docker compose exec app php artisan migrate --seed

# Build frontend
docker compose exec app npm run dev
```

### Step 8 — Buka Browser

```
http://localhost:8080
```

---

## Perintah Docker Sehari-hari

```bash
# Jalankan semua service
docker compose up -d

# Hentikan semua service
docker compose down

# Masuk ke container PHP (untuk artisan, composer)
docker compose exec app bash

# Lihat log real-time
docker compose logs -f app
docker compose logs -f nginx

# Restart satu service
docker compose restart app

# Masuk ke PostgreSQL langsung
docker compose exec postgres psql -U smarttrash_user -d smarttrash

# Jalankan Artisan
docker compose exec app php artisan migrate
docker compose exec app php artisan db:seed
docker compose exec app php artisan queue:work

# Rebuild container (setelah ubah Dockerfile)
docker compose up -d --build app
```

---

## Troubleshooting

### Port sudah digunakan
```bash
# Cek apa yang pakai port 8080
netstat -ano | findstr :8080   # Windows
lsof -i :8080                   # Mac/Linux

# Solusi: ubah port di docker-compose.yml
# "8080:80" → "8888:80"
```

### Container tidak bisa koneksi ke PostgreSQL
```bash
# Pastikan DB_HOST=postgres (nama service, bukan localhost)
# Cek container postgres berjalan
docker compose ps postgres

# Lihat log postgres
docker compose logs postgres
```

### OSRM gagal start
```bash
# Pastikan file jawa-timur.osrm ada
ls osrm-data/

# Jika belum ada, ulangi Step 5
```

### Permission error di Laravel storage
```bash
docker compose exec app chmod -R 775 storage bootstrap/cache
docker compose exec app chown -R www-data:www-data storage bootstrap/cache
```
