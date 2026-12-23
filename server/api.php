<?php
/**
 * Tankful cPanel PHP + MySQL API
 * Upload this file to your cPanel hosting, e.g. public_html/tankful/api.php
 * Database: Loadmarx_Tankful
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, X-API-Key');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ---------- CONFIGURE THESE IN CPANEL (or via server/config.php) ----------
$DB_HOST = 'localhost';
$DB_NAME = 'loadmarx_Tankful';
$DB_USER = 'YOUR_CPANEL_MYSQL_USER';
$DB_PASS = 'YOUR_CPANEL_MYSQL_PASSWORD';
$API_KEY = ''; // Optional: set a secret key and enter the same key in the app
if (file_exists(__DIR__ . '/config.php')) {
    require __DIR__ . '/config.php';
}
// -------------------------------------------------------------------------

if ($API_KEY !== '') {
    $provided = $_SERVER['HTTP_X_API_KEY'] ?? ($_GET['key'] ?? '');
    if (!hash_equals($API_KEY, $provided)) {
        http_response_code(401);
        echo json_encode(['ok' => false, 'error' => 'Invalid API key']);
        exit;
    }
}

try {
    $pdo = new PDO(
        "mysql:host={$DB_HOST};dbname={$DB_NAME};charset=utf8mb4",
        $DB_USER,
        $DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Database connection failed']);
    exit;
}

$action = $_GET['action'] ?? 'load';
$raw = file_get_contents('php://input');
$body = $raw ? json_decode($raw, true) : [];
if (!is_array($body)) $body = [];

function mapVehicleRow(array $r): array {
    return [
        'id' => $r['id'],
        'name' => $r['name'],
        'fuel' => $r['fuel'],
        'tank' => $r['tank'] !== null ? (float)$r['tank'] : null,
        'sample' => (bool)$r['sample'],
    ];
}

function mapFillRow(array $r): array {
    return [
        'kind' => 'fill',
        'id' => $r['id'],
        'vehicleId' => $r['vehicle_id'],
        'date' => $r['fill_date'],
        'odo' => (float)$r['odo'],
        'price' => (float)$r['price'],
        'qty' => (float)$r['qty'],
        'amount' => (float)$r['amount'],
        'full' => (bool)$r['full_tank'],
        'missed' => (bool)$r['missed'],
        'remainRange' => isset($r['remain_range']) && $r['remain_range'] !== null ? (float)$r['remain_range'] : null,
        'station' => $r['station'],
        'note' => $r['note'],
        'sample' => (bool)$r['sample'],
    ];
}

function upsertVehicle(PDO $pdo, array $v): void {
    $stmt = $pdo->prepare(
        'INSERT INTO vehicles (id, name, fuel, tank, sample)
         VALUES (:id, :name, :fuel, :tank, :sample)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           fuel = VALUES(fuel),
           tank = VALUES(tank),
           sample = VALUES(sample)'
    );
    $stmt->execute([
        ':id' => (string)$v['id'],
        ':name' => (string)$v['name'],
        ':fuel' => in_array($v['fuel'] ?? 'petrol', ['petrol', 'diesel', 'cng', 'lpg', 'ev'], true) ? $v['fuel'] : 'petrol',
        ':tank' => isset($v['tank']) && is_numeric($v['tank']) ? (float)$v['tank'] : null,
        ':sample' => !empty($v['sample']) ? 1 : 0,
    ]);
}

function upsertFill(PDO $pdo, array $f): void {
    $stmt = $pdo->prepare(
        'INSERT INTO fills (id, vehicle_id, fill_date, odo, price, qty, amount, full_tank, missed, remain_range, station, note, sample)
         VALUES (:id, :vehicle_id, :fill_date, :odo, :price, :qty, :amount, :full_tank, :missed, :remain_range, :station, :note, :sample)
         ON DUPLICATE KEY UPDATE
           vehicle_id = VALUES(vehicle_id),
           fill_date = VALUES(fill_date),
           odo = VALUES(odo),
           price = VALUES(price),
           qty = VALUES(qty),
           amount = VALUES(amount),
           full_tank = VALUES(full_tank),
           missed = VALUES(missed),
           remain_range = VALUES(remain_range),
           station = VALUES(station),
           note = VALUES(note),
           sample = VALUES(sample)'
    );
    $stmt->execute([
        ':id' => (string)$f['id'],
        ':vehicle_id' => (string)$f['vehicleId'],
        ':fill_date' => (string)$f['date'],
        ':odo' => (float)$f['odo'],
        ':price' => (float)$f['price'],
        ':qty' => (float)$f['qty'],
        ':amount' => (float)$f['amount'],
        ':full_tank' => isset($f['full']) && !$f['full'] ? 0 : 1,
        ':missed' => !empty($f['missed']) ? 1 : 0,
        ':remain_range' => isset($f['remainRange']) && is_numeric($f['remainRange']) ? (float)$f['remainRange'] : null,
        ':station' => (string)($f['station'] ?? ''),
        ':note' => (string)($f['note'] ?? ''),
        ':sample' => !empty($f['sample']) ? 1 : 0,
    ]);
}

try {
    if ($action === 'load') {
        $vs = $pdo->query('SELECT * FROM vehicles ORDER BY updated_at ASC')->fetchAll();
        $fs = $pdo->query('SELECT * FROM fills ORDER BY fill_date DESC, odo DESC')->fetchAll();
        echo json_encode([
            'ok' => true,
            'vehicles' => array_map('mapVehicleRow', $vs),
            'fills' => array_map('mapFillRow', $fs),
        ]);
        exit;
    }

    if ($action === 'save_vehicle') {
        upsertVehicle($pdo, $body);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'delete_vehicle') {
        $id = (string)($body['id'] ?? '');
        $pdo->prepare('DELETE FROM vehicles WHERE id = :id')->execute([':id' => $id]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'save_fill') {
        upsertFill($pdo, $body);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'delete_fill') {
        $id = (string)($body['id'] ?? '');
        $pdo->prepare('DELETE FROM fills WHERE id = :id')->execute([':id' => $id]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'sync_all') {
        $pdo->beginTransaction();
        $vehicles = $body['vehicles'] ?? [];
        $fills = $body['fills'] ?? [];
        if (!empty($body['replace'])) {
            $pdo->exec('DELETE FROM fills');
            $pdo->exec('DELETE FROM vehicles');
        }
        foreach ($vehicles as $v) upsertVehicle($pdo, $v);
        foreach ($fills as $f) upsertFill($pdo, $f);
        $pdo->commit();
        echo json_encode(['ok' => true]);
        exit;
    }

    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Unknown action']);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
