<?php
$host = '127.0.0.1';
$dbname = 'lang_portal';
$user = 'root';
$pass = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    header('Content-Type: application/json; charset=utf-8');
    http_response_code(500);
    echo json_encode(['error' => 'Ошибка подключения к БД: ' . $e->getMessage()]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!is_array($data)) {
        header('Content-Type: application/json; charset=utf-8');
        http_response_code(400);
        echo json_encode(['error' => 'Некорректный JSON']);
        exit;
    }

    $fullName = trim($data['fullName'] ?? '');
    $phone    = trim($data['phone'] ?? '');
    $email    = trim($data['email'] ?? '');
    $course   = trim($data['course'] ?? '');
    $consent  = !empty($data['consent']);

    $errors = [];

    if ($fullName === '' || !preg_match('/^[А-ЯЁа-яё\s]+$/u', $fullName)) {
        $errors['fullName'] = 'ФИО: только кириллица и пробелы.';
    }
    if (!preg_match('/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/', $phone)) {
        $errors['phone'] = 'Телефон в формате +7(XXX)-XXX-XX-XX.';
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Некорректный email.';
    }
    if ($course === '') {
        $errors['course'] = 'Выберите курс.';
    }
    if (!$consent) {
        $errors['consent'] = 'Необходимо согласие.';
    }

    header('Content-Type: application/json; charset=utf-8');

    if ($errors) {
        http_response_code(422);
        echo json_encode(['error' => 'Ошибка валидации', 'fields' => $errors]);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO trial_applications (full_name, phone, email, course, consent)
         VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->execute([$fullName, $phone, $email, $course, $consent ? 1 : 0]);

    http_response_code(201);
    echo json_encode(['status' => 'ok', 'id' => $pdo->lastInsertId()]);
    exit;
}

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT * FROM trial_applications ORDER BY created_at DESC LIMIT 100');
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['items' => $rows]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Метод не поддерживается']);