<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invoices', function (Blueprint $table) {
            $table->unsignedBigInteger('appointment_id')->nullable()->change();
            $table->foreignId('lab_request_id')->nullable()->unique()->constrained();
        });

        Schema::table('lab_requests', function (Blueprint $table) {
            $table->string('result_path')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('invoices', fn (Blueprint $table) => $table->dropConstrainedForeignId('lab_request_id'));
        Schema::table('lab_requests', fn (Blueprint $table) => $table->dropColumn('result_path'));
    }
};
