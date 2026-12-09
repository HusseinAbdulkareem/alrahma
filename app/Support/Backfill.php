<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

class Backfill
{
    public static function run(): void
    {
        DB::statement('update lab_requests l set result_kind = s.result_kind, result_unit = s.result_unit,
            result_min = s.result_min, result_max = s.result_max from services s where s.id = l.service_id and l.result_kind is null');

        DB::statement('update invoices i set clinic_share = d.clinic_share from appointments a join doctors d on d.id = a.doctor_id
            where a.id = i.appointment_id and i.clinic_share is null');

        DB::statement("update visits v set appointment_id = (select a.id from appointments a
            where a.patient_id = v.patient_id and a.doctor_id = v.doctor_id and a.date = v.date and a.status in ('booked', 'walkIn')
            order by a.id limit 1) where v.appointment_id is null");

        DB::statement('update invoice_services x set lab_request_id = i.lab_request_id from invoices i
            where i.id = x.invoice_id and i.lab_request_id is not null and x.lab_request_id is null');

        $lines = DB::table('invoice_services as x')
            ->join('invoices as i', 'i.id', '=', 'x.invoice_id')
            ->join('appointments as a', 'a.id', '=', 'i.appointment_id')
            ->whereNull('x.lab_request_id')
            ->orderBy('x.id')
            ->get(['x.id', 'x.service_id', 'a.patient_id', 'a.date']);

        foreach ($lines as $line) {
            $labId = DB::table('lab_requests')
                ->where('patient_id', $line->patient_id)->where('service_id', $line->service_id)
                ->whereDate('requested_at', $line->date)
                ->whereNotIn('id', DB::table('invoice_services')->whereNotNull('lab_request_id')->select('lab_request_id'))
                ->orderBy('id')->value('id');

            if ($labId) {
                DB::table('invoice_services')->where('id', $line->id)->update(['lab_request_id' => $labId]);
            }
        }
    }
}
