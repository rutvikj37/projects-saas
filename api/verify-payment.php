<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendJson(405, ['ok' => false, 'error' => 'Method not allowed.']);
}

$input = readJsonInput();

$inquiryId = trim((string) ($input['inquiry_id'] ?? ''));
$orderId = trim((string) ($input['razorpay_order_id'] ?? ''));
$paymentId = trim((string) ($input['razorpay_payment_id'] ?? ''));
$signature = trim((string) ($input['razorpay_signature'] ?? ''));

if ($inquiryId === '' || $orderId === '' || $paymentId === '' || $signature === '') {
    sendJson(422, ['ok' => false, 'error' => 'Missing Razorpay verification fields.']);
}

[, $keySecret] = getRazorpayCredentials();

$expectedSignature = hash_hmac('sha256', $orderId . '|' . $paymentId, $keySecret);
if (!hash_equals($expectedSignature, $signature)) {
    sendJson(400, ['ok' => false, 'error' => 'Invalid payment signature. Verification failed.']);
}

$updated = mutateBookings(function (array &$records) use ($inquiryId, $orderId, $paymentId) {
    if (!isset($records[$inquiryId])) {
        return false;
    }
    if (($records[$inquiryId]['order_id'] ?? '') !== $orderId) {
        return 'order_mismatch';
    }
    $records[$inquiryId]['status'] = 'paid';
    $records[$inquiryId]['payment_id'] = $paymentId;
    $records[$inquiryId]['paid_at'] = gmdate('c');
    return true;
});

if ($updated === 'order_mismatch') {
    sendJson(400, ['ok' => false, 'error' => 'Order ID mismatch for this inquiry.']);
}

sendJson(200, [
    'ok' => true,
    'verified' => true,
    'inquiry_id' => $inquiryId,
    'order_id' => $orderId,
    'payment_id' => $paymentId
]);
