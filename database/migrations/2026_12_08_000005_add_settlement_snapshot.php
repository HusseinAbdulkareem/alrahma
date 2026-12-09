<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('settlements', function (Blueprint $table) {
            $table->unsignedBigInteger('collected')->nullable();
            $table->unsignedBigInteger('clinic_share')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('settlements', fn (Blueprint $table) => $table->dropColumn(['collected', 'clinic_share']));
    }
};
