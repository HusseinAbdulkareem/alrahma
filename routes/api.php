<?php

use App\Http\Controllers\Api\Accountant;
use App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClinicController;
use App\Http\Controllers\Api\Doctor;
use App\Http\Controllers\Api\Lab;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\Patient;
use App\Http\Controllers\Api\Pharmacy;
use App\Http\Controllers\Api\Reception;
use Illuminate\Support\Facades\Route;

Route::pattern('doctor', '[0-9]+');
Route::pattern('patient', '[0-9]+');
Route::pattern('appointment', '[0-9]+');
Route::pattern('lab', '[0-9]+');
Route::pattern('labRequest', '[0-9]+');
Route::pattern('prescription', '[0-9]+');
Route::pattern('invoice', '[0-9]+');
Route::pattern('payment', '[0-9]+');
Route::pattern('service', '[0-9]+');
Route::pattern('schedule', '[0-9]+');
Route::pattern('staff', '[0-9]+');

Route::get('policies', [ClinicController::class, 'policies']);
Route::get('doctors', [ClinicController::class, 'doctors']);

Route::middleware('throttle:10,1')->group(function () {
    Route::post('auth/login', [AuthController::class, 'login']);
    Route::post('patient/auth/code', [Patient\AuthController::class, 'sendCode']);
    Route::post('patient/auth/verify', [Patient\AuthController::class, 'verify']);
    Route::post('patient/auth/register', [Patient\AuthController::class, 'register']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::post('auth/password', [AuthController::class, 'password'])->middleware('throttle:10,1');

    Route::get('notifications', [NotificationController::class, 'index']);
    Route::post('notifications/read-all', [NotificationController::class, 'readAll']);
    Route::post('notifications/{notification}/read', [NotificationController::class, 'read'])->whereUuid('notification');

    Route::middleware('patient')->prefix('patient')->group(function () {
        Route::get('family', [Patient\FamilyController::class, 'index']);
        Route::post('family', [Patient\FamilyController::class, 'store']);
        Route::delete('family/{patient}', [Patient\FamilyController::class, 'destroy']);

        Route::get('doctors/{doctor}/availability', [Patient\AppointmentController::class, 'availability']);
        Route::get('appointments', [Patient\AppointmentController::class, 'index']);
        Route::post('appointments', [Patient\AppointmentController::class, 'store']);
        Route::patch('appointments/{appointment}', [Patient\AppointmentController::class, 'update']);
        Route::delete('appointments/{appointment}', [Patient\AppointmentController::class, 'destroy']);

        Route::get('file/{patient}', [Patient\FileController::class, 'show']);
        Route::get('file/{patient}/labs/{lab}', [Patient\FileController::class, 'labFile']);
        Route::delete('account', [Patient\AccountController::class, 'destroy']);
    });
});

Route::middleware(['auth:sanctum', 'role:reception'])->prefix('reception')->group(function () {
    Route::get('queue', [Reception\QueueController::class, 'index']);
    Route::post('queue/walk-in', [Reception\QueueController::class, 'walkIn']);
    Route::post('queue/{appointment}/check-in', [Reception\QueueController::class, 'checkIn']);
    Route::post('queue/{appointment}/no-show', [Reception\QueueController::class, 'noShow']);
    Route::post('queue/{appointment}/undo', [Reception\QueueController::class, 'undo']);

    Route::get('doctors/{doctor}/slots', [Reception\AppointmentController::class, 'slots']);
    Route::get('appointments', [Reception\AppointmentController::class, 'index']);
    Route::post('appointments', [Reception\AppointmentController::class, 'store']);
    Route::patch('appointments/{appointment}', [Reception\AppointmentController::class, 'update']);
    Route::delete('appointments/{appointment}', [Reception\AppointmentController::class, 'destroy']);

    Route::post('absences', [Reception\AbsenceController::class, 'store']);
    Route::delete('absences', [Reception\AbsenceController::class, 'destroy']);

    Route::get('patients', [Reception\PatientController::class, 'index']);
    Route::post('patients', [Reception\PatientController::class, 'store']);
    Route::put('patients/{patient}', [Reception\PatientController::class, 'update']);
});

Route::middleware(['auth:sanctum', 'role:doctor'])->prefix('doctor')->group(function () {
    Route::get('queue', [Doctor\QueueController::class, 'index']);
    Route::post('queue/{appointment}/start', [Doctor\QueueController::class, 'start']);
    Route::post('queue/{appointment}/finish', [Doctor\QueueController::class, 'finish']);
    Route::get('tests', [Doctor\QueueController::class, 'tests']);
    Route::get('account', [Doctor\AccountController::class, 'index']);
    Route::get('medicines', [Doctor\MedicineController::class, 'index']);

    Route::get('patients', [Doctor\PatientController::class, 'index']);
    Route::get('patients/{patient}', [Doctor\PatientController::class, 'show']);
    Route::post('patients/{patient}/prescriptions', [Doctor\PatientController::class, 'prescribe']);
    Route::get('patients/{patient}/labs/{lab}', [Doctor\PatientController::class, 'labFile']);

    Route::put('visits/{visit}', [Doctor\RecordController::class, 'updateVisit'])->whereNumber('visit');
    Route::put('prescriptions/{prescription}', [Doctor\RecordController::class, 'updatePrescription']);
    Route::delete('prescriptions/{prescription}', [Doctor\RecordController::class, 'cancelPrescription']);
    Route::post('lab-requests/{labRequest}/cancel', [Doctor\RecordController::class, 'cancelLab']);
});

Route::middleware(['auth:sanctum', 'role:lab'])->prefix('lab')->group(function () {
    Route::get('requests', [Lab\RequestController::class, 'index']);
    Route::get('options', [Lab\RequestController::class, 'options']);
    Route::get('patients', [Lab\RequestController::class, 'patients']);
    Route::post('requests', [Lab\RequestController::class, 'store']);
    Route::post('requests/{labRequest}/result', [Lab\RequestController::class, 'result']);
    Route::post('requests/{labRequest}/confirm', [Lab\RequestController::class, 'confirm']);
    Route::post('requests/{labRequest}/cancel', [Lab\RequestController::class, 'cancel']);
    Route::get('requests/{labRequest}/file', [Lab\RequestController::class, 'file']);
});

Route::middleware(['auth:sanctum', 'role:pharmacy'])->prefix('pharmacy')->group(function () {
    Route::get('prescriptions', [Pharmacy\PrescriptionController::class, 'index']);
    Route::get('prescriptions/{prescription}', [Pharmacy\PrescriptionController::class, 'show']);
    Route::post('prescriptions/{prescription}/dispense', [Pharmacy\PrescriptionController::class, 'dispense']);
    Route::post('prescriptions/{prescription}/dispenses/{dispense}/revert', [Pharmacy\PrescriptionController::class, 'revert']);
    Route::get('medicines', [Pharmacy\MedicineController::class, 'index']);
    Route::post('medicines', [Pharmacy\MedicineController::class, 'store']);
    Route::put('medicines/{medicine}', [Pharmacy\MedicineController::class, 'update']);
});

Route::middleware(['auth:sanctum', 'role:accountant'])->prefix('accountant')->group(function () {
    Route::get('invoices', [Accountant\InvoiceController::class, 'index']);
    Route::get('refunds-due', [Accountant\InvoiceController::class, 'refundsDue']);
    Route::get('invoices/{invoice}', [Accountant\InvoiceController::class, 'show']);
    Route::post('invoices/{invoice}/payments', [Accountant\InvoiceController::class, 'pay']);
    Route::post('invoices/{invoice}/refunds', [Accountant\InvoiceController::class, 'refund']);
    Route::put('invoices/{invoice}/discount', [Accountant\InvoiceController::class, 'discount']);
    Route::delete('invoices/{invoice}/services/{line}', [Accountant\InvoiceController::class, 'removeLine'])->whereNumber('line');
    Route::get('cashbox', [Accountant\ReportController::class, 'cashbox']);
    Route::get('debts', [Accountant\ReportController::class, 'debts']);
    Route::get('payments/{payment}/receipt', [Accountant\InvoiceController::class, 'receipt']);
});

Route::middleware(['auth:sanctum', 'role:accountant,admin'])->group(function () {
    Route::get('accountant/revenue', [Accountant\ReportController::class, 'revenue']);
    Route::get('pharmacy-accounts', [Pharmacy\AccountController::class, 'index']);
    Route::get('settlements', [Admin\SettlementController::class, 'index']);
    Route::post('settlements/pay', [Admin\SettlementController::class, 'pay']);
});

Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    Route::put('settings', [Admin\SettingsController::class, 'update']);
    Route::get('home', [Admin\HomeController::class, 'index']);

    Route::get('doctors', [Admin\DoctorController::class, 'index']);
    Route::post('doctors', [Admin\DoctorController::class, 'store']);
    Route::put('doctors/{doctor}', [Admin\DoctorController::class, 'update']);
    Route::delete('doctors/{doctor}', [Admin\DoctorController::class, 'destroy']);

    Route::get('doctors/{doctor}/schedules', [Admin\ScheduleController::class, 'index']);
    Route::post('doctors/{doctor}/schedules', [Admin\ScheduleController::class, 'store']);
    Route::put('schedules/{schedule}', [Admin\ScheduleController::class, 'update']);
    Route::delete('schedules/{schedule}', [Admin\ScheduleController::class, 'destroy']);

    Route::get('services', [Admin\ServiceController::class, 'index']);
    Route::post('services', [Admin\ServiceController::class, 'store']);
    Route::put('services/{service}', [Admin\ServiceController::class, 'update']);
    Route::delete('services/{service}', [Admin\ServiceController::class, 'destroy']);

    Route::get('staff', [Admin\StaffController::class, 'index']);
    Route::post('staff', [Admin\StaffController::class, 'store']);
    Route::put('staff/{staff}', [Admin\StaffController::class, 'update']);
    Route::delete('staff/{staff}', [Admin\StaffController::class, 'destroy']);

    Route::get('audit', [Admin\AuditController::class, 'operations']);
    Route::get('file-access', [Admin\AuditController::class, 'fileAccess']);
});
