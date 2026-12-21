<?php

namespace Tests\Feature;

use App\Models\ProgressLog;
use App\Models\User;
use App\Services\ProjectSetupService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProgressAndStagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_upload_multi_photo_progress_log(): void
    {
        Storage::fake('public');

        $user = User::factory()->create();
        app(ProjectSetupService::class)->ensureInitialized($user);
        $stage = $user->projectStages()->first();

        $response = $this->actingAs($user)->post('/progres', [
            'stage_id' => $stage->id,
            'log_date' => '2026-12-20',
            'description' => 'Pemasangan bata dinding kamar utama selesai 70%.',
            'photos' => [
                UploadedFile::fake()->image('foto1.jpg', 800, 600),
                UploadedFile::fake()->image('foto2.jpg', 800, 600),
            ],
        ]);

        $response->assertRedirect();
        $log = ProgressLog::first();
        $this->assertNotNull($log);
        $this->assertCount(2, $log->photo_paths);
        Storage::disk('public')->assertExists($log->photo_paths[0]);
        Storage::disk('public')->assertExists($log->photo_paths[1]);
    }

    public function test_user_can_create_update_and_reorder_stages(): void
    {
        $user = User::factory()->create();
        app(ProjectSetupService::class)->ensureInitialized($user);

        $this->actingAs($user)->post('/tahapan', [
            'name' => 'Taman & Pagar',
            'budget_allocated' => 25000000,
            'status' => 'Pending',
        ])->assertRedirect();

        $newStage = $user->projectStages()->where('name', 'Taman & Pagar')->first();
        $this->assertNotNull($newStage);

        $this->actingAs($user)->put("/tahapan/{$newStage->id}", [
            'name' => 'Taman, Pagar & Kanopi',
            'budget_allocated' => 30000000,
            'status' => 'In Progress',
        ])->assertRedirect();

        $this->assertDatabaseHas('project_stages', [
            'id' => $newStage->id,
            'name' => 'Taman, Pagar & Kanopi',
            'status' => 'In Progress',
        ]);

        $ids = $user->projectStages()->pluck('id')->reverse()->values()->all();
        $this->actingAs($user)->post('/tahapan/reorder', [
            'ordered_ids' => $ids,
        ])->assertRedirect();
    }

    public function test_intruder_cannot_delete_other_users_progress_or_stage(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();

        app(ProjectSetupService::class)->ensureInitialized($owner);
        app(ProjectSetupService::class)->ensureInitialized($intruder);

        $stage = $owner->projectStages()->first();
        $log = ProgressLog::create([
            'user_id' => $owner->id,
            'stage_id' => $stage->id,
            'log_date' => '2026-12-20',
            'description' => 'Catatan pemilik',
            'photo_paths' => [],
        ]);

        $this->actingAs($intruder)->delete("/progres/{$log->id}")->assertStatus(403);
        $this->actingAs($intruder)->delete("/tahapan/{$stage->id}")->assertStatus(403);
    }
}
