<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('accounts', function (Blueprint $table) {
            $table->id();
            $table->string('phone', 11)->unique();
            $table->timestamps();
        });

        Schema::create('patients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('account_id')->nullable()->constrained()->nullOnDelete();
            $table->string('relation', 10)->nullable();
            $table->string('name');
            $table->string('phone', 11)->nullable()->index();
            $table->string('gender', 6);
            $table->date('birth_date');
            $table->unsignedSmallInteger('no_show_count')->default(0);
            $table->timestamps();
            $table->index(['name', 'birth_date']);
        });

        DB::statement("create unique index patients_one_self_per_account on patients (account_id) where relation = 'self'");
    }

    public function down(): void
    {
        Schema::dropIfExists('patients');
        Schema::dropIfExists('accounts');
    }
};
