<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Drop constraint lama yang salah
        DB::statement('ALTER TABLE waste_reports DROP CONSTRAINT IF EXISTS waste_reports_kategori_check');

        // Tambah constraint baru sesuai controller
        DB::statement("
            ALTER TABLE waste_reports
            ADD CONSTRAINT waste_reports_kategori_check
            CHECK (kategori IN ('sampah_liar', 'tps_penuh', 'b3_terbuang', 'got_tersumbat', 'bangkai', 'lainnya'))
        ");
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE waste_reports DROP CONSTRAINT IF EXISTS waste_reports_kategori_check');
        DB::statement("
            ALTER TABLE waste_reports
            ADD CONSTRAINT waste_reports_kategori_check
            CHECK (kategori IN ('organik', 'anorganik', 'b3', 'campuran'))
        ");
    }
};
