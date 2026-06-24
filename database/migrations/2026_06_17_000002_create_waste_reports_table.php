<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('waste_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('reporter_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('tps_id')->nullable()->constrained('tps_stations')->nullOnDelete();
            $table->text('address_detail')->nullable();
            $table->enum('kategori', ['organik', 'anorganik', 'b3', 'campuran']);
            $table->text('deskripsi')->nullable();
            $table->enum('status', ['submitted', 'verified', 'in_progress', 'resolved', 'rejected'])->default('submitted');
            $table->smallInteger('priority')->default(2);   // 1=rendah 2=normal 3=tinggi 4=darurat
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('resolved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestampTz('verified_at')->nullable();
            $table->timestampTz('resolved_at')->nullable();
            $table->integer('poin_diberikan')->default(0);
            $table->jsonb('audit_log')->default('[]');
            $table->timestamps();

            $table->index('status');
            $table->index('reporter_id');
            $table->index(['created_at']);
        });

        // foto_urls: array native PostgreSQL
        DB::statement("ALTER TABLE waste_reports ADD COLUMN foto_urls TEXT[] DEFAULT '{}'");

        // Lokasi laporan — geometry wajib
        DB::statement('ALTER TABLE waste_reports ADD COLUMN location GEOMETRY(Point, 4326) NOT NULL DEFAULT ST_SetSRID(ST_MakePoint(0,0),4326)');
        DB::statement('CREATE INDEX idx_reports_location ON waste_reports USING GIST(location)');
        DB::statement('CREATE INDEX idx_reports_audit ON waste_reports USING GIN(audit_log)');

        // Hapus default setelah kolom dibuat (hanya helper agar NOT NULL bisa dibuat)
        DB::statement('ALTER TABLE waste_reports ALTER COLUMN location DROP DEFAULT');

        // CHECK priority 1-4
        DB::statement('ALTER TABLE waste_reports ADD CONSTRAINT chk_priority CHECK (priority BETWEEN 1 AND 4)');
    }

    public function down(): void
    {
        Schema::dropIfExists('waste_reports');
    }
};
