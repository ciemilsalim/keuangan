<?php

namespace Tests\Feature;

use App\Models\Expense;
use App\Models\User;
use App\Services\ProjectSetupService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReportAndExportTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_view_reports_and_export_pdf_excel_and_csv(): void
    {
        $user = User::factory()->create();
        app(ProjectSetupService::class)->ensureInitialized($user);
        $stage = $user->projectStages()->first();

        Expense::create([
            'user_id' => $user->id,
            'stage_id' => $stage->id,
            'title' => 'Pasir 2 Truk',
            'amount' => 3500000,
            'category' => 'Material',
            'transaction_date' => now()->toDateString(),
            'payment_method' => 'Transfer Bank',
            'vendor_name' => 'TB Sumber Alam',
        ]);

        $this->actingAs($user)->get('/laporan')->assertStatus(200);

        $pdfResponse = $this->actingAs($user)->get('/laporan/export/pdf');
        $pdfResponse->assertStatus(200);
        $this->assertStringContainsString('application/pdf', (string) $pdfResponse->headers->get('content-type'));

        $excelResponse = $this->actingAs($user)->get('/laporan/export/excel?format=xlsx');
        $excelResponse->assertStatus(200);
        $this->assertStringContainsString('.xlsx', (string) $excelResponse->headers->get('content-disposition'));

        $csvResponse = $this->actingAs($user)->get('/laporan/export/excel?format=csv');
        $csvResponse->assertStatus(200);
        $this->assertStringContainsString('.csv', (string) $csvResponse->headers->get('content-disposition'));
    }

    public function test_new_user_with_zero_expenses_can_view_reports_without_error(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get('/laporan')->assertStatus(200);
        $this->actingAs($user)->get('/laporan/export/pdf')->assertStatus(200);
        $this->actingAs($user)->get('/laporan/export/excel?format=xlsx')->assertStatus(200);
    }
}
