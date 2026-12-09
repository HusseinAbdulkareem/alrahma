<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('prescription_dispenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prescription_id')->constrained()->cascadeOnDelete();
            $table->foreignId('dispensed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('dispensed_at');
            $table->unsignedBigInteger('total')->default(0);
        });

        Schema::create('prescription_dispense_lines', function (Blueprint $table) {
            $table->id();
            $table->foreignId('dispense_id')->constrained('prescription_dispenses')->cascadeOnDelete();
            $table->foreignId('prescription_item_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('qty');
            $table->unsignedInteger('unit_price')->default(0);
        });

        foreach (DB::table('prescriptions')->whereNotNull('dispensed_at')->get() as $p) {
            $items = DB::table('prescription_items')->where('prescription_id', $p->id)->where('dispensed_qty', '>', 0)->get();
            $id = DB::table('prescription_dispenses')->insertGetId([
                'prescription_id' => $p->id, 'dispensed_by' => $p->dispensed_by, 'dispensed_at' => $p->dispensed_at,
                'total' => (int) $items->sum(fn ($i) => $i->dispensed_qty * (int) $i->unit_price),
            ]);
            foreach ($items as $i) {
                DB::table('prescription_dispense_lines')->insert([
                    'dispense_id' => $id, 'prescription_item_id' => $i->id, 'qty' => $i->dispensed_qty, 'unit_price' => (int) $i->unit_price,
                ]);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('prescription_dispense_lines');
        Schema::dropIfExists('prescription_dispenses');
    }
};
