<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_stats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->integer('total_poin')->default(0);
            $table->integer('laporan_dibuat')->default(0);
            $table->integer('laporan_verified')->default(0);
            $table->integer('kuis_selesai')->default(0);
            $table->integer('rank_kelurahan')->nullable();
            $table->timestampTz('updated_at')->useCurrent();
        });

        // badge_ids: integer array native PostgreSQL
        DB::statement("ALTER TABLE user_stats ADD COLUMN badge_ids INTEGER[] DEFAULT '{}'");

        Schema::create('point_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->integer('poin');                    // positif atau negatif
            $table->string('tipe', 50);                 // 'laporan_submit', 'laporan_verified', 'kuis'
            $table->bigInteger('referensi_id')->nullable();
            $table->text('keterangan')->nullable();
            $table->timestampTz('created_at')->useCurrent();

            $table->index('user_id');
            $table->index('tipe');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('point_transactions');
        Schema::dropIfExists('user_stats');
    }
};
