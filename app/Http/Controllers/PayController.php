<?php

namespace App\Http\Controllers;

use App\Exceptions\ClinicException;
use App\Models\PaymentSession;
use App\Services\PaymentGateway;
use App\Support\Input;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class PayController extends Controller
{
    public function __construct(private PaymentGateway $gateway) {}

    public function show(string $token): View
    {
        $this->gateway->releaseExpired();
        $session = $this->find($token)->load('appointment.patient', 'appointment.doctor');

        return view('pay.show', [
            'session' => $session,
            'appointment' => $session->appointment,
            'portal' => rtrim(config('clinic.portal_url'), '/'),
        ]);
    }

    public function pay(Request $request, string $token): RedirectResponse
    {
        $session = $this->find($token);
        $card = preg_replace('/\D/', '', Input::digits((string) $request->input('card')));
        $expiry = Input::digits((string) $request->input('expiry'));
        $cvv = Input::digits((string) $request->input('cvv'));

        if (! preg_match('#^(0[1-9]|1[0-2])\s*/\s*\d{2}$#', $expiry) || ! preg_match('/^\d{3}$/', $cvv)) {
            return redirect()->route('pay.show', $token)->with('error', __('clinic.cardIncomplete', [], 'ar'));
        }

        try {
            app()->setLocale('ar');
            $this->gateway->pay($session, $card);
        } catch (ClinicException $e) {
            return redirect()->route('pay.show', $token)->with('error', $e->getMessage());
        }

        return redirect()->route('pay.show', $token);
    }

    public function cancel(string $token): RedirectResponse
    {
        $this->gateway->release($this->find($token));

        return redirect()->route('pay.show', $token);
    }

    private function find(string $token): PaymentSession
    {
        return PaymentSession::where('token', $token)->firstOrFail();
    }
}
