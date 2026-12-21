<?php

namespace App\Http\Controllers;

use App\Exports\ExpensesExport;
use App\Models\Expense;
use App\Models\User;
use App\Services\ProjectSetupService;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Excel as ExcelFormat;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ReportController extends Controller
{
    public function __construct(
        private readonly ProjectSetupService $projectSetupService,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $this->projectSetupService->ensureInitialized($user);

        $year = $request->integer('year') ?: (int) now()->year;
        $data = $this->buildReportData($user, $year);

        return Inertia::render('Reports/Index', $data);
    }

    public function exportPdf(Request $request): HttpResponse
    {
        $user = $request->user();
        $year = $request->integer('year') ?: (int) now()->year;
        $includeReceipts = $request->boolean('include_receipts');

        $data = $this->buildReportData($user, $year);
        $expenses = $user->expenses()
            ->with('stage:id,name')
            ->whereYear('transaction_date', $year)
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->get();

        $pdf = Pdf::loadView('exports.report-pdf', [
            ...$data,
            'expenses' => $expenses,
            'includeReceipts' => $includeReceipts,
            'generatedAt' => now()->format('d/m/Y H:i'),
            'ownerName' => $user->name,
        ])->setPaper('a4', 'portrait');

        $filename = 'laporan-keuangan-bangun-rumah-' . $year . '.pdf';

        return $pdf->download($filename);
    }

    public function exportExcel(Request $request): BinaryFileResponse
    {
        $user = $request->user();
        $year = $request->integer('year') ?: null;
        $format = $request->string('format')->lower()->toString() === 'csv'
            ? ExcelFormat::CSV
            : ExcelFormat::XLSX;
        $extension = $format === ExcelFormat::CSV ? 'csv' : 'xlsx';

        $suffix = $year ? (string) $year : now()->format('Y-m-d');
        $filename = 'laporan-pengeluaran-rumah-' . $suffix . '.' . $extension;

        return Excel::download(new ExpensesExport($user, $year), $filename, $format);
    }

    /**
     * @return array<string, mixed>
     */
    private function buildReportData(User $user, int $year): array
    {
        $setting = $user->projectSetting()->first();
        $totalBudget = (float) ($setting?->total_budget ?? 0);

        $allExpenses = $user->expenses()->get(['id', 'stage_id', 'amount', 'category', 'transaction_date']);
        $totalSpent = (float) $allExpenses->sum('amount');
        $totalPanjar = (float) $allExpenses->where('category', 'Bayar Panjar')->sum('amount');

        $stageReport = $user->projectStages()
            ->withSum('expenses as spent', 'amount')
            ->get()
            ->map(function ($stage) {
                $allocated = (float) $stage->budget_allocated;
                $spent = (float) ($stage->spent ?? 0);
                $remaining = $allocated - $spent;

                return [
                    'id' => $stage->id,
                    'name' => $stage->name,
                    'status' => $stage->status,
                    'budget_allocated' => $allocated,
                    'spent' => $spent,
                    'remaining' => $remaining,
                    'percentage' => $allocated > 0 ? round(($spent / $allocated) * 100, 1) : 0,
                ];
            })->values();

        $categoryReport = collect(Expense::CATEGORIES)->map(function (string $category) use ($allExpenses, $totalSpent) {
            $total = (float) $allExpenses->where('category', $category)->sum('amount');

            return [
                'category' => $category,
                'total' => $total,
                'percentage' => $totalSpent > 0 ? round(($total / $totalSpent) * 100, 1) : 0,
            ];
        })->values();

        $monthNames = [
            1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr',
            5 => 'Mei', 6 => 'Jun', 7 => 'Jul', 8 => 'Agu',
            9 => 'Sep', 10 => 'Okt', 11 => 'Nov', 12 => 'Des',
        ];

        $yearExpenses = $allExpenses->filter(
            fn (Expense $e) => $e->transaction_date && (int) Carbon::parse($e->transaction_date)->year === $year
        );

        $monthlyReport = collect(range(1, 12))->map(function (int $month) use ($yearExpenses, $monthNames) {
            $monthItems = $yearExpenses->filter(
                fn (Expense $e) => (int) Carbon::parse($e->transaction_date)->month === $month
            );

            return [
                'month' => $month,
                'label' => $monthNames[$month],
                'total' => (float) $monthItems->sum('amount'),
                'panjar' => (float) $monthItems->where('category', 'Bayar Panjar')->sum('amount'),
                'count' => $monthItems->count(),
            ];
        })->values();

        $availableYears = $allExpenses
            ->toBase()
            ->map(fn (Expense $e) => $e->transaction_date ? (int) Carbon::parse($e->transaction_date)->year : (int) now()->year)
            ->push((int) now()->year)
            ->unique()
            ->sortDesc()
            ->values();

        return [
            'projectSetting' => $setting,
            'year' => $year,
            'availableYears' => $availableYears,
            'summary' => [
                'total_budget' => $totalBudget,
                'total_spent' => $totalSpent,
                'total_panjar' => $totalPanjar,
                'remaining_budget' => $totalBudget - $totalSpent,
            ],
            'stageReport' => $stageReport,
            'categoryReport' => $categoryReport,
            'monthlyReport' => $monthlyReport,
        ];
    }
}
