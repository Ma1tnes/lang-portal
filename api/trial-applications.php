<?php
require __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];

try {
    $pdo = getPdo();

    if ($method === 'POST') {
        $raw  = file_get_contents('php://input');
        $data = json_decode($raw, true);

        if (!is_array($data)) {
            jsonResponse(['error' => 'Некорректный JSON'], 400);
        }

        $fullName = trim($data['fullName'] ?? '');
        $phone    = trim($data['phone']    ?? '');
        $email    = trim($data['email']    ?? '');
        $course   = trim($data['course']   ?? '');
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

        if ($errors) {
            jsonResponse(['error' => 'Ошибка валидации', 'fields' => $errors], 422);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO trial_applications (full_name, phone, email, course, consent)
             VALUES (:full_name, :phone, :email, :course, :consent)'
        );
        $stmt->execute([
            ':full_name' => $fullName,
            ':phone'     => $phone,
            ':email'     => $email,
            ':course'    => $course,
            ':consent'   => $consent ? 1 : 0,
        ]);

        jsonResponse([
            'status' => 'ok',
            'id'     => (int)$pdo->lastInsertId(),
        ], 201);
    }

    if ($method === 'GET') {
        $rows = $pdo->query(
            'SELECT id, full_name, phone, email, course, created_at
             FROM trial_applications
             ORDER BY created_at DESC
             LIMIT 100'
        )->fetchAll();

        jsonResponse(['items' => $rows]);
    }

    jsonResponse(['error' => 'Method Not Allowed'], 405);

} catch (Throwable $e) {
    jsonResponse([
        'error'   => 'Внутренняя ошибка сервера',
        'message' => $e->getMessage(),
    ], 500);
}