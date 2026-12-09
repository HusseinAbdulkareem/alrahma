<?php

namespace App\Http\Controllers\Api\Admin;

use App\Exceptions\ClinicException;
use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Models\Settlement;
use App\Services\SettlementService;
use App\Support\Audit;
use App\Support\SettlementPeriod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SettlementController extends Controller
{
    public function __construct(private readonly SettlementService $settlements) {}

    public function index(Request $request): JsonResponse
    {
        $data = $request->validate(['period' => ['nullable', 'string', fn ($a, $v, $fail) => SettlementPeriod::valid($v) || $fail('invalid')]]);
        $period = $data['period'] ?? SettlementPeriod::keyFor(today());

        $rows = Doctor::orderBy('id')->get()->map(fn (Doctor $d) => $this->settlements->row($d, $period))
            ->filter(fn ($row) => $row['visits'] > 0 || $row['isPaid'])->values();

        return $this->ok([
            'period' => $period,
            'type' => SettlementPeriod::type(),
            'periods' => SettlementPeriod::recent(),
            'canPay' => SettlementPeriod::ended($period),
            'payableFrom' => SettlementPeriod::payableFrom($period)->format('Y-m-d'),
            'daysLeft' => SettlementPeriod::daysUntilPayable($period),
            'rows' => $rows,
            'totals' => [
                'collected' => $rows->sum('collected'),
                'clinicShare' => $rows->sum('clinicShare'),
                'doctorDue' => $rows->sum('doctorDue'),
                'unpaid' => $rows->where('isPaid', false)->sum('doctorDue'),
            ],
        ]);
    }

    public function pay(Request $request): JsonResponse
    {
        $data = $request->validate([
            'doctorId' => 'required|integer|exists:doctors,id',
            'period' => ['required', 'string', fn ($a, $v, $fail) => SettlementPeriod::valid($v) || $fail('invalid')],
        ]);

        if (! SettlementPeriod::ended($data['period'])) {
            throw new ClinicException('monthNotEnded');
        }

        $doctor = Doctor::findOrFail($data['doctorId']);

        DB::transaction(function () use ($doctor, $data) {
            Doctor::whereKey($doctor->id)->lockForUpdate()->firstOrFail();
            $row = $this->settlements->row($doctor, $data['period']);

            if ($row['isPaid']) {
                throw new ClinicException('alreadyPaid');
            }
            $clash = Settlement::where('doctor_id', $doctor->id)->where('is_paid', true)->pluck('period')
                ->contains(fn ($other) => SettlementPeriod::overlaps($other, $data['period']));
            if ($clash) {
                throw new ClinicException('periodOverlaps');
            }
            if ($row['visits'] === 0) {
                throw new ClinicException('nothingDue');
            }

            Settlement::updateOrCreate(['doctor_id' => $doctor->id, 'period' => $data['period']], [
                'visits' => $row['visits'], 'collected' => $row['collected'], 'clinic_share' => $row['clinicShare'],
                'is_paid' => true, 'paid_at' => today(),
            ]);
        });
        Audit::log('payment', "صرف مستحق {$doctor->name} للفترة {$data['period']}");

        return $this->ok($this->settlements->row($doctor, $data['period']), __('clinic.settlementPaid'));
    }
}
