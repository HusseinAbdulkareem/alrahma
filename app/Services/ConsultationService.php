<?php

namespace App\Services;

use App\Enums\LabStatus;
use App\Enums\TicketStatus;
use App\Exceptions\ClinicException;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\LabRequest;
use App\Models\Prescription;
use App\Models\Service;
use App\Models\Visit;
use Illuminate\Support\Facades\DB;

class ConsultationService
{
    public function start(Doctor $doctor, Appointment $appointment): void
    {
        DB::transaction(function () use ($doctor, $appointment) {
            Doctor::whereKey($doctor->id)->lockForUpdate()->firstOrFail();
            $fresh = $this->lock($appointment);

            if (! $fresh->date->isToday() || $fresh->displayStatus() !== TicketStatus::Waiting->value) {
                throw new ClinicException('notWaiting');
            }

            $busy = Appointment::where('doctor_id', $doctor->id)
                ->whereDate('date', today())
                ->whereHas('ticket', fn ($q) => $q->where('status', TicketStatus::InConsult))
                ->exists();

            if ($busy) {
                throw new ClinicException('consultBusy');
            }

            $fresh->ticket->update(['status' => TicketStatus::InConsult]);
        });
    }

    public function finish(Appointment $appointment, array $data): Visit
    {
        return DB::transaction(function () use ($appointment, $data) {
            $fresh = $this->lock($appointment);

            if ($fresh->displayStatus() !== TicketStatus::InConsult->value) {
                throw new ClinicException('notInConsult');
            }

            $who = ['patient_id' => $fresh->patient_id, 'doctor_id' => $fresh->doctor_id];

            $visit = Visit::create($who + [
                'appointment_id' => $fresh->id,
                'date' => $fresh->date,
                'complaint' => $data['complaint'] ?? null,
                'diagnosis' => $data['diagnosis'],
                'notes' => $data['notes'] ?? null,
            ]);

            if (! empty($data['items'])) {
                $prescription = Prescription::create($who + ['issued_at' => now()]);
                foreach ($data['items'] as $item) {
                    $prescription->items()->create([
                        'name' => $item['name'], 'dose' => $item['dose'] ?? null, 'qty' => $item['qty'], 'medicine_id' => $item['medicine_id'] ?? null,
                    ]);
                }
            }

            if (! empty($data['serviceIds'])) {
                $invoice = $fresh->invoice()->firstOrCreate([], [
                    'consultation_fee' => $fresh->doctor->consultation_fee, 'clinic_share' => $fresh->doctor->clinic_share,
                ]);

                foreach (Service::findMany($data['serviceIds']) as $service) {
                    $lab = LabRequest::create($who + [
                        'service_id' => $service->id, 'requested_at' => now(), 'status' => LabStatus::Pending,
                    ]);
                    $invoice->addService($service, $lab->id);
                }
            }

            $fresh->ticket->update(['status' => TicketStatus::Done]);

            return $visit;
        });
    }

    private function lock(Appointment $appointment): Appointment
    {
        return Appointment::with('ticket')->whereKey($appointment->id)->lockForUpdate()->firstOrFail();
    }
}
