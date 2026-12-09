<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_sessions', function (Blueprint $table) {
            $table->id();
            $table->string('token', 64)->unique();
            $table->foreignId('appointment_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedInteger('amount');
            $table->string('status', 10)->default('pending');
            $table->string('card_last4', 4)->nullable();
            $table->dateTime('expires_at');
            $table->dateTime('paid_at')->nullable();
            $table->timestamps();
        });

        DB::statement('drop index appointments_one_per_slot');
        DB::statement("create unique index appointments_one_per_slot on appointments (doctor_id, date, time) where status in ('booked', 'pendingPayment')");
    }

    public function down(): void
    {
        DB::statement('drop index appointments_one_per_slot');
        DB::statement("create unique index appointments_one_per_slot on appointments (doctor_id, date, time) where status = 'booked'");
        Schema::dropIfExists('payment_sessions');
    }
};
