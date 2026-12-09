<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('settlements', fn (Blueprint $table) => $table->renameColumn('month', 'period'));
        Schema::table('settlements', fn (Blueprint $table) => $table->string('period', 10)->change());
        Schema::table('settings', fn (Blueprint $table) => $table->string('value', 32)->change());
    }

    public function down(): void
    {
        Schema::table('settlements', fn (Blueprint $table) => $table->renameColumn('period', 'month'));
        Schema::table('settings', fn (Blueprint $table) => $table->unsignedInteger('value')->change());
    }
};
