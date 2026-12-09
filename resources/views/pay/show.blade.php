<!doctype html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <meta name="referrer" content="no-referrer">
    <title>الدفع | مجمع الرحمة الطبي</title>
    <style>
        :root { --blue: hsl(221 71% 42%); --navy: hsl(225 65% 22%); --ink: hsl(225 45% 14%); --muted: hsl(220 22% 45%);
                --bg: hsl(218 67% 98%); --line: hsl(220 47% 89%); --ok: hsl(152 72% 24%); --bad: hsl(0 70% 40%); --warn: hsl(32 92% 26%); }
        * { box-sizing: border-box; margin: 0; }
        body { font-family: Cairo, "Geeza Pro", Tahoma, sans-serif; background: var(--bg); color: var(--ink); padding: 16px; line-height: 1.6; }
        main { max-width: 420px; margin: 0 auto; }
        header { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
        header img { width: 44px; height: 44px; object-fit: contain; }
        header b { color: var(--navy); }
        .card { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 18px; margin-bottom: 12px; }
        .amount { background: var(--navy); color: #fff; border: 0; text-align: center; }
        .amount strong { display: block; font-size: 30px; }
        .amount span { font-size: 13px; opacity: .8; }
        dl { display: grid; grid-template-columns: auto 1fr; gap: 6px 16px; font-size: 14px; }
        dt { color: var(--muted); }
        dd { font-weight: 700; text-align: left; }
        label { display: block; font-size: 13px; font-weight: 700; margin-bottom: 4px; }
        input { width: 100%; font: inherit; font-size: 16px; padding: 11px 12px; border: 1px solid hsl(220 22% 66%); border-radius: 8px; direction: ltr; text-align: left; margin-bottom: 12px; }
        input:focus-visible, button:focus-visible, a:focus-visible { outline: 3px solid var(--blue); outline-offset: 2px; }
        .row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        button, .btn { display: block; width: 100%; font: inherit; font-weight: 700; padding: 13px; border-radius: 8px; border: 0; cursor: pointer; text-align: center; text-decoration: none; }
        .primary { background: var(--blue); color: #fff; }
        .plain { background: transparent; color: var(--muted); font-weight: 400; }
        .error { background: hsl(0 80% 96%); color: var(--bad); border-radius: 8px; padding: 10px 12px; font-size: 14px; margin-bottom: 12px; }
        .state { text-align: center; }
        .state .icon { width: 56px; height: 56px; border-radius: 50%; margin: 0 auto 10px; display: grid; place-items: center; font-size: 30px; color: #fff; }
        .state h1 { font-size: 20px; }
        .state p { color: var(--muted); font-size: 14px; }
        .hint { font-size: 12px; color: var(--muted); margin-top: 10px; text-align: center; }
        .hint bdi { white-space: nowrap; }
        bdi { direction: ltr; unicode-bidi: isolate; }
    </style>
</head>
<body>
<main>
    <header>
        <img src="/logo.png" alt="">
        <b>مجمع الرحمة الطبي</b>
    </header>


    @if (session('error'))
        <p class="error" role="alert">{{ session('error') }}</p>
    @endif

    @if ($session->status === 'pending')
        <section class="card amount">
            <span>عربون الحجز</span>
            <strong>{{ number_format($session->amount) }} د.ع</strong>
            <span>الوقت محجوز لك حتى الساعة <bdi>{{ $session->expires_at->format('H:i') }}</bdi></span>
        </section>
    @else
        <section class="card state" role="status">
            @if ($session->status === 'paid')
                <div class="icon" style="background: var(--ok)">✓</div>
                <h1>تم الدفع وتأكد الحجز</h1>
                <p>{{ number_format($session->amount) }} د.ع، بطاقة تنتهي بـ <bdi>{{ $session->card_last4 }}</bdi></p>
            @else
                <div class="icon" style="background: var(--bad)">✕</div>
                <h1>{{ $session->status === 'expired' ? 'انتهت مهلة الدفع' : 'أُلغي الدفع' }}</h1>
                <p>لم يتأكد الحجز، يمكنك الحجز من جديد.</p>
            @endif
        </section>
    @endif

    @if ($appointment)
        <section class="card">
            <dl>
                <dt>المراجع</dt><dd>{{ $appointment->patient->name }}</dd>
                <dt>الطبيب</dt><dd>{{ $appointment->doctor->name }}</dd>
                <dt>التاريخ</dt><dd><bdi>{{ $appointment->date->format('Y-m-d') }}</bdi></dd>
                <dt>الوقت</dt><dd><bdi>{{ substr($appointment->time, 0, 5) }}</bdi></dd>
            </dl>
        </section>
    @endif

    @if ($session->status === 'pending')
        <form class="card" method="post" action="{{ route('pay.submit', $session->token) }}">
            @csrf
            <label for="card">رقم البطاقة</label>
            <input id="card" name="card" inputmode="numeric" autocomplete="off" maxlength="19" placeholder="4242 4242 4242 4242" required>
            <div class="row">
                <div>
                    <label for="expiry">الانتهاء</label>
                    <input id="expiry" name="expiry" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="MM/YY" required>
                </div>
                <div>
                    <label for="cvv">CVV</label>
                    <input id="cvv" name="cvv" inputmode="numeric" autocomplete="off" maxlength="3" placeholder="123" required>
                </div>
            </div>
            <button class="primary">ادفع {{ number_format($session->amount) }} د.ع</button>
            <p class="hint">للتجربة: <bdi>4242 4242 4242 4242</bdi> تنجح<br><bdi>4000 0000 0000 0002</bdi> تُرفض</p>
        </form>
        <script>
            // أرقام فقط، ويُرتّب الإدخال أثناء الكتابة: البطاقة 4-4-4-4 والانتهاء MM/YY
            const digits = (el, max) => el.value
                .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
                .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
                .replace(/\D/g, '')
                .slice(0, max);
            const bind = (id, max, format) => document.getElementById(id).addEventListener('input', (e) => {
                e.target.value = format(digits(e.target, max));
            });
            bind('card', 16, (v) => v.replace(/(\d{4})(?=\d)/g, '$1 '));
            bind('expiry', 4, (v) => (v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v));
            bind('cvv', 3, (v) => v);
        </script>
        <form method="post" action="{{ route('pay.cancel', $session->token) }}">
            @csrf
            <button class="plain">إلغاء</button>
        </form>
    @else
        <a class="btn primary" href="{{ $portal }}">العودة إلى الموقع</a>
    @endif
</main>
</body>
</html>
