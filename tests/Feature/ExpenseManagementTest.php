<?php

namespace Tests\Feature;

use App\Models\Expense;
use App\Models\User;
use App\Services\ProjectSetupService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ExpenseManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_expense_with_panjar_category_and_receipt_image(): void
    {
        Storage::fake('public');

        $user = User::factory()->create();
        app(ProjectSetupService::class)->ensureInitialized($user);
        $stage = $user->projectStages()->first();

        $response = $this->actingAs($user)->post('/transaksi', [
            'stage_id' => $stage->id,
            'title' => 'Panjar Borongan Atap',
            'amount' => 12500000,
            'category' => 'Bayar Panjar',
            'transaction_date' => '2026-12-20',
            'payment_method' => 'Transfer Bank',
            'vendor_name' => 'Mandor Jaya',
            'notes' => 'DP tahap 1',
            'receipt_image' => UploadedFile::fake()->image('struk.jpg', 800, 600),
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('expenses', [
            'user_id' => $user->id,
            'stage_id' => $stage->id,
            'title' => 'Panjar Borongan Atap',
            'category' => 'Bayar Panjar',
        ]);

        $expense = Expense::first();
        $this->assertNotNull($expense->receipt_image_path);
        Storage::disk('public')->assertExists($expense->receipt_image_path);
    }

    public function test_validation_rejects_invalid_expense_payload(): void
    {
        $user = User::factory()->create();
        app(ProjectSetupService::class)->ensureInitialized($user);

        $response = $this->actingAs($user)->post('/transaksi', [
            'title' => '',
            'amount' => -100,
            'category' => 'InvalidCategory',
        ]);

        $response->assertSessionHasErrors(['stage_id', 'title', 'amount', 'category', 'transaction_date', 'payment_method', 'vendor_name']);
    }

    public function test_user_cannot_modify_or_delete_another_users_expense(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();

        app(ProjectSetupService::class)->ensureInitialized($owner);
        app(ProjectSetupService::class)->ensureInitialized($intruder);

        $ownerStage = $owner->projectStages()->first();
        $expense = Expense::create([
            'user_id' => $owner->id,
            'stage_id' => $ownerStage->id,
            'title' => 'Semen 40 Sak',
            'amount' => 2800000,
            'category' => 'Material',
            'transaction_date' => '2026-12-19',
            'payment_method' => 'Tunai',
            'vendor_name' => 'TB Berkah',
        ]);

        $this->actingAs($intruder)
            ->post("/transaksi/{$expense->id}", [
                'stage_id' => $intruder->projectStages()->first()->id,
                'title' => 'Hacked',
                'amount' => 1,
                'category' => 'Material',
                'transaction_date' => '2026-12-19',
                'payment_method' => 'Tunai',
                'vendor_name' => 'Hacked',
            ])
            ->assertStatus(403);

        $this->actingAs($intruder)
            ->delete("/transaksi/{$expense->id}")
            ->assertStatus(403);
    }
}
