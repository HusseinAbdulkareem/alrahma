<?php

namespace App\Http\Controllers\Api\Patient;

use App\Enums\Relation;
use App\Exceptions\ClinicException;
use App\Models\Patient;
use App\Support\Input;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FamilyController extends PatientController
{
    private const MAX_MEMBERS = 12;

    public function index(Request $request): JsonResponse
    {
        return $this->ok(
            $request->user()->patients()->orderBy('id')->get()
                ->map(fn (Patient $p) => $this->person($p) + ['phone' => $request->user()->phone]),
        );
    }

    public function store(Request $request): JsonResponse
    {
        $request->merge(['name' => Input::name($request->input('name'))]);
        $data = $request->validate([
            'name' => 'required|string|min:3|max:100',
            'gender' => 'required|in:male,female',
            'birthDate' => 'required|date_format:Y-m-d|after:1900-01-01|before_or_equal:today',
            'relation' => 'required|in:son,daughter,mother,father,wife,husband,other',
        ]);

        $account = $request->user();

        if ($account->patients()->count() >= self::MAX_MEMBERS) {
            throw new ClinicException('familyFull');
        }

        $member = DB::transaction(fn () => Patient::attachTo($account, Relation::from($data['relation']), $data));

        return $this->ok($this->person($member), status: 201);
    }

    public function destroy(Request $request, string $patient): JsonResponse
    {
        $member = $this->member($request, $patient);

        if ($member->relation === Relation::Self_) {
            throw new ClinicException('cannotRemoveSelf');
        }

        if ($member->hasUpcoming()) {
            throw new ClinicException('hasUpcoming');
        }

        $member->update(['account_id' => null, 'relation' => null]);

        return $this->ok();
    }
}
