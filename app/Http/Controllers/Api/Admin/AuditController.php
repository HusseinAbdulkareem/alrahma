<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\FileAccess;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AuditController extends Controller
{
    public function operations(Request $request): JsonResponse
    {
        $data = $request->validate([
            'action' => 'nullable|in:login,create,update,delete,payment',
            'user' => 'nullable|string|max:100',
            'perPage' => 'nullable|integer|between:1,100',
        ]);

        $page = AuditLog::query()
            ->when($data['action'] ?? null, fn ($q, $action) => $q->where('action', $action))
            ->when($data['user'] ?? null, fn ($q, $user) => $q->where('user_name', $user))
            ->orderByDesc('created_at')->orderByDesc('id')
            ->paginate($data['perPage'] ?? 20);

        return $this->ok([
            'users' => AuditLog::distinct()->orderBy('user_name')->pluck('user_name'),
            'items' => collect($page->items())->map(fn ($e) => [
                'id' => $e->id,
                'at' => CarbonImmutable::parse($e->created_at)->format('Y-m-d\TH:i'),
                'user' => $e->user_name,
                'role' => $e->role,
                'action' => $e->action,
                'target' => $e->target,
            ]),
            'total' => $page->total(),
            'page' => $page->currentPage(),
            'perPage' => $page->perPage(),
        ]);
    }

    public function fileAccess(Request $request): JsonResponse
    {
        $data = $request->validate(['search' => 'nullable|string|max:100', 'perPage' => 'nullable|integer|between:1,100']);
        $term = trim($data['search'] ?? '');

        $page = FileAccess::query()
            ->when($term !== '', fn ($q) => $q->whereIn('patient_id', DB::table('patients')
                ->where('name', 'ilike', '%'.addcslashes($term, '%_\\').'%')->select('id')))
            ->orderByDesc('accessed_at')->orderByDesc('id')
            ->paginate($data['perPage'] ?? 20);

        $names = DB::table('patients')->whereIn('id', collect($page->items())->pluck('patient_id'))->pluck('name', 'id');

        return $this->ok([
            'items' => collect($page->items())->map(fn ($f) => [
                'id' => $f->id,
                'at' => CarbonImmutable::parse($f->accessed_at)->format('Y-m-d\TH:i'),
                'patientId' => $f->patient_id,
                'patient' => $names[$f->patient_id] ?? null,
                'user' => $f->user_name,
                'role' => $f->role,
                'basis' => $f->basis,
            ]),
            'total' => $page->total(),
            'page' => $page->currentPage(),
            'perPage' => $page->perPage(),
        ]);
    }
}
