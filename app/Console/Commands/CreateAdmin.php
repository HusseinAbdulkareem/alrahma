<?php

namespace App\Console\Commands;

use App\Enums\Role;
use App\Models\User;
use App\Support\Input;
use Illuminate\Console\Command;

class CreateAdmin extends Command
{
    protected $signature = 'clinic:admin {phone : رقم الهاتف (اسم الدخول)} {name? : الاسم}';

    protected $description = 'إنشاء حساب مدير أو تغيير كلمة مروره';

    public function handle(): int
    {
        $phone = Input::digits($this->argument('phone'));

        if (! preg_match('/^07\d{9}$/', $phone)) {
            $this->error('يجب أن يتكون رقم الهاتف من 11 رقماً ويبدأ بـ 07');

            return self::FAILURE;
        }

        $user = User::where('phone', $phone)->first();

        if ($user && $user->role !== Role::Admin) {
            $this->error('هذا الرقم يعود لموظف ليس مديراً');

            return self::FAILURE;
        }

        $name = $this->argument('name') ?? $user?->name ?? $this->ask('الاسم');
        $password = (string) $this->secret('كلمة المرور (8 أحرف على الأقل)');

        if (mb_strlen($password) < 8 || $password !== $this->secret('أعد كتابة كلمة المرور')) {
            $this->error('كلمة المرور قصيرة أو غير متطابقة');

            return self::FAILURE;
        }

        $user ??= new User(['phone' => $phone, 'role' => Role::Admin]);
        $user->fill(['name' => Input::name($name), 'password' => $password, 'is_active' => true])->save();
        $user->tokens()->delete();

        $this->info("حساب المدير جاهز: $phone");

        return self::SUCCESS;
    }
}
