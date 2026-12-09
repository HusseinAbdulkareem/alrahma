<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;

class BackupDatabase extends Command
{
    protected $signature = 'clinic:backup';

    protected $description = 'نسخة احتياطية من قاعدة البيانات';

    private const KEEP = 14;

    public function handle(): int
    {
        $db = config('database.connections.'.config('database.default'));
        $dir = storage_path('app/private/backups');
        File::ensureDirectoryExists($dir);
        $file = $dir.'/'.$db['database'].'-'.now()->format('Y-m-d-His').'.dump';

        $result = Process::env(['PGPASSWORD' => (string) $db['password']])->timeout(600)->run([
            config('clinic.pg_dump'), '-h', $db['host'], '-p', (string) $db['port'], '-U', $db['username'],
            '-Fc', '-f', $file, $db['database'],
        ]);

        if ($result->failed()) {
            File::delete($file);
            $this->error('فشلت النسخة: '.trim($result->errorOutput()));

            return self::FAILURE;
        }

        collect(File::glob($dir.'/'.$db['database'].'-*.dump'))->sort()->reverse()->slice(self::KEEP)->each(fn ($old) => File::delete($old));
        $this->info('تمت النسخة: '.basename($file));

        return self::SUCCESS;
    }
}
