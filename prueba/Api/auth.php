<?php
session_start();
// DEBUG EXTENDIDO - Mostrar todos los errores
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Log para ver qué está llegando
error_log("=== AUTH.PH ACCEDIDO ===");
error_log("Método: " . $_SERVER['REQUEST_METHOD']);
error_log("GET: " . print_r($_GET, true));
error_log("POST raw: " . file_get_contents("php://input"));

// Headers
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Incluir archivos con rutas absolutas
require_once __DIR__ . '/controllers/AuthController.php';

$method = $_SERVER['REQUEST_METHOD'];

if($method == 'POST') {
    // Obtener datos JSON
    $input = file_get_contents("php://input");
    $data = json_decode($input, true);
    
    // Verificar si JSON es válido
    if (json_last_error() !== JSON_ERROR_NONE) {
        echo json_encode(['success' => false, 'message' => 'JSON inválido: ' . json_last_error_msg()]);
        exit;
    }
    
    if(isset($_GET['action'])) {
        $authController = new AuthController();
        
        switch($_GET['action']) {
            case 'registro':
                $result = $authController->registrar($data);
                echo json_encode($result);
                break;
                
            case 'login':
                if(isset($data['email']) && isset($data['password'])) {
                    $result = $authController->login($data['email'], $data['password']);
                    
                    // Guardar sesión si el login es exitoso
                    if($result['success']) {
                        $_SESSION['user_id'] = $result['user']['id'];
                        $_SESSION['user_nombre'] = $result['user']['nombre'];
                        $_SESSION['user_email'] = $result['user']['email'];
                        $_SESSION['user_rol'] = $result['user']['rol'];
                    }
                    
                    echo json_encode($result);
                } else {
                    echo json_encode(['success' => false, 'message' => 'Email y contraseña requeridos']);
                }
                break;
                
            default:
                echo json_encode(['success' => false, 'message' => 'Acción no válida']);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'Acción no especificada']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
}
?>