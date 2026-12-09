<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invoice_services', function (Blueprint $table) {
            $table->unsignedInteger('usd_price')->nullable();
            $table->unsignedInteger('usd_rate')->nullable();
        });

        Schema::table('appointments', function (Blueprint $table) {
            $table->boolean('deposit_forfeited')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('invoice_services', fn (Blueprint $table) => $table->dropColumn(['usd_price', 'usd_rate']));
        Schema::table('appointments', fn (Blueprint $table) => $table->dropColumn('deposit_forfeited'));
    }
};
