<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('visits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained();
            $table->foreignId('doctor_id')->constrained();
            $table->date('date');
            $table->string('diagnosis');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->index(['patient_id', 'doctor_id']);
        });

        Schema::create('prescriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->index()->constrained();
            $table->foreignId('doctor_id')->constrained();
            $table->dateTime('issued_at');
            $table->dateTime('dispensed_at')->nullable();
            $table->foreignId('dispensed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('prescription_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prescription_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('dose')->nullable();
            $table->unsignedSmallInteger('qty');
            $table->unsignedSmallInteger('dispensed_qty')->nullable();
        });

        Schema::create('lab_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->index()->constrained();
            $table->foreignId('doctor_id')->nullable()->constrained();
            $table->foreignId('service_id')->constrained();
            $table->dateTime('requested_at');
            $table->string('status', 10)->default('pending');
            $table->string('result_value')->nullable();
            $table->string('result_file')->nullable();
            $table->timestamps();
        });

        Schema::create('lab_result_changes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lab_request_id')->constrained()->cascadeOnDelete();
            $table->string('previous');
            $table->string('reason');
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('by_name');
            $table->dateTime('changed_at');
        });
    }

    public function down(): void
    {
        foreach (['lab_result_changes', 'lab_requests', 'prescription_items', 'prescriptions', 'visits'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
