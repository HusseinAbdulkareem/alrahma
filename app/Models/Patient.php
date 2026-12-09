<?php

namespace App\Models;

use App\Enums\AppointmentStatus;
use App\Enums\Gender;
use App\Enums\Relation;
use App\Enums\TicketStatus;
use App\Exceptions\ClinicException;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['account_id', 'relation', 'name', 'phone', 'gender', 'birth_date', 'no_show_count', 'last_no_show_at'])]
class Patient extends Model
{
    protected function casts(): array
    {
        return ['relation' => Relation::class, 'gender' => Gender::class, 'birth_date' => 'date:Y-m-d', 'last_no_show_at' => 'datetime'];
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
    }

    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }

    public function visits(): HasMany
    {
        return $this->hasMany(Visit::class);
    }

    public function prescriptions(): HasMany
    {
        return $this->hasMany(Prescription::class);
    }

    public function labRequests(): HasMany
    {
        return $this->hasMany(LabRequest::class);
    }

    public function noShows(): int
    {
        $days = Setting::policies()['noShowBlockDays'];

        if ($this->last_no_show_at && $this->last_no_show_at->copy()->addDays($days)->isPast()) {
            return 0;
        }

        return (int) $this->no_show_count;
    }

    public function addNoShow(): void
    {
        $this->update(['no_show_count' => $this->noShows() + 1, 'last_no_show_at' => now()]);
    }

    public function removeNoShow(): void
    {
        $this->update(['no_show_count' => max(0, $this->no_show_count - 1)]);
    }

    public function hasUpcoming(): bool
    {
        return $this->appointments()->with('ticket')
            ->whereIn('status', [AppointmentStatus::Booked, AppointmentStatus::PendingPayment, AppointmentStatus::NeedsRebook, AppointmentStatus::WalkIn])
            ->whereDate('date', '>=', today())
            ->get()
            ->contains(fn ($a) => ! in_array($a->displayStatus(), [TicketStatus::Done->value, TicketStatus::NoShow->value], true));
    }

    public static function existsFor(string $name, string $birthDate, ?int $exceptId = null): bool
    {
        return static::where('name', $name)->whereDate('birth_date', $birthDate)
            ->when($exceptId, fn ($q) => $q->whereKeyNot($exceptId))
            ->exists();
    }

    public static function attachTo(Account $account, Relation $relation, array $data): self
    {
        if (! static::existsFor($data['name'], $data['birthDate'])) {
            return static::create([
                'account_id' => $account->id, 'relation' => $relation, 'name' => $data['name'],
                'phone' => $account->phone, 'gender' => $data['gender'], 'birth_date' => $data['birthDate'],
            ]);
        }

        $patient = static::where('name', $data['name'])->whereDate('birth_date', $data['birthDate'])
            ->whereNull('account_id')->where('phone', $account->phone)->lockForUpdate()->first()
            ?? throw new ClinicException('duplicatePatient');

        $patient->update(['account_id' => $account->id, 'relation' => $relation]);

        return $patient;
    }
}
