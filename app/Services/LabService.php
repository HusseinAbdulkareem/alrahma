<?php

namespace App\Services;

use App\Enums\LabStatus;
use App\Exceptions\ClinicException;
use App\Models\Invoice;
use App\Models\InvoiceService;
use App\Models\LabRequest;
use App\Models\Service;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class LabService
{
    public function create(int $patientId, Service $service, ?int $doctorId): LabRequest
    {
        return DB::transaction(function () use ($patientId, $service, $doctorId) {
            $request = LabRequest::create([
                'patient_id' => $patientId, 'doctor_id' => $doctorId, 'service_id' => $service->id,
                'requested_at' => now(), 'status' => LabStatus::Pending,
            ]);
            Invoice::create(['lab_request_id' => $request->id, 'consultation_fee' => 0])->addService($service, $request->id);

            return $request;
        });
    }

    public function saveResult(LabRequest $request, ?string $value, ?UploadedFile $file, ?string $reason, User $user): LabRequest
    {
        $path = $file?->store("lab-results/{$request->id}", 'local');

        try {
            return DB::transaction(function () use ($request, $value, $file, $path, $reason, $user) {
                $fresh = LabRequest::with('service', 'invoiceLine.invoice.services', 'invoiceLine.invoice.payments')
                    ->whereKey($request->id)->lockForUpdate()->firstOrFail();
                if ($fresh->status === LabStatus::Cancelled) {
                    throw new ClinicException('labCancelled');
                }

                $isEdit = $fresh->status !== LabStatus::Pending;

                if (! $isEdit && ! $fresh->isPaid()) {
                    throw new ClinicException('labUnpaid');
                }

                if ($isEdit) {
                    if (mb_strlen((string) $reason) < 3) {
                        throw new ClinicException('reasonRequired');
                    }
                    $fresh->changes()->create([
                        'previous' => $fresh->formattedResult(), 'reason' => $reason,
                        'user_id' => $user->id, 'by_name' => $user->name, 'changed_at' => now(),
                    ]);
                }

                $fresh->update([
                    'result_value' => $value,
                    'result_file' => $file ? Str::limit(basename($file->getClientOriginalName()), 150, '') : null,
                    'result_path' => $path,
                    'status' => $isEdit ? $fresh->status : LabStatus::Draft,
                ]);

                return $fresh;
            });
        } catch (\Throwable $e) {
            if ($path) {
                Storage::disk('local')->delete($path);
            }
            throw $e;
        }
    }

    public function cancel(LabRequest $request): LabRequest
    {
        return DB::transaction(function () use ($request) {
            $fresh = LabRequest::with('service', 'patient', 'doctor')->whereKey($request->id)->lockForUpdate()->firstOrFail();

            if ($fresh->status !== LabStatus::Pending) {
                throw new ClinicException('testStarted');
            }

            $line = InvoiceService::where('lab_request_id', $fresh->id)->first();

            if ($line) {
                $invoice = Invoice::with('services', 'payments')->whereKey($line->invoice_id)->lockForUpdate()->firstOrFail();
                $after = max(0, $invoice->gross() - $line->price - $invoice->discount);

                if ($invoice->paid() > $after) {
                    throw new ClinicException('refundFirst', 422, ['amount' => number_format($invoice->paid() - $after)]);
                }

                $line->delete();
            }

            $fresh->update(['status' => LabStatus::Cancelled]);

            return $fresh;
        });
    }

    public function confirm(LabRequest $request): void
    {
        $done = LabRequest::whereKey($request->id)->where('status', LabStatus::Draft)
            ->update(['status' => LabStatus::Confirmed]);

        if (! $done) {
            throw new ClinicException('notDraft');
        }
    }
}
