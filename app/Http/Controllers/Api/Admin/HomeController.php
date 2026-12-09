<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\Setting;
use App\Services\QueueService;
use App\Services\RevenueService;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;

class HomeController extends Controller
{
    public function index(QueueService $queue, RevenueService $revenue): JsonResponse
    {
        $today = $queue->today()->groupBy('doctor_id');

        $rows = Doctor::orderBy('id')->get()->map(function (Doctor $d) use ($today, $revenue) {
            $appointments = $today->get($d->id, collect());
            $statuses = $appointments->countBy(fn ($a) => $a->displayStatus());
            $amounts = $appointments->pluck('invoice')->filter()->map(fn ($i) => $revenue->amounts($i));

            return [
                'id' => $d->id,
                'doctor' => $d->name,
                'patients' => $statuses->get('waiting', 0) + $statuses->get('inConsult', 0) + $statuses->get('done', 0),
                'booked' => $appointments->count(),
                'waiting' => $statuses->get('waiting', 0),
                'expected' => $amounts->sum('expected'),
                'collected' => $amounts->sum('collected'),
            ];
        });

        $stats = collect(['patients', 'booked', 'waiting', 'expected', 'collected'])
            ->mapWithKeys(fn ($key) => [$key => $rows->sum($key)])
            ->put('pharmacy', array_sum($revenue->pharmacyByDay(CarbonImmutable::today(), CarbonImmutable::today())));

        return $this->ok([
            'stats' => $stats,
            'rows' => $rows,
            'noShowPatients' => Patient::where('no_show_count', '>=', 2)
                ->where(fn ($q) => $q->whereNull('last_no_show_at')
                    ->orWhere('last_no_show_at', '>', now()->subDays(Setting::policies()['noShowBlockDays'])))
                ->orderByDesc('no_show_count')->orderBy('id')->limit(20)->get()
                ->map(fn ($p) => ['id' => $p->id, 'name' => $p->name, 'phone' => $p->phone, 'missed' => $p->no_show_count]),
        ]);
    }
}
