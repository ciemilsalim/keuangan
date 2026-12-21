<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProjectStage extends Model
{
    use HasFactory;

    public const STATUSES = [
        'Pending',
        'In Progress',
        'Completed',
    ];

    public const STATUS_LABELS = [
        'Pending' => 'Belum Mulai',
        'In Progress' => 'Berjalan',
        'Completed' => 'Selesai',
    ];

    protected $fillable = [
        'user_id',
        'name',
        'budget_allocated',
        'status',
        'order_index',
    ];

    protected function casts(): array
    {
        return [
            'budget_allocated' => 'decimal:2',
            'order_index' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function expenses(): HasMany
    {
        return $this->hasMany(Expense::class, 'stage_id');
    }

    public function progressLogs(): HasMany
    {
        return $this->hasMany(ProgressLog::class, 'stage_id');
    }
}
