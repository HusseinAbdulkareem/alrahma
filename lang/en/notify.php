<?php

return [
    'booked' => ['title' => 'Booking confirmed', 'body' => ':patient: your appointment with :doctor is on :date at :time'],
    'rescheduled' => ['title' => 'Your appointment moved', 'body' => ':patient: your appointment with :doctor is now on :date at :time'],
    'cancelled' => ['title' => 'Appointment cancelled', 'body' => ':patient: your appointment with :doctor on :date at :time was cancelled'],
    'doctorAbsent' => ['title' => 'Doctor is away', 'body' => ':patient: :doctor is away on :date, please pick another time'],
    'doctorDelay' => ['title' => 'Doctor is late', 'body' => ':patient: :doctor is running :minutes minutes late on :date'],
    'yourTurn' => ['title' => 'It is your turn', 'body' => ':patient: please go in to :doctor'],
    'prescriptionIssued' => ['title' => 'New prescription', 'body' => ':patient: :doctor wrote you a prescription, collect it at the pharmacy'],
    'testsRequested' => ['title' => 'Tests requested', 'body' => ':patient: :doctor requested tests, please visit the lab'],
    'labReady' => ['title' => 'Result ready', 'body' => ':patient: your :test result is in your file'],
    'refunded' => ['title' => 'Refund made', 'body' => ':patient: :amount IQD was returned to you'],

    'onlineBooking' => ['title' => 'Website booking', 'body' => ':patient with :doctor on :date at :time'],
    'onlineReschedule' => ['title' => 'A patient moved an appointment', 'body' => ':patient with :doctor is now on :date at :time'],
    'onlineCancel' => ['title' => 'A patient cancelled', 'body' => ':patient with :doctor on :date at :time'],
    'refundDue' => ['title' => 'Refund due', 'body' => ':patient: :amount IQD after a cancellation'],
    'patientArrived' => ['title' => 'Patient arrived', 'body' => ':patient is waiting'],
    'newPrescription' => ['title' => 'New prescription', 'body' => ':patient from :doctor'],
    'newLabRequest' => ['title' => 'New test request', 'body' => ':patient from :doctor (:count)'],
    'labResult' => ['title' => 'Test result', 'body' => 'The :test result for :patient is ready'],
    'labCancelled' => ['title' => 'Test cancelled', 'body' => ':test for :patient'],
    'prescriptionChanged' => ['title' => 'Prescription changed', 'body' => ':patient from :doctor'],
    'prescriptionCancelled' => ['title' => 'Prescription cancelled', 'body' => ':patient from :doctor'],
    'mustRebook' => ['title' => 'Please pick another time', 'body' => ':patient: your appointment with :doctor on :date at :time is no longer available'],
];
