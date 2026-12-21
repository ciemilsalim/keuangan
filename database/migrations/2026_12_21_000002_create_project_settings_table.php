<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('project_name')->default('Pembangunan Rumah');
            $table->decimal('total_budget', 15, 2)->default(0);
            $table->date('start_date')->nullable();
            $table->date('target_end_date')->nullable();
            $table->string('address')->nullable();
            $table->timestamps();

            $table->unique('user_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_settings');
    }
};
