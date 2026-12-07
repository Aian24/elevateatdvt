<?php
/**
 * Request Access Form Handler for PHP-only Plesk hosting.
 * Logs inquiries privately outside public crawl paths (.form-data) and sends notification email.
 */
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = $_POST;
}

// Honeypot check
if (!empty(trim((string)($data['company_url'] ?? '')))) {
    echo json_encode(['ok' => true]);
    exit;
}

$name = mb_substr(trim((string)($data['name'] ?? '')), 0, 120);
$email = mb_substr(trim((string)($data['email'] ?? '')), 0, 180);
$phone = mb_substr(trim((string)($data['phone'] ?? '')), 0, 40);
$notes = mb_substr(trim((string)($data['notes'] ?? '')), 0, 4000);

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Please provide a valid name and email.']);
    exit;
}

$dir = __DIR__ . '/.form-data';
if (!is_dir($dir)) {
    @mkdir($dir, 0750, true);
}

$csvPath = $dir . '/inquiries.csv';
$fp = @fopen($csvPath, 'a');
if ($fp) {
    fputcsv($fp, [date('c'), $name, $email, $phone, str_replace(["\r", "\n"], ' ', $notes)]);
    fclose($fp);
}

$to = 'jonathant@elevateatdvt.com';
$subject = 'Elevate at DVT Access Request — ' . $name;
$body = "Name: {$name}\nEmail: {$email}\nPhone: " . ($phone ?: 'Not provided') . "\n\nNotes:\n" . ($notes ?: 'None');
$headers = "From: noreply@elevateatdvt.com\r\nReply-To: {$email}\r\nContent-Type: text/plain; charset=UTF-8\r\n";
@mail($to, $subject, $body, $headers);

echo json_encode(['ok' => true]);

