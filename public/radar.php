<?php
/**
 * Live ADS-B Radar Proxy for PHP-only Plesk hosting.
 * Mirrors /api/radar so static exports on Apache/PHP receive real-time KDVT traffic without CORS blocks.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=10');

$lat = 33.6883;
$lon = -112.0825;
$rangeNm = 30;
$cacheFile = sys_get_temp_dir() . '/elevate_kdvt_radar.json';
$cacheTtl = 10;

if (file_exists($cacheFile) && (time() - filemtime($cacheFile)) < $cacheTtl) {
    $cached = @file_get_contents($cacheFile);
    if ($cached !== false) {
        echo $cached;
        exit;
    }
}

function haversineNm($lat1, $lon1, $lat2, $lon2) {
    $R = 3440.065;
    $dLat = deg2rad($lat2 - $lat1);
    $dLon = deg2rad($lon2 - $lon1);
    $a = sin($dLat / 2) ** 2 + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLon / 2) ** 2;
    return $R * 2 * atan2(sqrt($a), sqrt(1 - $a));
}

function bearingDeg($lat1, $lon1, $lat2, $lon2) {
    $y = sin(deg2rad($lon2 - $lon1)) * cos(deg2rad($lat2));
    $x = cos(deg2rad($lat1)) * sin(deg2rad($lat2)) - sin(deg2rad($lat1)) * cos(deg2rad($lat2)) * cos(deg2rad($lon2 - $lon1));
    return fmod((rad2deg(atan2($y, $x)) + 360.0), 360.0);
}

function fetchUrl($url) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 7,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_HTTPHEADER => ['Accept: application/json'],
        CURLOPT_USERAGENT => 'ElevateAtDVT/1.0 (+https://elevateatdvt.com)',
    ]);
    $body = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($code >= 200 && $code < 300 && $body) {
        $decoded = json_decode($body, true);
        if (is_array($decoded)) {
            return $decoded;
        }
    }
    return null;
}

$sources = [
    ['url' => "https://api.adsb.lol/v2/lat/{$lat}/lon/{$lon}/dist/{$rangeNm}", 'label' => 'ADS-B · adsb.lol'],
    ['url' => "https://opendata.adsb.fi/api/v2/lat/{$lat}/lon/{$lon}/dist/{$rangeNm}", 'label' => 'ADS-B · adsb.fi'],
];

foreach ($sources as $src) {
    $data = fetchUrl($src['url']);
    if (!$data) continue;
    $rawList = $data['ac'] ?? ($data['aircraft'] ?? null);
    if (!is_array($rawList)) continue;

    $aircraft = [];
    foreach ($rawList as $a) {
        if (!isset($a['lat'], $a['lon'])) continue;
        $aLat = (float)$a['lat'];
        $aLon = (float)$a['lon'];
        $dist = isset($a['dst']) && is_numeric($a['dst']) ? (float)$a['dst'] : haversineNm($lat, $lon, $aLat, $aLon);
        if ($dist > $rangeNm) continue;
        $bearing = isset($a['dir']) && is_numeric($a['dir']) ? (float)$a['dir'] : bearingDeg($lat, $lon, $aLat, $aLon);
        $onGround = (($a['alt_baro'] ?? null) === 'ground');
        if ($onGround && $dist > 2.5) continue;
        $altFt = $onGround ? 0 : (is_numeric($a['alt_baro'] ?? null) ? (float)$a['alt_baro'] : (is_numeric($a['alt_geom'] ?? null) ? (float)$a['alt_geom'] : null));
        $gs = is_numeric($a['gs'] ?? null) ? (float)$a['gs'] : null;
        $track = is_numeric($a['track'] ?? null) ? (float)$a['track'] : $bearing;
        $cs = trim((string)($a['flight'] ?? $a['r'] ?? $a['hex'] ?? ''));
        if ($cs === '') $cs = '——';
        $type = trim((string)($a['t'] ?? ''));
        if ($type === '') $type = '—';
        $aircraft[] = [
            'id' => (string)($a['hex'] ?? $cs),
            'callsign' => $cs,
            'type' => $type,
            'altFt' => $altFt,
            'onGround' => $onGround,
            'gs' => $gs,
            'track' => $track,
            'dist' => $dist,
            'bearing' => $bearing,
            'lat' => $aLat,
            'lon' => $aLon,
        ];
    }

    usort($aircraft, fn($x, $y) => $x['dist'] <=> $y['dist']);
    $out = json_encode(['ok' => true, 'source' => $src['label'], 'aircraft' => $aircraft]);
    @file_put_contents($cacheFile, $out);
    echo $out;
    exit;
}

http_response_code(503);
echo json_encode(['ok' => false, 'source' => null, 'aircraft' => []]);

