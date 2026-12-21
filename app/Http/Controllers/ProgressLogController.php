<?php

namespace App\Http\Controllers;

use App\Models\ProgressLog;
use App\Services\ImageCompressionService;
use App\Services\ProjectSetupService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProgressLogController extends Controller
{
    public function __construct(
        private readonly ImageCompressionService $imageService,
        private readonly ProjectSetupService $projectSetupService,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $this->projectSetupService->ensureInitialized($user);

        $query = $user->progressLogs()->with('stage:id,name,status');

        if ($stageId = $request->integer('stage_id')) {
            $query->where('stage_id', $stageId);
        }

        if ($dateFrom = $request->string('date_from')->trim()->toString()) {
            $query->whereDate('log_date', '>=', $dateFrom);
        }

        if ($dateTo = $request->string('date_to')->trim()->toString()) {
            $query->whereDate('log_date', '<=', $dateTo);
        }

        $logs = $query
            ->orderByDesc('log_date')
            ->orderByDesc('id')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (ProgressLog $log) => [
                'id' => $log->id,
                'stage_id' => $log->stage_id,
                'stage_name' => $log->stage?->name,
                'stage_status' => $log->stage?->status,
                'log_date' => $log->log_date?->format('Y-m-d'),
                'description' => $log->description,
                'photos' => collect($log->photo_paths ?? [])->map(fn ($path) => asset('storage/' . $path))->values(),
            ]);

        return Inertia::render('Progress/Index', [
            'logs' => $logs,
            'stages' => $user->projectStages()->get(['id', 'name', 'status']),
            'filters' => $request->only(['stage_id', 'date_from', 'date_to']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'stage_id' => [
                'required',
                Rule::exists('project_stages', 'id')->where('user_id', $user->id),
            ],
            'log_date' => ['required', 'date'],
            'description' => ['required', 'string', 'max:3000'],
            'photos' => ['nullable', 'array', 'max:10'],
            'photos.*' => ['image', 'mimes:jpeg,png,jpg,webp', 'max:10240'],
        ]);

        $photoPaths = [];
        if ($request->hasFile('photos')) {
            foreach ($request->file('photos') as $photo) {
                $photoPaths[] = $this->imageService->storeCompressed(
                    $photo,
                    "progress/{$user->id}"
                );
            }
        }

        ProgressLog::create([
            'user_id' => $user->id,
            'stage_id' => $validated['stage_id'],
            'log_date' => $validated['log_date'],
            'description' => $validated['description'],
            'photo_paths' => $photoPaths,
        ]);

        return back()->with('success', 'Dokumentasi progres berhasil disimpan.');
    }

    public function destroy(Request $request, ProgressLog $progressLog): RedirectResponse
    {
        if ($progressLog->user_id !== $request->user()->id) {
            abort(403);
        }

        foreach ($progressLog->photo_paths ?? [] as $path) {
            $this->imageService->delete($path);
        }

        $progressLog->delete();

        return back()->with('success', 'Catatan progres berhasil dihapus.');
    }
}
