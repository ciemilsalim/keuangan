<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Expense extends Model
{
    use HasFactory;

    public const CATEGORIES = [
        'Material',
        'Upah Tukang',
        'Bayar Panjar',
        'Perizinan',
        'Sewa Alat',
        'Konsumsi',
        'Lain-lain',
    ];

    public const PAYMENT_METHODS = [
        'Tunai',
        'Transfer Bank',
        'QRIS',
        'Kartu Debit/Kredit',
        'Lainnya',
    ];

    protected $fillable = [
        'user_id',
        'stage_id',
        'title',
        'amount',
        'category',
        'transaction_date',
        'payment_method',
        'vendor_name',
        'receipt_image_path',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'transaction_date' => 'date:Y-m-d',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function stage(): BelongsTo
    {
        return $this->belongsTo(ProjectStage::class, 'stage_id');
    }
}
