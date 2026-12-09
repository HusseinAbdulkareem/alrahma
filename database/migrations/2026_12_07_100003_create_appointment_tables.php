<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained();
            $table->foreignId('doctor_id')->constrained();
            $table->date('date');
            $table->time('time');
            $table->string('visit_type', 10);
            $table->string('status', 10)->default('booked');
            $table->timestamps();
            $table->index(['doctor_id', 'date']);
        });

        DB::statement("create unique index appointments_one_per_slot on appointments (doctor_id, date, time) where status = 'booked'");

        Schema::create('tickets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('appointment_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('status', 10);
            $table->time('arrived_at')->nullable();
            $table->timestamps();
        });

        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('appointment_id')->unique()->constrained();
            $table->unsignedInteger('consultation_fee');
            $table->timestamps();
        });

        Schema::create('invoice_services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained()->cascadeOnDelete();
            $table->foreignId('service_id')->constrained();
            $table->unsignedInteger('price');
            $table->string('currency', 3);
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('invoice_id')->constrained();
            $table->string('kind', 10);
            $table->integer('amount');
            $table->dateTime('paid_at');
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('by_name');
            $table->string('note')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['payments', 'invoice_services', 'invoices', 'tickets', 'appointments'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
