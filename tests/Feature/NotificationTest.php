<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\User;
use Illuminate\Notifications\Events\BroadcastNotificationCreated;
use Illuminate\Support\Facades\Event;
use Laravel\Sanctum\Sanctum;

class NotificationTest extends ApiTestCase
{
    private function staff(string $role): User
    {
        return User::where('role', $role)->where('is_active', true)->firstOrFail();
    }

    private function bookOnWebsite(): string
    {
        $this->freeToBook();
        $this->demoAccount();
        $day = $this->getJson('/api/patient/doctors/1/availability?patientId=3')->json('data.days.0');
        $this->postJson('/api/patient/appointments', [
            'patientId' => 3, 'doctorId' => 1, 'payMode' => 'clinic', 'date' => $day['date'], 'time' => $day['slots'][0],
        ])->assertCreated();

        return $day['date'];
    }

    public function test_a_booking_notifies_the_patient_and_reception_live(): void
    {
        Event::fake([BroadcastNotificationCreated::class]);
        $this->bookOnWebsite();
        $account = Account::where('phone', '07903334455')->firstOrFail();
        $reception = $this->staff('reception');

        Event::assertDispatched(BroadcastNotificationCreated::class, fn ($e) => $e->broadcastOn()[0]->name === "private-account.{$account->id}"
            && $e->broadcastType() === 'booked' && $e->broadcastWith()['title'] === 'تم تأكيد الحجز');
        Event::assertDispatched(BroadcastNotificationCreated::class, fn ($e) => $e->broadcastOn()[0]->name === "private-user.{$reception->id}"
            && $e->broadcastType() === 'onlineBooking');

        $data = $this->getJson('/api/notifications')->assertOk()->json('data');
        $this->assertSame([1, "account.{$account->id}", 'booked'], [$data['unread'], $data['channel'], $data['items'][0]['type']]);
        $this->getJson('/api/notifications', ['Accept-Language' => 'en'])->assertJsonPath('data.items.0.title', 'Booking confirmed');

        Sanctum::actingAs($reception);
        $this->postJson("/api/notifications/{$data['items'][0]['id']}/read")->assertNotFound();
        $mine = $this->getJson('/api/notifications')->assertJsonPath('data.unread', 1)->json('data.items.0.id');
        $this->postJson("/api/notifications/$mine/read")->assertOk();
        $this->getJson('/api/notifications')->assertJsonPath('data.unread', 0);

        Sanctum::actingAs($account);
        $this->postJson('/api/notifications/read-all')->assertOk();
        $this->getJson('/api/notifications')->assertJsonPath('data.unread', 0);
    }

    public function test_absence_says_who_still_needs_a_call(): void
    {
        $date = $this->bookOnWebsite();

        Sanctum::actingAs($this->staff('reception'));
        $affected = collect($this->postJson('/api/reception/absences', ['doctorId' => 1, 'kind' => 'absent', 'date' => $date])
            ->assertOk()->json('data.affected'));
        $this->assertTrue($affected->contains('notified', true));

        $this->demoAccount();
        $this->assertContains('doctorAbsent', array_column($this->getJson('/api/notifications')->json('data.items'), 'type'));
    }

    public function test_each_one_listens_to_their_own_channel_only(): void
    {
        config([
            'broadcasting.default' => 'reverb',
            'broadcasting.connections.reverb.key' => 'test-key',
            'broadcasting.connections.reverb.secret' => 'test-secret',
            'broadcasting.connections.reverb.app_id' => 'test-app',
        ]);
        require base_path('routes/channels.php');

        $account = Account::where('phone', '07903334455')->firstOrFail();
        $user = $this->staff('reception');
        $auth = fn (string $channel) => $this->postJson('/api/broadcasting/auth', ['socket_id' => '1.2', 'channel_name' => $channel]);

        $auth("private-account.{$account->id}")->assertUnauthorized();

        Sanctum::actingAs($account);
        $auth("private-account.{$account->id}")->assertOk()->assertJsonStructure(['auth']);
        $auth('private-account.999')->assertForbidden();
        $auth("private-user.{$user->id}")->assertForbidden();

        Sanctum::actingAs($user);
        $auth("private-user.{$user->id}")->assertOk();
        $auth("private-account.{$account->id}")->assertForbidden();
    }
}
