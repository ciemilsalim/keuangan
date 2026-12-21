<?php

namespace App\Services;

use App\Models\ProjectSetting;
use App\Models\ProjectStage;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class ProjectSetupService
{
    /**
     * Initialize default project settings and construction stages for a new user.
     */
    public function ensureInitialized(User $user): void
    {
        if ($user->projectSetting()->exists() && $user->projectStages()->exists()) {
            return;
        }

        DB::transaction(function () use ($user) {
            if (! $user->projectSetting()->exists()) {
                ProjectSetting::create([
                    'user_id' => $user->id,
                    'project_name' => 'Rumah Impian ' . $user->name,
                    'total_budget' => 350000000,
                ]);
            }

            if (! $user->projectStages()->exists()) {
                $defaultStages = [
                    ['name' => 'Persiapan Lahan', 'budget_allocated' => 15000000, 'status' => 'Completed', 'order_index' => 1],
                    ['name' => 'Pondasi', 'budget_allocated' => 55000000, 'status' => 'In Progress', 'order_index' => 2],
                    ['name' => 'Dinding & Plester', 'budget_allocated' => 95000000, 'status' => 'Pending', 'order_index' => 3],
                    ['name' => 'Atap', 'budget_allocated' => 65000000, 'status' => 'Pending', 'order_index' => 4],
                    ['name' => 'Kelistrikan & Pipa', 'budget_allocated' => 40000000, 'status' => 'Pending', 'order_index' => 5],
                    ['name' => 'Finishing', 'budget_allocated' => 80000000, 'status' => 'Pending', 'order_index' => 6],
                ];

                foreach ($defaultStages as $stage) {
                    ProjectStage::create([
                        'user_id' => $user->id,
                        ...$stage,
                    ]);
                }
            }
        });
    }
}
