<?php

namespace App\Http\Controllers\Api\Accountant;

use App\Enums\AppointmentStatus;
use App\Enums\LabStatus;
use App\Enums\TicketStatus;
use App\Exceptions\ClinicException;
use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\LabRequest;
use App\Models\Payment;
use App\Services\LabService;
use App\Services\Notifier;
use App\Services\PaymentService;
use App\Services\RevenueService;
use App\Support\Audit;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InvoiceController extends Controller
{
    public function __construct(private RevenueService $revenue, private PaymentService $payments) {}

    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'date' => 'nullable|date_format:Y-m-d',
            'search' => 'nullable|string|max:100',
            'status' => 'nullable|in:unpaid,partial,paid',
        ]);
        $day = CarbonImmutable::parse($data['date'] ?? today()->format('Y-m-d'));

        $all = $this->revenue->between($day, $day)->orderBy('id')->get()->reject->isVoid()
            ->map(fn (Invoice $i) => $this->present($i));

        $term = trim($data['search'] ?? '');
        $rows = $all
            ->when($term !== '', fn ($c) => $c->filter(fn ($r) => mb_stripos($r['patient'], $term) !== false))
            ->when($data['status'] ?? null, fn ($c, $status) => $c->where('status', $status));

        return $this->ok([
            'stats' => ['total' => $all->sum('total'), 'paid' => $all->sum('paid'), 'remaining' => $all->sum('remaining')],
            'items' => $rows->values(),
        ]);
    }

    public function refundsDue(): JsonResponse
    {
        $rows = Invoice::with(RevenueService::RELATIONS)
            ->whereHas('appointment', fn ($a) => $a
                ->where('status', AppointmentStatus::Cancelled)
                ->where('deposit_forfeited', false))
            ->whereHas('payments')
            ->orderBy('id')->get()
            ->filter(fn (Invoice $i) => $i->paid() > 0)
            ->map(fn (Invoice $i) => $this->present($i));

        return $this->ok($rows->values());
    }

    public function show(Invoice $invoice): JsonResponse
    {
        return $this->ok($this->present($invoice->load(RevenueService::RELATIONS)));
    }

    public function pay(Request $request, Invoice $invoice): JsonResponse
    {
        $data = $request->validate(['amount' => 'required|integer|min:1', 'note' => 'nullable|string|max:255']);

        $payment = $this->payments->receive($invoice, $data['amount'], $data['note'] ?? null, $request->user());

        Audit::log('payment', 'استلام '.number_format($data['amount']).' د.ع من '.$invoice->load(RevenueService::RELATIONS)->patient()->name);

        return $this->ok($this->receiptData($payment), __('clinic.paymentSaved'), 201);
    }

    public function refund(Request $request, Invoice $invoice): JsonResponse
    {
        $data = $request->validate(['amount' => 'required|integer|min:1', 'note' => 'required|string|min:3|max:255']);

        $payment = $this->payments->refund($invoice, $data['amount'], $data['note'], $request->user());

        Audit::log('payment', 'استرجاع '.number_format($data['amount']).' د.ع إلى '.$invoice->load(RevenueService::RELATIONS)->patient()->name." ({$data['note']})");

        Notifier::patient($invoice->patient(), 'refunded', ['amount' => number_format($data['amount'])]);

        return $this->ok($this->receiptData($payment), __('clinic.refundSaved'), 201);
    }

    public function discount(Request $request, Invoice $invoice): JsonResponse
    {
        $data = $request->validate(['amount' => 'required|integer|min:0', 'reason' => 'required_unless:amount,0|nullable|string|min:3|max:255']);

        $fresh = $this->payments->discount($invoice, $data['amount'], $data['reason'] ?? null);
        Audit::log('payment', 'خصم '.number_format($data['amount']).' د.ع لـ '.$fresh->patient()->name.($data['reason'] ? " ({$data['reason']})" : ''));

        return $this->ok($this->present($fresh), __('clinic.discountSaved'));
    }

    public function removeLine(Invoice $invoice, string $line, LabService $lab): JsonResponse
    {
        $row = $invoice->services()->findOrFail((int) $line);

        if (! $row->lab_request_id) {
            throw new ClinicException('notRemovable');
        }

        $cancelled = $lab->cancel(LabRequest::findOrFail($row->lab_request_id));
        Audit::log('update', "إلغاء تحليل {$cancelled->service->name} من فاتورة {$cancelled->patient->name}");
        Notifier::role('lab', 'labCancelled', ['patient' => $cancelled->patient->name, 'test' => $cancelled->service->name]);

        return $this->ok($this->present($invoice->fresh(RevenueService::RELATIONS)), __('clinic.labCancelledDone'));
    }

    public function receipt(Payment $payment): JsonResponse
    {
        return $this->ok($this->receiptData($payment));
    }

    private function receiptData(Payment $payment): array
    {
        $invoice = Invoice::with(RevenueService::RELATIONS)->findOrFail($payment->invoice_id);
        $upTo = $invoice->payments->where('id', '<=', $payment->id)->sortBy('id')->values();
        $paid = (int) $upTo->sum('amount');

        return [
            'number' => str_pad((string) $payment->id, 5, '0', STR_PAD_LEFT),
            'paymentId' => $payment->id,
            'at' => $payment->paid_at->format('Y-m-d\TH:i'),
            'kind' => $payment->kind->value,
            'amount' => abs($payment->amount),
            'by' => $payment->by_name,
            'note' => $payment->note,
            'patient' => $invoice->patient()->name,
            'doctor' => $invoice->doctorName(),
            'items' => $this->lines($invoice),
            'discount' => $invoice->discount,
            'total' => $invoice->total(),
            'paid' => $paid,
            'remaining' => $invoice->total() - $paid,
            'payments' => $upTo->map(fn ($p) => [
                'id' => $p->id, 'at' => $p->paid_at->format('Y-m-d\TH:i'), 'amount' => $p->amount, 'kind' => $p->kind->value,
            ]),
        ];
    }

    private function present(Invoice $i): array
    {
        $total = $i->total();
        $paid = $i->paid();

        return [
            'id' => $i->id,
            'date' => $i->day(),
            'patientId' => $i->patient()->id,
            'patient' => $i->patient()->name,
            'phone' => $i->patient()->phone,
            'doctor' => $i->doctorName(),
            'items' => $this->lines($i),
            'subtotal' => $i->gross(),
            'discount' => $i->discount,
            'discountReason' => $i->discount_reason,
            'total' => $total,
            'paid' => $paid,
            'refundable' => $i->isVoid() ? $paid : $i->refundable(),
            'remaining' => $i->isVoid() ? 0 : $total - $paid,
            'status' => $paid <= 0 ? 'unpaid' : ($paid < $total ? 'partial' : 'paid'),
            'lastReceiptId' => $paid > 0 ? $i->payments->where('kind.value', 'payment')->sortBy('id')->last()?->id : null,
        ];
    }

    private function lines(Invoice $i): array
    {
        $lines = $i->consultation_fee > 0
            ? [['type' => 'consultation', 'label' => null, 'amount' => $i->consultation_fee,
                'served' => in_array($i->appointment?->ticket?->status, [TicketStatus::InConsult, TicketStatus::Done], true)]]
            : [];

        foreach ($i->services as $s) {
            $lines[] = [
                'id' => $s->id, 'type' => 'service', 'label' => $s->service->name, 'amount' => $s->price,
                'served' => in_array($s->labRequest?->status, [LabStatus::Draft, LabStatus::Confirmed], true),
                'removable' => $s->lab_request_id !== null && $s->labRequest?->status === LabStatus::Pending,
                'usdPrice' => $s->usd_price, 'usdRate' => $s->usd_rate,
            ];
        }

        return $lines;
    }
}
