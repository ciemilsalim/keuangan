<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use App\Services\ProjectSetupService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private readonly ProjectSetupService $projectSetupService,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $this->projectSetupService->ensureInitialized($user);

        $setting = $user->projectSetting()->first();
        $totalBudget = (float) ($setting?->total_budget ?? 0);

        $totalSpent = (float) $user->expenses()->sum('amount');
        $totalPanjar = (float) $user->expenses()
            ->where('category', 'Bayar Panjar')
            ->sum('amount');
        $remainingBudget = $totalBudget - $totalSpent;

        $categoryRows = $user->expenses()
            ->selectRaw('category, SUM(amount) as total')
            ->groupBy('category')
            ->get()
            ->keyBy('category');

        $categoryBreakdown = collect(Expense::CATEGORIES)->map(function (string $category) use ($categoryRows, $totalSpent) {
            $total = (float) ($categoryRows->get($category)?->total ?? 0);

            return [
                'category' => $category,
                'total' => $total,
                'percentage' => $totalSpent > 0 ? round(($total / $totalSpent) * 100, 1) : 0,
            ];
        })->filter(fn (array $item) => $item['total'] > 0)->values();

        $stages = $user->projectStages()
            ->withSum('expenses as spent', 'amount')
            ->get()
            ->map(function ($stage) {
                $allocated = (float) $stage->budget_allocated;
                $spent = (float) ($stage->spent ?? 0);

                return [
                    'id' => $stage->id,
                    'name' => $stage->name,
                    'status' => $stage->status,
                    'budget_allocated' => $allocated,
                    'spent' => $spent,
                    'percentage' => $allocated > 0 ? min(100, round(($spent / $allocated) * 100, 1)) : 0,
                    'overbudget' => $allocated > 0 && $spent > $allocated,
                ];
            });

        $recentExpenses = $user->expenses()
            ->with('stage:id,name')
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->limit(5)
            ->get()
            ->map(fn (Expense $expense) => [
                'id' => $expense->id,
                'title' => $expense->title,
                'amount' => (float) $expense->amount,
                'category' => $expense->category,
                'transaction_date' => $expense->transaction_date?->format('Y-m-d'),
                'payment_method' => $expense->payment_method,
                'vendor_name' => $expense->vendor_name,
                'receipt_url' => $expense->receipt_image_path ? asset('storage/' . $expense->receipt_image_path) : null,
                'stage_name' => $expense->stage?->name,
            ]);

        $recentLogs = $user->progressLogs()
            ->with('stage:id,name')
            ->orderByDesc('log_date')
            ->orderByDesc('id')
            ->limit(3)
            ->get()
            ->map(fn ($log) => [
                'id' => $log->id,
                'log_date' => $log->log_date?->format('Y-m-d'),
                'description' => $log->description,
                'stage_name' => $log->stage?->name,
                'photos' => collect($log->photo_paths ?? [])->map(fn ($path) => asset('storage/' . $path))->values(),
            ]);

        return Inertia::render('Dashboard', [
            'projectSetting' => $setting,
            'summary' => [
                'total_budget' => $totalBudget,
                'total_spent' => $totalSpent,
                'total_panjar' => $totalPanjar,
                'remaining_budget' => $remainingBudget,
                'used_percentage' => $totalBudget > 0 ? round(($totalSpent / $totalBudget) * 100, 1) : 0,
            ],
            'categoryBreakdown' => $categoryBreakdown,
            'stages' => $stages,
            'recentExpenses' => $recentExpenses,
            'recentLogs' => $recentLogs,
            'categories' => Expense::CATEGORIES,
            'paymentMethods' => Expense::PAYMENT_METHODS,
        ]);
    }
}
