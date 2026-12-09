<?php

namespace App\Http\Controllers\Api\Patient;

use App\Exceptions\ClinicException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AccountController extends PatientController
{
    public function destroy(Request $request): JsonResponse
    {
        $account = $request->user();

        if ($account->patients->contains(fn ($p) => $p->hasUpcoming())) {
            throw new ClinicException('hasUpcoming');
        }

        DB::transaction(function () use ($account) {
            $account->patients()->update(['account_id' => null, 'relation' => null]);
            $account->tokens()->delete();
            $account->notifications()->delete();
            $account->delete();
        });

        return $this->ok(message: __('clinic.accountDeleted'));
    }
}
