<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'project_name',
        'total_budget',
        'start_date',
        'target_end_date',
        'address',
    ];

    protected function casts(): array
    {
        return [
            'total_budget' => 'decimal:2',
            'start_date' => 'date:Y-m-d',
            'target_end_date' => 'date:Y-m-d',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
