<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tps_stations', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code', 20)->unique();        // mis: TPS-GBG-001
            $table->text('address')->nullable();
            $table->string('kelurahan', 100)->nullable();
            $table->string('kecamatan', 100)->nullable();
            $table->decimal('kapasitas_m3', 8, 2)->nullable();
            $table->decimal('volume_saat_ini', 8, 2)->default(0);
            $table->enum('status', ['kosong', 'normal', 'penuh', 'overflow', 'nonaktif'])->default('normal');
            $table->jsonb('jadwal_angkut')->nullable();  // {"senin": "07:00", "kamis": "07:00"}
            $table->string('foto_url', 500)->nullable();
            $table->boolean('is_active')->default(true);
            $table->foreignId('last_updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('status');
            $table->index('kecamatan');
        });

        // jenis_sampah: array PostgreSQL native
        DB::statement("ALTER TABLE tps_stations ADD COLUMN jenis_sampah TEXT[] DEFAULT '{organik,anorganik}'");

        // Kolom geometry wajib — NOT NULL setelah diisi
        DB::statement('ALTER TABLE tps_stations ADD COLUMN location GEOMETRY(Point, 4326)');
        DB::statement('CREATE INDEX idx_tps_location ON tps_stations USING GIST(location)');
    }

    public function down(): void
    {
        Schema::dropIfExists('tps_stations');
    }
};
