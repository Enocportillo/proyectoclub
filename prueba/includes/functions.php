<?php
// Funciones globales para el sistema

function sanitizarInput($data) {
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data);
    return $data;
}
function validarEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

function generarTokenCSRF() {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verificarTokenCSRF($token) {
    return isset($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $token);
}

function formatearFecha($fecha, $formato = 'd/m/Y') {
    $date = new DateTime($fecha);
    return $date->format($formato);
}

function redirect($url) {
    header("Location: $url");
    exit;
}

function estaLogueado() {
    return isset($_SESSION['user_id']);
}

function esAdministrador() {
    return isset($_SESSION['user_rol']) && $_SESSION['user_rol'] === 'admin';
}

function requireLogin() {
    if (!estaLogueado()) {
        redirect('login.php');
    }
}

function requireAdmin() {
    requireLogin();
    if (!esAdministrador()) {
        redirect('index.php');
    }
}
?>