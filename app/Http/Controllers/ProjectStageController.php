<?php

namespace App\Http\Controllers;

use App\Models\ProjectStage;
use App\Services\ImageCompressionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ProjectStageController extends Controller
{
    public function __construct(
        private readonly ImageCompressionService $imageService,
    ) {}

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'budget_allocated' => ['required', 'numeric', 'min:0', 'max:999999999999'],
            'status' => ['required', Rule::in(ProjectStage::STATUSES)],
        ]);

        $maxOrder = (int) $user->projectStages()->max('order_index');

        ProjectStage::create([
            'user_id' => $user->id,
            'name' => $validated['name'],
            'budget_allocated' => $validated['budget_allocated'],
            'status' => $validated['status'],
            'order_index' => $maxOrder + 1,
        ]);

        return back()->with('success', 'Tahapan proyek berhasil ditambahkan.');
    }

    public function update(Request $request, ProjectStage $stage): RedirectResponse
    {
        if ($stage->user_id !== $request->user()->id) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'budget_allocated' => ['required', 'numeric', 'min:0', 'max:999999999999'],
            'status' => ['required', Rule::in(ProjectStage::STATUSES)],
        ]);

        $stage->update($validated);

        return back()->with('success', 'Tahapan proyek berhasil diperbarui.');
    }

    public function reorder(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'ordered_ids' => ['required', 'array', 'min:1'],
            'ordered_ids.*' => [
                'integer',
                Rule::exists('project_stages', 'id')->where('user_id', $user->id),
            ],
        ]);

        DB::transaction(function () use ($user, $validated) {
            foreach ($validated['ordered_ids'] as $index => $stageId) {
                $user->projectStages()
                    ->where('id', $stageId)
                    ->update(['order_index' => $index + 1]);
            }
        });

        return back()->with('success', 'Urutan tahapan berhasil diperbarui.');
    }

    public function destroy(Request $request, ProjectStage $stage): RedirectResponse
    {
        if ($stage->user_id !== $request->user()->id) {
            abort(403);
        }

        $pathsToDelete = [];

        DB::transaction(function () use ($stage, &$pathsToDelete) {
            $stage->expenses()
                ->whereNotNull('receipt_image_path')
                ->pluck('receipt_image_path')
                ->each(function (string $path) use (&$pathsToDelete) {
                    $pathsToDelete[] = $path;
                });

            $stage->progressLogs()
                ->get(['photo_paths'])
                ->each(function ($log) use (&$pathsToDelete) {
                    foreach ($log->photo_paths ?? [] as $path) {
                        $pathsToDelete[] = $path;
                    }
                });

            $stage->delete();
        });

        foreach ($pathsToDelete as $path) {
            $this->imageService->delete($path);
        }

        return back()->with('success', 'Tahapan proyek berhasil dihapus.');
    }
}
