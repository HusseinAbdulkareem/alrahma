<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Notifications\ClinicNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        return $this->ok([
            'channel' => $user->receivesBroadcastNotificationsOn(),
            'socket' => $this->socket($request),
            'unread' => $user->unreadNotifications()->count(),
            'items' => $user->notifications()->limit(50)->get()->map(fn ($n) => [
                'id' => $n->id,
                'type' => $n->data['kind'],
            ] + ClinicNotification::text($n->data['kind'], $n->data['params']) + [
                'data' => $n->data['params'],
                'readAt' => $n->read_at?->format('Y-m-d\TH:i'),
                'createdAt' => $n->created_at->format('Y-m-d\TH:i'),
            ]),
        ]);
    }

    private function socket(Request $request): ?array
    {
        $reverb = config('broadcasting.connections.reverb');

        if (config('broadcasting.default') !== 'reverb' || blank($reverb['key'])) {
            return null;
        }

        $host = $reverb['options']['host'];

        return [
            'key' => $reverb['key'],
            'host' => in_array($host, ['localhost', '127.0.0.1'], true) ? $request->getHost() : $host,
            'port' => (int) $reverb['options']['port'],
            'tls' => $reverb['options']['useTLS'],
        ];
    }

    public function read(Request $request, string $notification): JsonResponse
    {
        $request->user()->notifications()->whereKey($notification)->firstOrFail()->markAsRead();

        return $this->ok();
    }

    public function readAll(Request $request): JsonResponse
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        return $this->ok();
    }
}
