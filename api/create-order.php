<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJson(405, ['ok' => false, 'error' => 'Method not allowed.']);
}

$input = readJsonInput();

$name = trim((string) ($input['name'] ?? ''));
$phone = trim((string) ($input['phone'] ?? ''));
$course = trim((string) ($input['course'] ?? ''));
$budget = trim((string) ($input['budget'] ?? ''));
$project = trim((string) ($input['project'] ?? ''));
$selectedPackage = trim((string) ($input['selected_package'] ?? ''));

$digits = preg_replace('/\D+/', '', $phone);

if (strlen($name) < 2) {
    sendJson(422, ['ok' => false, 'error' => 'Full name is required (min 2 characters).']);
}
if (!(strlen($digits) === 10 || (strlen($digits) === 12 && str_starts_with($digits, '91')))) {
    sendJson(422, ['ok' => false, 'error' => 'Please enter a valid 10-digit mobile / WhatsApp number.']);
}
if ($course === '' || $budget === '' || $project === '') {
    sendJson(422, ['ok' => false, 'error' => 'Course, budget, and project selection are required.']);
}

[$keyId, $keySecret] = getRazorpayCredentials();

$inquiryId = 'FYP-' . strtoupper(bin2hex(random_bytes(3)));

$orderPayload = [
    'amount' => BOOKING_FEE_PAISE, // Server-side ₹11 enforcement
    'currency' => BOOKING_CURRENCY,
    'receipt' => $inquiryId,
    'notes' => [
        'inquiry_id' => $inquiryId,
        'name' => substr($name, 0, 80),
        'phone' => $phone,
        'course' => $course,
        'budget' => $budget,
        'project' => substr($project, 0, 120),
        'package' => substr($selectedPackage, 0, 80)
    ]
];

$resp = razorpayRequest('POST', '/orders', $orderPayload, $keyId, $keySecret);
if ($resp['status'] < 200 || $resp['status'] >= 300 || empty($resp['data']['id'])) {
    $msg = $resp['data']['error']['description'] ?? 'Failed to create Razorpay order.';
    sendJson(502, ['ok' => false, 'error' => $msg]);
}

$orderId = (string) $resp['data']['id'];

mutateBookings(function (array &$records) use ($inquiryId, $orderId, $name, $phone, $course, $budget, $project, $selectedPackage) {
    $records[$inquiryId] = [
        'inquiry_id' => $inquiryId,
        'order_id' => $orderId,
        'payment_id' => null,
        'amount_paise' => BOOKING_FEE_PAISE,
        'currency' => BOOKING_CURRENCY,
        'status' => 'created',
        'name' => $name,
        'phone' => $phone,
        'course' => $course,
        'budget' => $budget,
        'project' => $project,
        'selected_package' => $selectedPackage,
        'created_at' => gmdate('c'),
        'paid_at' => null
    ];
});

sendJson(200, [
    'ok' => true,
    'key_id' => $keyId,
    'order_id' => $orderId,
    'amount' => BOOKING_FEE_PAISE,
    'currency' => BOOKING_CURRENCY,
    'inquiry_id' => $inquiryId
]);
