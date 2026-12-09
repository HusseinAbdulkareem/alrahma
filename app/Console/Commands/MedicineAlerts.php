<?php

namespace App\Console\Commands;

use App\Models\Medicine;
use App\Services\Notifier;
use Illuminate\Console\Command;

class MedicineAlerts extends Command
{
    protected $signature = 'clinic:medicine-alerts';

    protected $description = 'تنبيه الصيدلية بالأدوية القليلة أو القريبة من انتهاء الصلاحية';

    public function handle(): int
    {
        $counts = Medicine::where('is_active', true)->get()->countBy(fn (Medicine $m) => $m->status());

        $low = $counts->get('low', 0) + $counts->get('out', 0);
        $expiring = $counts->get('expiring', 0);
        $expired = $counts->get('expired', 0);

        if ($low + $expiring + $expired > 0) {
            Notifier::role('pharmacy', 'medicineDigest', compact('low', 'expiring', 'expired'));
        }

        $this->info("قليل: {$low}، قريب الانتهاء: {$expiring}، منتهٍ: {$expired}");

        return self::SUCCESS;
    }
}
