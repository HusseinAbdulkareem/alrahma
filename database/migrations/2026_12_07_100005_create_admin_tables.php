<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('settlements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->constrained();
            $table->string('month', 7);
            $table->unsignedInteger('visits');
            $table->boolean('is_paid')->default(false);
            $table->date('paid_at')->nullable();
            $table->unique(['doctor_id', 'month']);
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('user_name');
            $table->string('role');
            $table->string('action', 20);
            $table->string('target');
            $table->dateTime('created_at')->index();
        });

        Schema::create('file_accesses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('user_name');
            $table->string('role');
            $table->string('basis', 20);
            $table->dateTime('accessed_at')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('file_accesses');
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('settlements');
    }
};
