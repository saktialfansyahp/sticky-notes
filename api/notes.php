<?php
header("Content-Type: application/json");

$dataFile = __DIR__ . "/../data/notes.json";

if (!file_exists($dataFile)) {
    file_put_contents($dataFile, json_encode([]));
}

$method = $_SERVER["REQUEST_METHOD"];

if ($method === "GET") {
    echo file_get_contents($dataFile);
    exit;
}

if ($method === "POST") {
    $input = json_decode(file_get_contents("php://input"), true);

    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(["error" => "Invalid data"]);
        exit;
    }

    $save = file_put_contents(
        $dataFile,
        json_encode($input, JSON_PRETTY_PRINT)
    );

    echo json_encode(["status" => "ok", "input" => $save]);
    exit;
}

http_response_code(405);

