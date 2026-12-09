<?php

use App\Support\Backfill;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            $table->unsignedInteger('discount')->default(0);
            $table->string('discount_reason')->nullable();
            $table->unsignedInteger('clinic_share')->nullable();
        });

        Schema::table('invoice_services', function (Blueprint $table) {
            $table->foreignId('lab_request_id')->nullable()->constrained()->nullOnDelete();
        });

        Schema::table('lab_requests', function (Blueprint $table) {
            $table->string('result_kind', 10)->nullable();
            $table->string('result_unit', 20)->nullable();
            $table->decimal('result_min', 10, 2)->nullable();
            $table->decimal('result_max', 10, 2)->nullable();
        });

        Schema::table('visits', function (Blueprint $table) {
            $table->foreignId('appointment_id')->nullable()->constrained()->nullOnDelete();
        });

        Schema::table('prescriptions', function (Blueprint $table) {
            $table->dateTime('cancelled_at')->nullable();
        });

        Schema::create('visit_changes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('visit_id')->constrained()->cascadeOnDelete();
            $table->json('previous');
            $table->string('reason');
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('by_name');
            $table->dateTime('changed_at');
        });

        Backfill::run();
    }

    public function down(): void
    {
        Schema::dropIfExists('visit_changes');
        Schema::table('prescriptions', fn (Blueprint $table) => $table->dropColumn('cancelled_at'));
        Schema::table('visits', fn (Blueprint $table) => $table->dropConstrainedForeignId('appointment_id'));
        Schema::table('lab_requests', fn (Blueprint $table) => $table->dropColumn(['result_kind', 'result_unit', 'result_min', 'result_max']));
        Schema::table('invoice_services', fn (Blueprint $table) => $table->dropConstrainedForeignId('lab_request_id'));
        Schema::table('invoices', fn (Blueprint $table) => $table->dropColumn(['discount', 'discount_reason', 'clinic_share']));
    }
};
