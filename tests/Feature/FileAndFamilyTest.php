<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\LabRequest;
use App\Models\Patient;
use App\Models\Visit;

class FileAndFamilyTest extends ApiTestCase
{
    public function test_file_hides_doctor_notes_and_unconfirmed_results(): void
    {
        $this->demoAccount();
        Visit::create(['patient_id' => 3, 'doctor_id' => 1, 'date' => today(), 'diagnosis' => 'تشخيص', 'notes' => 'SECRET-NOTE']);
        $lab = LabRequest::create([
            'patient_id' => 3, 'doctor_id' => 1, 'service_id' => LabRequest::firstOrFail()->service_id,
            'requested_at' => now(), 'status' => 'draft', 'result_value' => 'SECRET-RESULT',
        ]);

        $response = $this->getJson('/api/patient/file/3')->assertOk();
        $this->assertStringNotContainsString('SECRET', $response->getContent());
        $row = collect($response->json('data.labs'))->firstWhere('id', $lab->id);
        $this->assertSame('pending', $row['status']);
        $this->assertNull($row['result']);
    }

    public function test_family_add_and_remove_keeps_the_medical_file(): void
    {
        $this->demoAccount();
        $body = ['name' => 'طفل جديد', 'gender' => 'male', 'birthDate' => '2020-01-01', 'relation' => 'son'];

        $id = $this->postJson('/api/patient/family', $body)->assertCreated()->json('data.patientId');
        $this->postJson('/api/patient/family', $body)->assertUnprocessable();

        $this->deleteJson("/api/patient/family/$id")->assertOk();
        $this->assertNull(Patient::findOrFail($id)->account_id);

        $this->postJson('/api/patient/family', $body)->assertCreated()->assertJsonPath('data.patientId', $id);
    }

    public function test_cannot_remove_self_or_a_member_with_an_upcoming_appointment(): void
    {
        $this->demoAccount();
        $day = $this->getJson('/api/patient/doctors/1/availability?patientId=4')->json('data.days.0');
        $this->postJson('/api/patient/appointments', [
            'patientId' => 4, 'doctorId' => 1, 'payMode' => 'clinic', 'date' => $day['date'], 'time' => $day['slots'][0],
        ])->assertCreated();

        $this->deleteJson('/api/patient/family/3')->assertUnprocessable();
        $this->deleteJson('/api/patient/family/4')->assertUnprocessable();
    }

    public function test_deleting_the_account_keeps_patients(): void
    {
        $account = $this->demoAccount();

        $this->deleteJson('/api/patient/account')->assertUnprocessable();
        foreach ([3, 4, 5] as $id) {
            $this->freeToBook($id);
        }
        $this->deleteJson('/api/patient/account')->assertOk();

        $this->assertNull(Account::find($account->id));
        $this->assertSame(3, Patient::whereIn('id', [3, 4, 5])->whereNull('account_id')->count());
    }

    public function test_messages_follow_the_language_header(): void
    {
        $this->demoAccount();

        $this->withHeader('Accept-Language', 'en')->deleteJson('/api/patient/family/3')
            ->assertJsonPath('message', 'The account holder cannot be removed');
        $this->withHeader('Accept-Language', 'ar')->deleteJson('/api/patient/family/3')
            ->assertJsonPath('message', 'لا يمكنك حذف صاحب الحساب');
    }
}
