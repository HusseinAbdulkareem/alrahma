<?php

namespace App\Support;

use App\Models\Setting;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

class SettlementPeriod
{
    public const TYPES = ['weekly', 'biweekly', 'monthly'];

    public static function type(): string
    {
        $type = Setting::policies()['settlementPeriod'] ?? 'monthly';

        return in_array($type, self::TYPES, true) ? $type : 'monthly';
    }

    public static function keyFor(CarbonInterface $date, ?string $type = null): string
    {
        $date = CarbonImmutable::parse($date);

        return match ($type ?? self::type()) {
            'weekly' => $date->startOfWeek(CarbonInterface::SATURDAY)->format('Y-m-d'),
            'biweekly' => $date->format('Y-m').($date->day <= 15 ? '-1' : '-2'),
            default => $date->format('Y-m'),
        };
    }

    public static function range(string $key): array
    {
        return match (strlen($key)) {
            10 => [$from = CarbonImmutable::parse($key), $from->addDays(6)],
            9 => self::half($key),
            default => [$from = CarbonImmutable::parse("$key-01"), $from->endOfMonth()->startOfDay()],
        };
    }

    public static function valid(string $key): bool
    {
        return (bool) preg_match('/^\d{4}-\d{2}(-[12]|-\d{2})?$/', $key) && self::parses($key);
    }

    public static function ended(string $key): bool
    {
        return self::range($key)[1]->lt(CarbonImmutable::today());
    }

    public static function payableFrom(string $key): CarbonImmutable
    {
        return self::range($key)[1]->addDay();
    }

    public static function daysUntilPayable(string $key): int
    {
        return max(0, (int) CarbonImmutable::today()->diffInDays(self::payableFrom($key), false));
    }

    public static function contains(string $key, CarbonInterface $date): bool
    {
        [$from, $to] = self::range($key);
        $day = CarbonImmutable::parse($date)->startOfDay();

        return $day->gte($from) && $day->lte($to);
    }

    public static function overlaps(string $a, string $b): bool
    {
        [$a1, $a2] = self::range($a);
        [$b1, $b2] = self::range($b);

        return $a1->lte($b2) && $b1->lte($a2);
    }

    public static function recent(int $count = 12): array
    {
        $type = self::type();
        $today = CarbonImmutable::today();
        $cursor = $today;
        $list = [];

        for ($i = 0; $i < $count; $i++) {
            $key = self::keyFor($cursor, $type);
            [$from, $to] = self::range($key);
            $list[] = ['key' => $key, 'from' => $from->format('Y-m-d'), 'to' => $to->format('Y-m-d')];
            $cursor = $from->subDay();
        }

        return $list;
    }

    private static function half(string $key): array
    {
        $first = CarbonImmutable::parse(substr($key, 0, 7).'-01');

        return str_ends_with($key, '-1')
            ? [$first, $first->addDays(14)]
            : [$first->addDays(15), $first->endOfMonth()->startOfDay()];
    }

    private static function parses(string $key): bool
    {
        try {
            self::range($key);

            return true;
        } catch (\Throwable) {
            return false;
        }
    }
}
