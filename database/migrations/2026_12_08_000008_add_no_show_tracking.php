<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            $table->dateTime('last_no_show_at')->nullable();
        });

        Schema::table('tickets', function (Blueprint $table) {
            $table->boolean('counted')->default(false);
        });

        DB::table('patients')->where('no_show_count', '>', 0)->update(['last_no_show_at' => now()]);
        DB::table('tickets')->where('status', 'noShow')->update(['counted' => true]);
    }

    public function down(): void
    {
        Schema::table('patients', fn (Blueprint $table) => $table->dropColumn('last_no_show_at'));
        Schema::table('tickets', fn (Blueprint $table) => $table->dropColumn('counted'));
    }
};
