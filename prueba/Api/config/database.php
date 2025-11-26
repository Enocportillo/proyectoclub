<?php
class Database {
    private $host = "localhost";
    private $db_name = "fitlife_club";
    private $username = "root";  // Cambiar según tu configuración XAMPP
    private $password = "root";      // Cambiar según tu configuración XAMPP
    public $conn;

    public function getConnection() {
    $this->conn = null;
    try {
        error_log("Conectando a BD: mysql:host=" . $this->host . ";dbname=" . $this->db_name);
        $this->conn = new PDO("mysql:host=" . $this->host . ";dbname=" . $this->db_name, $this->username, $this->password);
        $this->conn->exec("set names utf8");
        $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        error_log("✅ CONEXIÓN A BD EXITOSA");
    } catch(PDOException $exception) {
        error_log("❌ ERROR DE CONEXIÓN A BD: " . $exception->getMessage());
        echo "Error de conexión: " . $exception->getMessage();
    }
    return $this->conn;
}
    // Método para ejecutar consultas
    public function query($sql, $params = []) {
        try {
            $stmt = $this->getConnection()->prepare($sql);
            $stmt->execute($params);
            return $stmt;
        } catch(PDOException $exception) {
            error_log("Error en consulta: " . $exception->getMessage());
            return false;
        }
    }

    // Método para obtener un solo registro
    public function fetchOne($sql, $params = []) {
        $stmt = $this->query($sql, $params);
        return $stmt ? $stmt->fetch(PDO::FETCH_ASSOC) : false;
    }

    // Método para obtener múltiples registros
    public function fetchAll($sql, $params = []) {
        $stmt = $this->query($sql, $params);
        return $stmt ? $stmt->fetchAll(PDO::FETCH_ASSOC) : false;
    }

    // Método para insertar y obtener último ID
    public function insert($sql, $params = []) {
        $stmt = $this->query($sql, $params);
        return $stmt ? $this->conn->lastInsertId() : false;
    }
    
}
?>