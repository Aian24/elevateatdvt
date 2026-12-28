<?php
/**
 * Request Access Form Handler for PHP-only Plesk hosting.
 * Parity anti-spam protection with /api/inquire/:
 * - Origin/Referer validation
 * - Signed single-use challenge token (GET issues token, POST verifies)
 * - Dual honeypots + mandatory timing guard
 * - Disposable email & DNS MX check
 * - URL/link & cold-outreach keyword filtering
 * - Per-IP, per-email rate limits & duplicate payload deduplication
 * - CRLF header injection protection
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

define('RATE_LIMIT_MAX', 3);
define('EMAIL_RATE_LIMIT_MAX', 2);
define('RATE_LIMIT_WINDOW_SEC', 3600);
define('DEDUP_WINDOW_SEC', 86400);
define('MIN_FILL_SECONDS', 2);
define('MAX_FILL_SECONDS', 86400);
define('TOKEN_SKEW_MAX', 120);

function sanitize_field($val): string {
    return trim((string)preg_replace('/[\r\n\t\0]/', ' ', (string)$val));
}

function get_client_ip(): string {
    if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        $parts = explode(',', (string)$_SERVER['HTTP_X_FORWARDED_FOR']);
        $ip = trim($parts[0]);
        if ($ip !== '') return $ip;
    }
    if (!empty($_SERVER['HTTP_X_REAL_IP'])) {
        return trim((string)$_SERVER['HTTP_X_REAL_IP']);
    }
    return (string)($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
}

function is_allowed_origin(): bool {
    $allowed = ['elevateatdvt.com', 'www.elevateatdvt.com', 'localhost', '127.0.0.1'];
    $hdr = (string)($_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '');
    if ($hdr === '') return true;
    $host = strtolower((string)parse_url($hdr, PHP_URL_HOST));
    return in_array($host, $allowed, true);
}

function ensure_data_dir(): string {
    $dir = __DIR__ . '/.form-data';
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }
    return $dir;
}

function append_log(string $dir, string $file, string $line): void {
    @file_put_contents($dir . '/' . $file, $line . "\n", FILE_APPEND | LOCK_EX);
}

function get_token_secret(string $dir): string {
    $env = trim((string)getenv('INQUIRE_TOKEN_SECRET'));
    if (strlen($env) >= 16) return $env;

    $secretPath = $dir . '/.inquire-secret';
    if (is_file($secretPath)) {
        $saved = trim((string)@file_get_contents($secretPath));
        if (strlen($saved) >= 32) return $saved;
    }
    $generated = bin2hex(random_bytes(32));
    @file_put_contents($secretPath, $generated, LOCK_EX);
    @chmod($secretPath, 0600);
    return $generated;
}

function issue_token(string $secret, int $nowSec): string {
    $nonce = bin2hex(random_bytes(10));
    $payload = $nowSec . '.' . $nonce;
    $sig = hash_hmac('sha256', $payload, $secret);
    return $payload . '.' . $sig;
}

function verify_token(string $token, string $secret, int $nowSec, string $dir): array {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return ['valid' => false, 'reason' => 'malformed'];
    [$tsRaw, $nonce, $sig] = $parts;
    if (!ctype_digit($tsRaw) || !preg_match('/^[a-f0-9]{20}$/', $nonce) || !preg_match('/^[a-f0-9]{64}$/', $sig)) {
        return ['valid' => false, 'reason' => 'format'];
    }
    $expected = hash_hmac('sha256', $tsRaw . '.' . $nonce, $secret);
    if (!hash_equals($expected, $sig)) {
        return ['valid' => false, 'reason' => 'signature'];
    }
    $ts = (int)$tsRaw;
    $age = $nowSec - $ts;
    if ($age < MIN_FILL_SECONDS || $age > MAX_FILL_SECONDS || $ts > $nowSec + TOKEN_SKEW_MAX) {
        return ['valid' => false, 'reason' => 'age=' . $age];
    }

    $usedPath = $dir . '/used_tokens.json';
    $used = [];
    if (is_file($usedPath)) {
        $decoded = json_decode((string)@file_get_contents($usedPath), true);
        if (is_array($decoded)) $used = $decoded;
    }
    if (!empty($used[$nonce])) {
        return ['valid' => false, 'reason' => 'replay'];
    }
    $pruned = [];
    foreach ($used as $k => $v) {
        if ($nowSec - (int)$v < DEDUP_WINDOW_SEC) {
            $pruned[$k] = (int)$v;
        }
    }
    $pruned[$nonce] = $nowSec;
    @file_put_contents($usedPath, json_encode($pruned), LOCK_EX);

    return ['valid' => true];
}

function check_rate_limit(string $filePath, int $nowSec, int $windowSec, int $maxHits): bool {
    $timestamps = [];
    if (is_file($filePath)) {
        $decoded = json_decode((string)@file_get_contents($filePath), true);
        if (is_array($decoded['ts'] ?? null)) {
            foreach ($decoded['ts'] as $t) {
                if ($nowSec - (int)$t < $windowSec) {
                    $timestamps[] = (int)$t;
                }
            }
        }
    }
    if (count($timestamps) >= $maxHits) return false;
    $timestamps[] = $nowSec;
    @file_put_contents($filePath, json_encode(['ts' => $timestamps]), LOCK_EX);
    return true;
}

function is_duplicate_submission(string $dir, string $email, string $notes, int $nowSec): bool {
    $norm = strtolower($email) . '|' . trim((string)preg_replace('/\s+/', ' ', strtolower($notes)));
    $hash = hash('sha256', $norm);
    $dedupPath = $dir . '/recent_hashes.json';
    $recent = [];
    if (is_file($dedupPath)) {
        $decoded = json_decode((string)@file_get_contents($dedupPath), true);
        if (is_array($decoded)) $recent = $decoded;
    }
    if (!empty($recent[$hash]) && ($nowSec - (int)$recent[$hash]) < DEDUP_WINDOW_SEC) {
        return true;
    }
    $pruned = [];
    foreach ($recent as $k => $v) {
        if ($nowSec - (int)$v < DEDUP_WINDOW_SEC) {
            $pruned[$k] = (int)$v;
        }
    }
    $pruned[$hash] = $nowSec;
    @file_put_contents($dedupPath, json_encode($pruned), LOCK_EX);
    return false;
}

$dir = ensure_data_dir();
$ip = get_client_ip();
$nowSec = time();
$nowIso = gmdate('c');

if (!is_allowed_origin()) {
    append_log($dir, 'spam.log', "{$nowIso}\t{$ip}\tbad_origin");
    http_response_code(403);
    echo json_encode(['ok' => false, 'error' => 'Forbidden origin.']);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'GET') {
    $secret = get_token_secret($dir);
    echo json_encode(['ok' => true, 'token' => issue_token($secret, $nowSec)]);
    exit;
}

if ($method !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode((string)$raw, true);
if (!is_array($data)) {
    $data = $_POST;
}

$name = mb_substr(sanitize_field($data['name'] ?? ''), 0, 120);
$email = mb_substr(sanitize_field($data['email'] ?? ''), 0, 180);
$phone = mb_substr(sanitize_field($data['phone'] ?? ''), 0, 40);
$notes = mb_substr(trim((string)($data['notes'] ?? '')), 0, 4000);
$interest = mb_substr(sanitize_field($data['interest'] ?? ''), 0, 100);
$sourcePage = mb_substr(sanitize_field($data['source_page'] ?? ''), 0, 160);
$landingPage = mb_substr(sanitize_field($data['landing_page'] ?? ''), 0, 220);
$honeypot = trim((string)($data['company_url'] ?? ''));
$honeypotAlt = trim((string)($data['website_url'] ?? ''));
$started = (int)($data['form_started'] ?? 0);
$token = trim((string)($data['_token'] ?? ''));

// 1. Dual honeypot
if ($honeypot !== '' || $honeypotAlt !== '') {
    append_log($dir, 'spam.log', "{$nowIso}\t{$ip}\thoneypot\t{$name}\t{$email}");
    echo json_encode(['ok' => true]);
    exit;
}

// 2. Signed challenge token
$secret = get_token_secret($dir);
$tokenCheck = verify_token($token, $secret, $nowSec, $dir);
if (empty($tokenCheck['valid'])) {
    append_log($dir, 'spam.log', "{$nowIso}\t{$ip}\ttoken:{$tokenCheck['reason']}\t{$name}\t{$email}");
    echo json_encode(['ok' => true]);
    exit;
}

// 3. Mandatory timing guard
$elapsed = $nowSec - $started;
if ($started <= 0 || $elapsed < MIN_FILL_SECONDS || $elapsed > MAX_FILL_SECONDS || $started > $nowSec + TOKEN_SKEW_MAX) {
    append_log($dir, 'spam.log', "{$nowIso}\t{$ip}\ttoo_fast_or_stale\t{$name}\t{$email}\telapsed={$elapsed}");
    echo json_encode(['ok' => true]);
    exit;
}

// 4. Field validation
if ($name === '' || mb_strlen($name) < 2) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Please provide your name.']);
    exit;
}
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strpos($email, '..') !== false) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Please provide a valid email.']);
    exit;
}

// 5. Disposable domain & DNS MX check
$domainParts = explode('@', $email);
$domain = strtolower((string)($domainParts[1] ?? ''));
$blockedDomains = [
    'mailinator.com', 'guerrillamail.com', 'guerrillamail.info', 'guerrillamail.net',
    'guerrillamail.org', 'guerrillamailblock.com', 'grr.la', 'pokemail.net',
    '10minutemail.com', '10minutemail.net', 'tempmail.com', 'tempmailo.com',
    'temp-mail.org', 'temp-mail.io', 'trashmail.com', 'trashmail.net',
    'yopmail.com', 'yopmail.fr', 'sharklasers.com', 'maildrop.cc',
    'getnada.com', 'dispostable.com', 'fakeinbox.com', 'mohmal.com',
    'throwawaymail.com', 'burnermail.io', 'spam4.me', 'mailnesia.com',
];
if (in_array($domain, $blockedDomains, true)) {
    append_log($dir, 'spam.log', "{$nowIso}\t{$ip}\ttemp_email\t{$name}\t{$email}");
    echo json_encode(['ok' => true]);
    exit;
}
if ($domain !== '' && function_exists('checkdnsrr') && !checkdnsrr($domain, 'MX') && !checkdnsrr($domain, 'A')) {
    append_log($dir, 'spam.log', "{$nowIso}\t{$ip}\tinvalid_mx:{$domain}\t{$name}\t{$email}");
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Please provide a valid email domain.']);
    exit;
}

// 6. URL/link & whole-word keyword checks — flag instead of dropping
$spamFlags = [];
$combined = $name . ' ' . $notes;
if (preg_match('/https?:\/\/|www\.|bit\.ly\/|tinyurl\.com\/|t\.me\/|wa\.me\/|<a\s|<script|\]\(https?:\/\//i', $combined)) {
    $spamFlags[] = 'link';
}

$spamWords = [
    'viagra', 'cialis', 'crypto', 'bitcoin', 'nft', 'forex', 'casino', 'lottery',
    'prize winner', 'porn', 'onlyfans', 'seo service', 'backlink', 'guest post',
    'web design', 'redesign your website', 'lead generation', 'click here',
    'make money fast', 'curating', 'tour of experiences', 'activations',
    'investor deck', 'pitch deck', '20-minute call', 'calendly',
    'telegram', 'unsubscribe', 'opt out', 'opt-out', 'kindly revert',
    'dear sir/madam', 'merchant cash',
];
$blob = $name . ' ' . $notes . ' ' . $phone;
foreach ($spamWords as $word) {
    if (preg_match('/\b' . preg_quote($word, '/') . '\b/i', $blob)) {
        $spamFlags[] = 'keyword:' . $word;
    }
}
if (!empty($spamFlags)) {
    append_log($dir, 'spam.log', "{$nowIso}\t{$ip}\tflagged:" . implode(',', $spamFlags) . "\t{$name}\t{$email}");
}

// 7. Rate limiting & duplicate payload guard
$ipHash = hash('sha256', $ip);
if (!check_rate_limit($dir . "/rate_{$ipHash}.json", $nowSec, RATE_LIMIT_WINDOW_SEC, RATE_LIMIT_MAX)) {
    append_log($dir, 'spam.log', "{$nowIso}\t{$ip}\trate_limit_ip\t{$name}\t{$email}");
    http_response_code(429);
    echo json_encode(['ok' => false, 'error' => 'Too many requests. Please try again later or call 480-251-5537.']);
    exit;
}

$emailHash = hash('sha256', strtolower($email));
if (!check_rate_limit($dir . "/rate_email_{$emailHash}.json", $nowSec, RATE_LIMIT_WINDOW_SEC, EMAIL_RATE_LIMIT_MAX)) {
    append_log($dir, 'spam.log', "{$nowIso}\t{$ip}\trate_limit_email\t{$name}\t{$email}");
    http_response_code(429);
    echo json_encode(['ok' => false, 'error' => 'We already received an inquiry from this email recently. Please call 480-251-5537 if urgent.']);
    exit;
}

if (is_duplicate_submission($dir, $email, $notes, $nowSec)) {
    append_log($dir, 'spam.log', "{$nowIso}\t{$ip}\tduplicate_payload\t{$name}\t{$email}");
    echo json_encode(['ok' => true]);
    exit;
}

// 8. Record & deliver
$csvPath = $dir . '/inquiries.csv';
$fp = @fopen($csvPath, 'a');
if ($fp) {
    fputcsv($fp, [$nowIso, $name, $email, $phone, str_replace(["\r", "\n"], ' ', $notes), $ip]);
    fclose($fp);
}

$to = 'jonathant@elevateatdvt.com';
$baseSubject = $interest !== ''
    ? "[Elevate Web Lead] {$interest} — {$name}"
    : "[Elevate Web Lead] Inquiry from {$name}";
$subject = !empty($spamFlags) ? "[Possible spam] {$baseSubject}" : $baseSubject;
$bodyLines = [
    'New Elevate at DVT inquiry',
    '=========================',
];
if (!empty($spamFlags)) {
    $bodyLines[] = 'Flagged Reason: ' . implode(', ', $spamFlags);
}
$bodyLines[] = "Name: {$name}";
$bodyLines[] = "Email: {$email}";
$bodyLines[] = 'Phone: ' . ($phone !== '' ? $phone : 'Not provided');
if ($interest !== '') $bodyLines[] = "Interest: {$interest}";
if ($sourcePage !== '') $bodyLines[] = "Submitted From: {$sourcePage}";
if ($landingPage !== '' && $landingPage !== $sourcePage) $bodyLines[] = "First Landing Page: {$landingPage}";
$bodyLines[] = "IP: {$ip}";
$bodyLines[] = "Time: {$nowIso}";
$bodyLines[] = '';
$bodyLines[] = 'Notes:';
$bodyLines[] = ($notes !== '' ? $notes : 'None');

$safeReply = sanitize_field($email);
$headers = "From: Elevate at DVT <noreply@elevateatdvt.com>\r\n"
    . "Reply-To: {$safeReply}\r\n"
    . "X-Elevate-Source: website-form\r\n"
    . (!empty($spamFlags) ? 'X-Elevate-Possible-Spam: ' . implode(', ', $spamFlags) . "\r\n" : '')
    . "Content-Type: text/plain; charset=UTF-8\r\n";
@mail($to, $subject, implode("\n", $bodyLines), $headers);

echo json_encode(['ok' => true]);
