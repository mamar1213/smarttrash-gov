<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE users ADD COLUMN IF NOT EXISTS notif_email BOOLEAN NOT NULL DEFAULT true");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE users DROP COLUMN IF EXISTS notif_email");
    }
};
