<?php

return [
    'booked' => ['title' => 'تم تأكيد الحجز', 'body' => ':patient: موعدك مع :doctor يوم :date الساعة :time'],
    'rescheduled' => ['title' => 'تغيّر موعدك', 'body' => ':patient: أصبح موعدك مع :doctor يوم :date الساعة :time'],
    'cancelled' => ['title' => 'أُلغي الموعد', 'body' => ':patient: أُلغي موعدك مع :doctor يوم :date الساعة :time'],
    'doctorAbsent' => ['title' => 'الطبيب غائب', 'body' => ':patient: لا دوام لـ:doctor يوم :date، اختر موعداً آخر'],
    'doctorDelay' => ['title' => 'الطبيب متأخر', 'body' => ':patient: سيتأخر :doctor مدة :minutes دقيقة يوم :date'],
    'yourTurn' => ['title' => 'حان دورك', 'body' => ':patient: تفضّل إلى غرفة :doctor'],
    'prescriptionIssued' => ['title' => 'وصفة جديدة', 'body' => ':patient: كتب لك :doctor وصفة، يمكنك استلامها من الصيدلية'],
    'testsRequested' => ['title' => 'تحاليل مطلوبة', 'body' => ':patient: طلب :doctor تحاليل، راجع المختبر'],
    'labReady' => ['title' => 'النتيجة جاهزة', 'body' => ':patient: أصبحت نتيجة :test في ملفك'],
    'refunded' => ['title' => 'تم إرجاع مبلغ', 'body' => ':patient: أُرجع إليك :amount د.ع'],

    'onlineBooking' => ['title' => 'حجز من الموقع', 'body' => ':patient مع :doctor يوم :date الساعة :time'],
    'onlineReschedule' => ['title' => 'مراجع غيّر موعده', 'body' => ':patient مع :doctor، الموعد الجديد يوم :date الساعة :time'],
    'onlineCancel' => ['title' => 'مراجع ألغى موعده', 'body' => ':patient مع :doctor يوم :date الساعة :time'],
    'refundDue' => ['title' => 'مبلغ واجب الإرجاع', 'body' => ':patient: :amount د.ع بعد إلغاء الموعد'],
    'patientArrived' => ['title' => 'وصل مريض', 'body' => ':patient في الانتظار'],
    'newPrescription' => ['title' => 'وصفة جديدة', 'body' => ':patient من :doctor'],
    'newLabRequest' => ['title' => 'طلب تحليل جديد', 'body' => ':patient من :doctor (:count)'],
    'labResult' => ['title' => 'نتيجة تحليل', 'body' => 'نتيجة :test للمريض :patient جاهزة'],
    'labCancelled' => ['title' => 'أُلغي تحليل', 'body' => ':test للمريض :patient'],
    'prescriptionChanged' => ['title' => 'عُدّلت وصفة', 'body' => ':patient من :doctor'],
    'prescriptionCancelled' => ['title' => 'أُلغيت وصفة', 'body' => ':patient من :doctor'],
    'mustRebook' => ['title' => 'اختر موعداً آخر', 'body' => ':patient: لم يعد موعدك مع :doctor يوم :date الساعة :time متاحاً'],
];
