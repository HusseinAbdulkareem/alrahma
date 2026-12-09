<?php

namespace App\Http\Controllers\Api\Admin;

use App\Exceptions\ClinicException;
use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Models\Schedule;
use App\Services\Rebooker;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ScheduleController extends Controller
{
    private const DAYS = ['sat', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri'];

    public function index(Doctor $doctor): JsonResponse
    {
        $rows = $doctor->schedules()->get()
            ->sortBy(fn ($s) => array_search($s->day, self::DAYS).$s->from_time);

        return $this->ok($rows->values()->map(fn ($s) => $this->present($s)));
    }

    public function __construct(private Rebooker $rebooker) {}

    public function store(Request $request, Doctor $doctor): JsonResponse
    {
        if ($request->has('days')) {
            $request->validate(['days' => 'required|array|min:1', 'days.*' => 'required|distinct|in:'.implode(',', self::DAYS)]);

            $created = DB::transaction(fn () => collect($request->input('days'))
                ->map(fn ($day) => $this->save($request, $doctor, new Schedule(['doctor_id' => $doctor->id]), $day))
                ->all());
            Audit::log('create', "إضافة دوام لـ {$doctor->name} (".count($created).' أيام)');

            return $this->ok(array_map($this->present(...), $created), __('clinic.saved'), 201);
        }

        $schedule = $this->save($request, $doctor, new Schedule(['doctor_id' => $doctor->id]));
        Audit::log('create', "إضافة دوام لـ {$doctor->name}");

        return $this->ok($this->present($schedule), __('clinic.saved'), 201);
    }

    public function update(Request $request, Schedule $schedule): JsonResponse
    {
        $doctor = Doctor::findOrFail($schedule->doctor_id);
        $this->save($request, $doctor, $schedule);
        Audit::log('update', "تعديل جدول دوام {$doctor->name}");

        return $this->changed($doctor, $this->present($schedule), __('clinic.saved'));
    }

    public function destroy(Schedule $schedule): JsonResponse
    {
        $doctor = Doctor::findOrFail($schedule->doctor_id);
        $schedule->delete();
        Audit::log('delete', "حذف دوام {$doctor->name}");

        return $this->changed($doctor, [], __('clinic.deleted'));
    }

    private function changed(Doctor $doctor, array $data, string $message): JsonResponse
    {
        $affected = $this->rebooker->scheduleChanged($doctor);

        return $this->ok($data + ['affected' => $affected], $affected->isEmpty() ? $message : __('clinic.rebookNeeded', [
            'total' => $affected->count(), 'count' => $affected->where('notified', true)->count(),
        ]));
    }

    private function save(Request $request, Doctor $doctor, Schedule $schedule, ?string $day = null): Schedule
    {
        $data = $request->validate([
            'day' => $day ? 'nullable' : 'required|in:'.implode(',', self::DAYS),
            'from' => 'required|date_format:H:i',
            'to' => 'required|date_format:H:i|after:from',
        ]);
        $data['day'] = $day ?? $data['day'];

        return DB::transaction(function () use ($data, $doctor, $schedule) {
            Doctor::whereKey($doctor->id)->lockForUpdate()->firstOrFail();

            $overlaps = $doctor->schedules()->where('day', $data['day'])
                ->when($schedule->exists, fn ($q) => $q->whereKeyNot($schedule->id))
                ->where('from_time', '<', $data['to'])->where('to_time', '>', $data['from'])
                ->exists();

            if ($overlaps) {
                throw new ClinicException('scheduleOverlap');
            }

            $schedule->fill(['day' => $data['day'], 'from_time' => $data['from'], 'to_time' => $data['to']])->save();

            return $schedule;
        });
    }

    private function present(Schedule $s): array
    {
        return [
            'id' => $s->id,
            'doctorId' => $s->doctor_id,
            'day' => $s->day,
            'from' => substr($s->from_time, 0, 5),
            'to' => substr($s->to_time, 0, 5),
        ];
    }
}
