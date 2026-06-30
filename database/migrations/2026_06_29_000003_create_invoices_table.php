<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('admin_id')->constrained('users')->onDelete('cascade');
            $table->string('nomor_invoice', 30)->unique();
            $table->jsonb('items')->default('[]');
            $table->unsignedBigInteger('subtotal')->default(0);
            $table->unsignedBigInteger('diskon')->default(0);
            $table->unsignedBigInteger('total')->default(0);
            $table->enum('status', ['draft', 'unpaid', 'paid', 'overdue', 'cancelled'])->default('unpaid');
            $table->date('jatuh_tempo');
            $table->string('bukti_transfer_url', 500)->nullable();
            $table->timestamp('confirmed_at')->nullable();
            $table->text('catatan')->nullable();
            $table->timestamps();

            $table->index(['admin_id', 'status']);
            $table->index('jatuh_tempo');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invoices');
    }
};
