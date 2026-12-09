<?php

use App\Models\Account;
use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('account.{id}', fn ($user, $id) => $user instanceof Account && (string) $user->id === (string) $id);

Broadcast::channel('user.{id}', fn ($user, $id) => $user instanceof User && $user->is_active && (string) $user->id === (string) $id);
