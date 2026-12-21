<?php

namespace App\Http\Controllers;

use App\Models\ProjectStage;
use App\Services\ProjectSetupService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function __construct(
        private readonly ProjectSetupService $projectSetupService,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $this->projectSetupService->ensureInitialized($user);

        $setting = $user->projectSetting()->first();
        $stages = $user->projectStages()
            ->withCount('expenses')
            ->withSum('expenses as spent', 'amount')
            ->get()
            ->map(fn (ProjectStage $stage) => [
                'id' => $stage->id,
                'name' => $stage->name,
                'budget_allocated' => (float) $stage->budget_allocated,
                'status' => $stage->status,
                'order_index' => $stage->order_index,
                'expenses_count' => $stage->expenses_count,
                'spent' => (float) ($stage->spent ?? 0),
            ]);

        return Inertia::render('Settings/Index', [
            'projectSetting' => $setting,
            'stages' => $stages,
            'statuses' => ProjectStage::STATUSES,
            'statusLabels' => ProjectStage::STATUS_LABELS,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'project_name' => ['required', 'string', 'max:255'],
            'total_budget' => ['required', 'numeric', 'min:0', 'max:999999999999'],
            'start_date' => ['nullable', 'date'],
            'target_end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'address' => ['nullable', 'string', 'max:500'],
        ]);

        $user->projectSetting()->updateOrCreate(
            ['user_id' => $user->id],
            $validated
        );

        return back()->with('success', 'Pengaturan proyek berhasil disimpan.');
    }
}
