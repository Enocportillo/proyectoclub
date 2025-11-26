<?php
session_start();
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Simular registro exitoso para testear
$data = json_decode(file_get_contents("php://input"), true);

if($_GET['action'] == 'registro') {
    $response = [
        'success' => true,
        'message' => 'Usuario registrado correctamente (DEBUG)',
        'user_id' => 999,
        'debug_data' => $data
    ];
    
    header('Content-Type: application/json');
    echo json_encode($response);
    exit;
}
?>