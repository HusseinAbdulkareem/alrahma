<?php

namespace App\Http\Controllers\Api\Doctor;

use App\Models\Medicine;
use Illuminate\Http\JsonResponse;

class MedicineController extends DoctorController
{
    public function index(): JsonResponse
    {
        return $this->ok(Medicine::available()->orderBy('name')->get(['id', 'name', 'stock'])->map(fn ($m) => [
            'id' => $m->id, 'name' => $m->name, 'stock' => $m->stock,
        ]));
    }
}
