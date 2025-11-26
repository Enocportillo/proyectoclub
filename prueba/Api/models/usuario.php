<?php
require_once __DIR__ . '/../config/database.php';

class usuario {
    private $conn;
    private $table_name = "usuarios";

    public $id;
    public $nombre;
    public $apellido;
    public $email;
    public $password_hash;
    public $telefono;
    public $fecha_nacimiento;
    public $genero;
    public $direccion;
    public $fecha_registro;
    public $ultimo_login;
    public $estado;
    public $rol;
    public $foto_perfil;

    public function __construct() {
        $database = new Database();
        $this->conn = $database->getConnection();
    }

    // Crear usuario
    public function crear() {
        $query = "INSERT INTO " . $this->table_name . " 
                 (nombre, apellido, email, password_hash, telefono, fecha_nacimiento, genero, direccion, rol) 
                 VALUES (:nombre, :apellido, :email, :password_hash, :telefono, :fecha_nacimiento, :genero, :direccion, :rol)";

        $stmt = $this->conn->prepare($query);

        // Sanitizar datos
        $this->nombre = htmlspecialchars(strip_tags($this->nombre));
        $this->apellido = htmlspecialchars(strip_tags($this->apellido));
        $this->email = htmlspecialchars(strip_tags($this->email));
        $this->telefono = htmlspecialchars(strip_tags($this->telefono));
        $this->direccion = htmlspecialchars(strip_tags($this->direccion));

        // Hash password
        $this->password_hash = password_hash($this->password_hash, PASSWORD_DEFAULT);

        // Bind parameters
        $stmt->bindParam(":nombre", $this->nombre);
        $stmt->bindParam(":apellido", $this->apellido);
        $stmt->bindParam(":email", $this->email);
        $stmt->bindParam(":password_hash", $this->password_hash);
        $stmt->bindParam(":telefono", $this->telefono);
        $stmt->bindParam(":fecha_nacimiento", $this->fecha_nacimiento);
        $stmt->bindParam(":genero", $this->genero);
        $stmt->bindParam(":direccion", $this->direccion);
        $stmt->bindParam(":rol", $this->rol);

        if($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }
        return false;
    }

    // Leer usuario por email
    public function leerPorEmail($email) {
        $query = "SELECT * FROM " . $this->table_name . " WHERE email = :email LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":email", $email);
        $stmt->execute();

        if($stmt->rowCount() > 0) {
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            
            $this->id = $row['id'];
            $this->nombre = $row['nombre'];
            $this->apellido = $row['apellido'];
            $this->email = $row['email'];
            $this->password_hash = $row['password_hash'];
            $this->telefono = $row['telefono'];
            $this->fecha_nacimiento = $row['fecha_nacimiento'];
            $this->genero = $row['genero'];
            $this->direccion = $row['direccion'];
            $this->fecha_registro = $row['fecha_registro'];
            $this->ultimo_login = $row['ultimo_login'];
            $this->estado = $row['estado'];
            $this->rol = $row['rol'];
            $this->foto_perfil = $row['foto_perfil'];
            
            return true;
        }
        return false;
    }

    // Verificar password
    public function verificarPassword($password) {
        return password_verify($password, $this->password_hash);
    }

    // Actualizar último login
    public function actualizarUltimoLogin() {
        $query = "UPDATE " . $this->table_name . " SET ultimo_login = NOW() WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $this->id);
        return $stmt->execute();
    }

    // Obtener todos los usuarios
    public function leerTodos($rol = null) {
        $query = "SELECT * FROM " . $this->table_name;
        
        if($rol) {
            $query .= " WHERE rol = :rol";
        }
        
        $query .= " ORDER BY fecha_registro DESC";
        
        $stmt = $this->conn->prepare($query);
        
        if($rol) {
            $stmt->bindParam(":rol", $rol);
        }
        
        $stmt->execute();
        return $stmt;
    }

    // Contar usuarios por rol
    public function contarPorRol($rol) {
        $query = "SELECT COUNT(*) as total FROM " . $this->table_name . " WHERE rol = :rol AND estado = 'activo'";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":rol", $rol);
        $stmt->execute();
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row['total'];
    }
}
?>