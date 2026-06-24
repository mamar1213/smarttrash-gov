<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('collection_routes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('petugas_id')->constrained('users')->cascadeOnDelete();
            $table->date('tanggal');
            $table->enum('status', ['pending', 'active', 'completed', 'cancelled'])->default('pending');
            $table->jsonb('tps_sequence');              // [{tps_id, urutan, status, tiba_at}]
            $table->integer('total_distance_m')->nullable();
            $table->integer('estimasi_durasi')->nullable();  // menit
            $table->enum('engine_used', ['osrm', 'ors', 'nearest_neighbor'])->default('nearest_neighbor');
            $table->timestampTz('started_at')->nullable();
            $table->timestampTz('completed_at')->nullable();
            $table->timestamps();

            $table->unique(['petugas_id', 'tanggal']);  // satu rute per petugas per hari
            $table->index(['petugas_id', 'tanggal']);
        });

        // Polyline rute dari OSRM — LineString
        DB::statement('ALTER TABLE collection_routes ADD COLUMN route_geometry GEOMETRY(LineString, 4326)');
        DB::statement('CREATE INDEX idx_routes_geometry ON collection_routes USING GIST(route_geometry)');
        DB::statement('CREATE INDEX idx_routes_sequence ON collection_routes USING GIN(tps_sequence)');
    }

    public function down(): void
    {
        Schema::dropIfExists('collection_routes');
    }
};
