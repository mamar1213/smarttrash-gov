<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        DB::statement("ALTER TABLE user_stats ADD COLUMN IF NOT EXISTS badges JSONB NOT NULL DEFAULT '[]'::jsonb");
        DB::statement("ALTER TABLE user_stats ADD COLUMN IF NOT EXISTS kuis_sempurna INTEGER NOT NULL DEFAULT 0");
    }
    public function down(): void
    {
        DB::statement("ALTER TABLE user_stats DROP COLUMN IF EXISTS badges");
        DB::statement("ALTER TABLE user_stats DROP COLUMN IF EXISTS kuis_sempurna");
    }
};
