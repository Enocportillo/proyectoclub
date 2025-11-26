<?php
require_once __DIR__ . '/../models/usuario.php';

class AuthController {
    private $usuario;

    public function __construct() {
        $this->usuario = new Usuario();
    }

    // Registrar nuevo usuario
    public function registrar($data) {
    // DEBUG
    error_log("=== INICIANDO REGISTRO ===");
    error_log("Datos: " . print_r($data, true));

    // Validar datos requeridos
    if(empty($data['nombre']) || empty($data['apellido']) || empty($data['email']) || empty($data['password'])) {
        error_log("Faltan campos requeridos");
        return ['success' => false, 'message' => 'Todos los campos marcados con * son requeridos'];
    }

    // Verificar si el email ya existe
    if($this->usuario->leerPorEmail($data['email'])) {
        error_log("Email ya registrado: " . $data['email']);
        return ['success' => false, 'message' => 'El email ya está registrado'];
    }

    // Asignar datos al usuario - CORREGIDO: 'miembro' en lugar de 'user'
    $this->usuario->nombre = $data['nombre'];
    $this->usuario->apellido = $data['apellido'];
    $this->usuario->email = $data['email'];
    $this->usuario->password_hash = $data['password'];
    $this->usuario->telefono = $data['telefono'] ?? null;
    $this->usuario->fecha_nacimiento = $data['fecha_nacimiento'] ?? null;
    $this->usuario->genero = $data['genero'] ?? null;
    $this->usuario->direccion = $data['direccion'] ?? null;
    $this->usuario->rol = 'miembro'; // CORREGIDO: 'miembro' según tu BD
    $this->usuario->estado = 'activo';

    error_log("Intentando crear usuario con rol: miembro");

    // Crear usuario
    if($this->usuario->crear()) {
        error_log("✅ USUARIO CREADO EXITOSAMENTE. ID: " . $this->usuario->id);
        
        // Crear membresía inicial
        $membresiaResult = $this->crearMembresiaInicial($this->usuario->id, $data['membresia'] ?? 'basica');
        
        if($membresiaResult) {
            error_log("✅ MEMBRESÍA CREADA EXITOSAMENTE");
        } else {
            error_log("⚠️ ERROR AL CREAR MEMBRESÍA, PERO USUARIO FUE CREADO");
        }
        
        return [
            'success' => true, 
            'message' => 'Usuario registrado correctamente',
            'user_id' => $this->usuario->id
        ];
    }

    error_log("❌ ERROR AL CREAR USUARIO EN BD");
    return ['success' => false, 'message' => 'Error al registrar usuario en la base de datos'];
}

    // Iniciar sesión
   public function login($email, $password) {
    if(empty($email) || empty($password)) {
        return ['success' => false, 'message' => 'Email y contraseña son requeridos'];
    }

    // Buscar usuario por email
    if($this->usuario->leerPorEmail($email)) {
        // Verificar contraseña
        if($this->usuario->verificarPassword($password)) {
            // Verificar estado - CORREGIDO: usar 'activo' según tu BD
            if($this->usuario->estado !== 'activo') {
                return ['success' => false, 'message' => 'Tu cuenta está ' . $this->usuario->estado];
            }

            // Actualizar último login
            $this->usuario->actualizarUltimoLogin();

            // Preparar datos de usuario para respuesta
            $userData = [
                'id' => $this->usuario->id,
                'nombre' => $this->usuario->nombre,
                'apellido' => $this->usuario->apellido,
                'email' => $this->usuario->email,
                'rol' => $this->usuario->rol, // Ahora será 'miembro'
                'telefono' => $this->usuario->telefono
            ];

            return [
                'success' => true,
                'message' => 'Login exitoso',
                'user' => $userData,
                'token' => $this->generarToken($userData)
            ];
        }
    }

    return ['success' => false, 'message' => 'Credenciales incorrectas'];
}

    // Crear membresía inicial
    private function crearMembresiaInicial($usuario_id, $tipo_membresia) {
        // Validar tipo de membresía
        $tipos_validos = ['basica', 'premium', 'vip'];
        if(!in_array($tipo_membresia, $tipos_validos)) {
            $tipo_membresia = 'basica'; // Valor por defecto
        }

        $precios = [
            'basica' => 499.00,
            'premium' => 899.00,
            'vip' => 1299.00
        ];

        $fecha_inicio = date('Y-m-d');
        $fecha_fin = date('Y-m-d', strtotime('+1 month'));

        try {
            $query = "INSERT INTO membresias (usuario_id, tipo, precio, fecha_inicio, fecha_fin, estado) 
                     VALUES (:usuario_id, :tipo, :precio, :fecha_inicio, :fecha_fin, 'activa')";

            $database = new Database();
            $stmt = $database->getConnection()->prepare($query);
            
            $stmt->bindParam(":usuario_id", $usuario_id);
            $stmt->bindParam(":tipo", $tipo_membresia);
            $stmt->bindParam(":precio", $precios[$tipo_membresia]);
            $stmt->bindParam(":fecha_inicio", $fecha_inicio);
            $stmt->bindParam(":fecha_fin", $fecha_fin);

            return $stmt->execute();
        } catch (Exception $e) {
            error_log("Error al crear membresía: " . $e->getMessage());
            return false;
        }
    }

    // Generar token JWT (simplificado)
    private function generarToken($userData) {
        $header = base64_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $payload = base64_encode(json_encode([
            'user_id' => $userData['id'],
            'email' => $userData['email'],
            'rol' => $userData['rol'],
            'exp' => time() + (24 * 60 * 60) // 24 horas
        ]));
        $signature = base64_encode(hash_hmac('sha256', "$header.$payload", 'fitlife_secret_key', true));
        
        return "$header.$payload.$signature";
    }

    // Verificar token
    public static function verificarToken($token) {
        try {
            $parts = explode('.', $token);
            if(count($parts) !== 3) return false;

            $header = $parts[0];
            $payload = $parts[1];
            $signature = $parts[2];

            $expected_signature = base64_encode(hash_hmac('sha256', "$header.$payload", 'fitlife_secret_key', true));
            
            if($signature !== $expected_signature) return false;

            $payload_data = json_decode(base64_decode($payload), true);
            
            // Verificar expiración
            if(isset($payload_data['exp']) && $payload_data['exp'] < time()) {
                return false;
            }

            return $payload_data;
        } catch(Exception $e) {
            error_log("Error verificando token: " . $e->getMessage());
            return false;
        }
    }

    // Verificar si el usuario existe
    public function usuarioExiste($email) {
        return $this->usuario->leerPorEmail($email);
    }

    // Obtener datos de usuario
    public function obtenerUsuario($id) {
        // Esta función necesitaría implementarse en el modelo Usuario
        // Por ahora retornamos null
        return null;
    }
}
?>