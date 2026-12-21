<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('progress_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('stage_id')->constrained('project_stages')->cascadeOnDelete();
            $table->date('log_date');
            $table->text('description');
            $table->json('photo_paths');
            $table->timestamps();

            $table->index(['user_id', 'log_date']);
            $table->index(['stage_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('progress_logs');
    }
};
