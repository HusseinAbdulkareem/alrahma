<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Notification;

class ClinicNotification extends Notification
{
    public function __construct(public string $kind, public array $params = []) {}

    public function via(object $notifiable): array
    {
        return ['database', 'broadcast'];
    }

    public function toDatabase(object $notifiable): array
    {
        return ['kind' => $this->kind, 'params' => $this->params];
    }

    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        $arabic = self::text($this->kind, $this->params, 'ar');
        $english = self::text($this->kind, $this->params, 'en');

        return (new BroadcastMessage($arabic + [
            'titleEn' => $english['title'],
            'bodyEn' => $english['body'],
            'data' => $this->params,
        ]))->onConnection('sync');
    }

    public function broadcastType(): string
    {
        return $this->kind;
    }

    public static function text(string $kind, array $params, ?string $locale = null): array
    {
        return [
            'title' => __("notify.$kind.title", [], $locale),
            'body' => __("notify.$kind.body", $params, $locale),
        ];
    }
}
