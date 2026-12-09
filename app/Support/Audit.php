<?php

namespace App\Support;

use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\User;

class Audit
{
    private const ROLES = [
        'admin' => 'مدير', 'reception' => 'الاستقبال', 'doctor' => 'طبيب',
        'accountant' => 'المحاسبة', 'lab' => 'المختبر', 'pharmacy' => 'الصيدلية',
    ];

    public static function log(string $action, string $target, ?User $user = null): void
    {
        $user ??= request()->user();

        AuditLog::create([
            'user_id' => $user->id,
            'user_name' => $user->name,
            'role' => self::ROLES[$user->role instanceof Role ? $user->role->value : $user->role],
            'action' => $action,
            'target' => mb_substr($target, 0, 255),
            'created_at' => now(),
        ]);
    }
}
