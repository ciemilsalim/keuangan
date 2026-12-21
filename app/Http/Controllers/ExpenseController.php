<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use App\Services\ImageCompressionService;
use App\Services\ProjectSetupService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseController extends Controller
{
    public function __construct(
        private readonly ImageCompressionService $imageService,
        private readonly ProjectSetupService $projectSetupService,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $this->projectSetupService->ensureInitialized($user);

        $query = $user->expenses()->with('stage:id,name');

        if ($search = $request->string('search')->trim()->toString()) {
            $escaped = addcslashes($search, '%_\\');
            $query->where(function ($q) use ($escaped) {
                $q->where('title', 'like', "%{$escaped}%")
                    ->orWhere('vendor_name', 'like', "%{$escaped}%")
                    ->orWhere('notes', 'like', "%{$escaped}%");
            });
        }

        if ($category = $request->string('category')->trim()->toString()) {
            $query->where('category', $category);
        }

        if ($stageId = $request->integer('stage_id')) {
            $query->where('stage_id', $stageId);
        }

        if ($dateFrom = $request->string('date_from')->trim()->toString()) {
            $query->whereDate('transaction_date', '>=', $dateFrom);
        }

        if ($dateTo = $request->string('date_to')->trim()->toString()) {
            $query->whereDate('transaction_date', '<=', $dateTo);
        }

        $filteredTotal = (float) (clone $query)->sum('amount');
        $filteredPanjar = (float) (clone $query)->where('category', 'Bayar Panjar')->sum('amount');

        $expenses = $query
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Expense $expense) => [
                'id' => $expense->id,
                'stage_id' => $expense->stage_id,
                'stage_name' => $expense->stage?->name,
                'title' => $expense->title,
                'amount' => (float) $expense->amount,
                'category' => $expense->category,
                'transaction_date' => $expense->transaction_date?->format('Y-m-d'),
                'payment_method' => $expense->payment_method,
                'vendor_name' => $expense->vendor_name,
                'notes' => $expense->notes,
                'receipt_url' => $expense->receipt_image_path ? asset('storage/' . $expense->receipt_image_path) : null,
            ]);

        return Inertia::render('Expenses/Index', [
            'expenses' => $expenses,
            'summary' => [
                'filtered_total' => $filteredTotal,
                'filtered_panjar' => $filteredPanjar,
            ],
            'stages' => $user->projectStages()->get(['id', 'name', 'status']),
            'categories' => Expense::CATEGORIES,
            'paymentMethods' => Expense::PAYMENT_METHODS,
            'filters' => $request->only(['search', 'category', 'stage_id', 'date_from', 'date_to']),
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
            'title' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'min:1', 'max:999999999999'],
            'category' => ['required', Rule::in(Expense::CATEGORIES)],
            'transaction_date' => ['required', 'date'],
            'payment_method' => ['required', 'string', 'max:100'],
            'vendor_name' => ['required', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'receipt_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:10240'],
        ]);

        $receiptPath = null;
        if ($request->hasFile('receipt_image')) {
            $receiptPath = $this->imageService->storeCompressed(
                $request->file('receipt_image'),
                "receipts/{$user->id}"
            );
        }

        Expense::create([
            'user_id' => $user->id,
            'stage_id' => $validated['stage_id'],
            'title' => $validated['title'],
            'amount' => $validated['amount'],
            'category' => $validated['category'],
            'transaction_date' => $validated['transaction_date'],
            'payment_method' => $validated['payment_method'],
            'vendor_name' => $validated['vendor_name'],
            'notes' => $validated['notes'] ?? null,
            'receipt_image_path' => $receiptPath,
        ]);

        return back()->with('success', 'Pengeluaran berhasil dicatat.');
    }

    public function update(Request $request, Expense $expense): RedirectResponse
    {
        $user = $request->user();
        if ($expense->user_id !== $user->id) {
            abort(403);
        }

        $validated = $request->validate([
            'stage_id' => [
                'required',
                Rule::exists('project_stages', 'id')->where('user_id', $user->id),
            ],
            'title' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'min:1', 'max:999999999999'],
            'category' => ['required', Rule::in(Expense::CATEGORIES)],
            'transaction_date' => ['required', 'date'],
            'payment_method' => ['required', 'string', 'max:100'],
            'vendor_name' => ['required', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'receipt_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:10240'],
            'remove_receipt' => ['nullable', 'boolean'],
        ]);

        $receiptPath = $expense->receipt_image_path;

        if ($request->boolean('remove_receipt') && $receiptPath) {
            $this->imageService->delete($receiptPath);
            $receiptPath = null;
        }

        if ($request->hasFile('receipt_image')) {
            $this->imageService->delete($receiptPath);
            $receiptPath = $this->imageService->storeCompressed(
                $request->file('receipt_image'),
                "receipts/{$user->id}"
            );
        }

        $expense->update([
            'stage_id' => $validated['stage_id'],
            'title' => $validated['title'],
            'amount' => $validated['amount'],
            'category' => $validated['category'],
            'transaction_date' => $validated['transaction_date'],
            'payment_method' => $validated['payment_method'],
            'vendor_name' => $validated['vendor_name'],
            'notes' => $validated['notes'] ?? null,
            'receipt_image_path' => $receiptPath,
        ]);

        return back()->with('success', 'Pengeluaran berhasil diperbarui.');
    }

    public function destroy(Request $request, Expense $expense): RedirectResponse
    {
        if ($expense->user_id !== $request->user()->id) {
            abort(403);
        }

        $this->imageService->delete($expense->receipt_image_path);
        $expense->delete();

        return back()->with('success', 'Pengeluaran berhasil dihapus.');
    }
}
