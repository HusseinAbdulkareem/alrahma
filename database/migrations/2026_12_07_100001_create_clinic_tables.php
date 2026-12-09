<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->string('key')->primary();
            $table->unsignedInteger('value');
        });

        Schema::create('doctors', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('specialty');
            $table->string('phone', 11);
            $table->unsignedSmallInteger('new_visit_minutes');
            $table->unsignedSmallInteger('follow_up_minutes');
            $table->unsignedInteger('consultation_fee');
            $table->unsignedInteger('clinic_share');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->constrained()->cascadeOnDelete();
            $table->string('day', 3);
            $table->time('from_time');
            $table->time('to_time');
            $table->index(['doctor_id', 'day']);
        });

        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('category', 20);
            $table->unsignedInteger('price');
            $table->string('currency', 3)->default('IQD');
            $table->boolean('is_active')->default(true);
            $table->string('result_kind', 10)->nullable();
            $table->string('result_unit', 20)->nullable();
            $table->decimal('result_min', 10, 2)->nullable();
            $table->decimal('result_max', 10, 2)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('services');
        Schema::dropIfExists('schedules');
        Schema::dropIfExists('doctors');
        Schema::dropIfExists('settings');
    }
};
