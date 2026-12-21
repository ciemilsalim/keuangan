<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('stage_id')->constrained('project_stages')->cascadeOnDelete();
            $table->string('title');
            $table->decimal('amount', 15, 2);
            $table->enum('category', [
                'Material',
                'Upah Tukang',
                'Bayar Panjar',
                'Perizinan',
                'Sewa Alat',
                'Konsumsi',
                'Lain-lain',
            ]);
            $table->date('transaction_date');
            $table->string('payment_method');
            $table->string('vendor_name');
            $table->string('receipt_image_path')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'transaction_date']);
            $table->index(['user_id', 'category']);
            $table->index(['stage_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('expenses');
    }
};
