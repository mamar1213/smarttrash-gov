<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Drop lama, buat baru dengan super_admin
        DB::statement("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check");
        DB::statement("ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role::text = ANY (ARRAY['warga','petugas','admin','super_admin']))");

        DB::statement("ALTER TABLE users ADD COLUMN IF NOT EXISTS instansi_nama VARCHAR(255) NULL");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check");
        DB::statement("ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role::text = ANY (ARRAY['warga','petugas','admin']))");
        DB::statement("ALTER TABLE users DROP COLUMN IF EXISTS instansi_nama");
    }
};
