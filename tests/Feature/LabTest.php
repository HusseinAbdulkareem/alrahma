<?php

namespace Tests\Feature;

use App\Enums\PaymentKind;
use App\Models\Invoice;
use App\Models\LabRequest;
use App\Models\Patient;
use App\Models\Service;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;

class LabTest extends ApiTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->asLab();
    }

    private function asLab(): void
    {
        Sanctum::actingAs(User::where('role', 'lab')->firstOrFail());
    }

    private function newRequest(int $serviceId, int $patientId = 3): int
    {
        return $this->postJson('/api/lab/requests', ['patientId' => $patientId, 'serviceId' => $serviceId])
            ->assertCreated()->assertJsonPath('data.status', 'pending')->json('data.id');
    }

    private function pay(int $labId): void
    {
        $invoice = Invoice::with('services', 'payments')->where('lab_request_id', $labId)->firstOrFail();
        $invoice->payments()->create([
            'kind' => PaymentKind::Payment, 'amount' => $invoice->total(), 'paid_at' => now(),
            'user_id' => 1, 'by_name' => 'محاسب',
        ]);
    }

    private function patientSees(int $id): array
    {
        $this->demoAccount();
        $row = collect($this->getJson('/api/patient/file/3')->assertOk()->json('data.labs'))->firstWhere('id', $id);
        $this->asLab();

        return $row;
    }

    public function test_only_the_lab_gets_in(): void
    {
        Sanctum::actingAs(User::where('role', 'reception')->firstOrFail());
        $this->getJson('/api/lab/requests')->assertForbidden();
        $this->demoAccount();
        $this->getJson('/api/lab/requests')->assertForbidden();
    }

    public function test_the_lab_sees_requests_but_no_diagnosis(): void
    {
        $response = $this->getJson('/api/lab/requests?perPage=100')->assertOk();

        $this->assertSame(LabRequest::count(), $response->json('data.total'));
        $this->assertStringNotContainsString('diagnosis', $response->getContent());
        $this->getJson('/api/lab/options')->assertOk()->assertJsonStructure(['data' => ['tests', 'doctors']]);
        $this->getJson('/api/lab/patients?search='.urlencode(Patient::findOrFail(3)->phone))->assertOk()->assertJsonPath('data.0.id', 3);
    }

    public function test_a_lab_request_is_billed_on_its_own_invoice(): void
    {
        $id = $this->newRequest(1);

        $invoice = Invoice::where('lab_request_id', $id)->firstOrFail();
        $this->assertNull($invoice->appointment_id);
        $this->assertSame(Service::findOrFail(1)->price, $invoice->services->sole()->price);

        $this->postJson('/api/lab/requests', ['patientId' => 3, 'serviceId' => 5])->assertUnprocessable();
    }

    public function test_result_cannot_be_entered_before_the_patient_pays(): void
    {
        $id = $this->newRequest(1);
        $url = "/api/lab/requests/$id";

        $this->getJson('/api/lab/requests?perPage=100')->assertJsonPath('data.items.0.paid', false);
        $this->postJson("$url/result", ['value' => 100])->assertUnprocessable();
        $this->assertSame('pending', LabRequest::findOrFail($id)->status->value);

        $this->pay($id);
        $this->getJson('/api/lab/requests?perPage=100')->assertJsonPath('data.items.0.paid', true);
        $this->postJson("$url/result", ['value' => 100])->assertOk()->assertJsonPath('data.paid', true);
    }

    public function test_number_result_draft_confirm_and_amend(): void
    {
        $id = $this->newRequest(1);
        $this->pay($id);
        $url = "/api/lab/requests/$id";

        $this->postJson("$url/confirm")->assertUnprocessable();
        $this->postJson("$url/result", [])->assertUnprocessable();
        $this->postJson("$url/result", ['value' => -1])->assertUnprocessable();
        $this->postJson("$url/result", ['value' => '١٦٢'])->assertOk()
            ->assertJsonPath('data.status', 'draft')->assertJsonPath('data.abnormal', true);
        $this->assertNull($this->patientSees($id)['result']);

        $this->postJson("$url/confirm")->assertOk()->assertJsonPath('data.status', 'confirmed');
        $this->postJson("$url/confirm")->assertUnprocessable();
        $this->assertSame('162', $this->patientSees($id)['result']['value']);

        $this->postJson("$url/result", ['value' => 126])->assertUnprocessable();
        $this->postJson("$url/result", ['value' => 126, 'reason' => 'خطأ بقراءة الجهاز'])->assertOk()
            ->assertJsonPath('data.status', 'confirmed')
            ->assertJsonPath('data.abnormal', false)
            ->assertJsonPath('data.history.0.previous', '162 mg/dL');
    }

    public function test_file_result_is_private_until_confirmed(): void
    {
        $id = $this->newRequest(2);
        $this->pay($id);
        $url = "/api/lab/requests/$id";
        $pdf = fn () => UploadedFile::fake()->create('cbc.pdf', 100, 'application/pdf');

        $this->post("$url/result", ['value' => 5], ['Accept' => 'application/json'])->assertUnprocessable();
        $this->post("$url/result", ['file' => UploadedFile::fake()->create('x.exe', 10, 'application/x-msdownload')], ['Accept' => 'application/json'])
            ->assertUnprocessable();
        $this->post("$url/result", ['file' => UploadedFile::fake()->create('big.pdf', 11000, 'application/pdf')], ['Accept' => 'application/json'])
            ->assertUnprocessable();

        $this->post("$url/result", ['file' => $pdf()], ['Accept' => 'application/json'])->assertOk()
            ->assertJsonPath('data.result.fileName', 'cbc.pdf');
        $this->get("$url/file")->assertOk()->assertDownload('cbc.pdf');

        $this->demoAccount();
        $this->getJson("/api/patient/file/3/labs/$id")->assertNotFound();
        $this->asLab();
        $this->postJson("$url/confirm")->assertOk();

        $this->demoAccount();
        $this->get("/api/patient/file/3/labs/$id")->assertOk()->assertDownload('cbc.pdf');
        $this->getJson("/api/patient/file/4/labs/$id")->assertNotFound();
    }
}
