<?php

namespace App\Support;

class Input
{
    public static function digits(mixed $value): string
    {
        if (! is_scalar($value)) {
            return '';
        }

        return strtr(trim((string) $value), [
            '٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4', '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9',
            '۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4', '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9',
        ]);
    }

    public static function name(mixed $value): string
    {
        return is_string($value) ? trim(preg_replace('/\s+/u', ' ', $value)) : '';
    }
}
