<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('medicines', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150)->unique();
            $table->unsignedInteger('unit_price');
            $table->unsignedInteger('stock')->default(0);
            $table->date('expires_at');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::table('prescription_items', function (Blueprint $table) {
            $table->foreignId('medicine_id')->nullable()->constrained()->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('prescription_items', fn (Blueprint $table) => $table->dropConstrainedForeignId('medicine_id'));
        Schema::dropIfExists('medicines');
    }
};
