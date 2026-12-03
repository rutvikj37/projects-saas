<?php
declare(strict_types=1);

/**
 * Shared helpers for Razorpay ₹11 consultation booking endpoints.
 */

const BOOKING_FEE_PAISE = 1100; // ₹11.00 INR (server-enforced)
const BOOKING_CURRENCY  = 'INR';

function sendJson(int $status, array $payload): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function loadEnvFile(string $path): array
{
    $vars = [];
    if (!is_file($path) || !is_readable($path)) {
        return $vars;
    }
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return $vars;
    }
    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || str_starts_with($trimmed, '#')) {
            continue;
        }
        $pos = strpos($trimmed, '=');
        if ($pos === false) {
            continue;
        }
        $key = trim(substr($trimmed, 0, $pos));
        $val = trim(substr($trimmed, $pos + 1));
        if (
            (str_starts_with($val, '"') && str_ends_with($val, '"')) ||
            (str_starts_with($val, "'") && str_ends_with($val, "'"))
        ) {
            $val = substr($val, 1, -1);
        }
        $vars[$key] = $val;
    }
    return $vars;
}

function getRazorpayCredentials(): array
{
    $env = loadEnvFile(__DIR__ . '/.env');
    $keyId = $env['RAZORPAY_KEY_ID'] ?? getenv('RAZORPAY_KEY_ID') ?: '';
    $keySecret = $env['RAZORPAY_KEY_SECRET'] ?? getenv('RAZORPAY_KEY_SECRET') ?: '';

    if (
        $keyId === '' ||
        $keySecret === '' ||
        str_contains($keyId, 'YOUR_KEY') ||
        str_contains($keySecret, 'YOUR_SECRET')
    ) {
        sendJson(503, [
            'ok' => false,
            'error' => 'Razorpay keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in api/.env.'
        ]);
    }

    return [$keyId, $keySecret];
}

function readJsonInput(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        sendJson(400, ['ok' => false, 'error' => 'Invalid JSON request body.']);
    }
    return $decoded;
}

function razorpayRequest(string $method, string $endpoint, array $body, string $keyId, string $keySecret): array
{
    $url = 'https://api.razorpay.com/v1' . $endpoint;
    $jsonBody = json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $auth = base64_encode($keyId . ':' . $keySecret);

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_POSTFIELDS => $jsonBody,
            CURLOPT_TIMEOUT => 15,
            CURLOPT_HTTPHEADER => [
                'Authorization: Basic ' . $auth,
                'Content-Type: application/json'
            ]
        ]);
        $resp = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err = curl_error($ch);
        curl_close($ch);
        if ($resp === false) {
            return ['status' => 502, 'data' => ['error' => ['description' => 'Network error: ' . $err]]];
        }
        return ['status' => $code, 'data' => json_decode($resp, true) ?: []];
    }

    $context = stream_context_create([
        'http' => [
            'method' => $method,
            'header' => "Authorization: Basic {$auth}\r\nContent-Type: application/json\r\n",
            'content' => $jsonBody,
            'timeout' => 15,
            'ignore_errors' => true
        ]
    ]);
    $resp = @file_get_contents($url, false, $context);
    $status = 502;
    if (isset($http_response_header[0]) && preg_match('/\s(\d{3})\s/', $http_response_header[0], $m)) {
        $status = (int) $m[1];
    }
    if ($resp === false) {
        return ['status' => 502, 'data' => ['error' => ['description' => 'Unable to reach Razorpay API.']]];
    }
    return ['status' => $status, 'data' => json_decode($resp, true) ?: []];
}

function bookingsFilePath(): string
{
    $dir = dirname(__DIR__) . '/data';
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }
    return $dir . '/bookings.json';
}

function mutateBookings(callable $callback): mixed
{
    $file = bookingsFilePath();
    $fp = @fopen($file, 'c+');
    if ($fp === false) {
        return null;
    }
    flock($fp, LOCK_EX);
    $raw = stream_get_contents($fp);
    $records = ($raw !== false && trim($raw) !== '') ? (json_decode($raw, true) ?: []) : [];
    $result = $callback($records);
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($records, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    return $result;
}
