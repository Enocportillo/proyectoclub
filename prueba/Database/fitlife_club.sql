-- Crear la base de datos
CREATE DATABASE IF NOT EXISTS fitlife_club;
USE fitlife_club;

-- Tabla de usuarios/miembros
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    telefono VARCHAR(20),
    fecha_nacimiento DATE,
    genero ENUM('masculino', 'femenino', 'otro', 'prefiero-no-decir'),
    direccion TEXT,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    ultimo_login DATETIME,
    estado ENUM('activo', 'inactivo', 'suspendido') DEFAULT 'activo',
    rol ENUM('admin', 'miembro', 'coach') DEFAULT 'miembro',
    foto_perfil VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de membresías
CREATE TABLE membresias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    tipo ENUM('basica', 'premium', 'vip') NOT NULL,
    precio DECIMAL(10,2) NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    estado ENUM('activa', 'inactiva', 'vencida', 'cancelada') DEFAULT 'activa',
    metodo_pago ENUM('tarjeta', 'efectivo', 'transferencia'),
    referencia_pago VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_usuario_id (usuario_id),
    INDEX idx_fecha_fin (fecha_fin)
);

-- Tabla de servicios
CREATE TABLE servicios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    categoria ENUM('entrenamiento', 'clase_grupal', 'nutricion', 'wellness') NOT NULL,
    precio DECIMAL(10,2),
    duracion INT, -- en minutos
    capacidad_maxima INT,
    imagen VARCHAR(255),
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de coaches
CREATE TABLE coaches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT,
    especialidad VARCHAR(100),
    certificaciones TEXT,
    experiencia TEXT,
    biografia TEXT,
    horario_disponibilidad JSON,
    tarifa_horaria DECIMAL(8,2),
    estado ENUM('activo', 'inactivo', 'vacaciones') DEFAULT 'activo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_usuario_id (usuario_id)
);

-- Tabla de horarios de clases
CREATE TABLE horarios_clases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    servicio_id INT NOT NULL,
    coach_id INT,
    dia_semana ENUM('lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo') NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    sala VARCHAR(50),
    capacidad INT,
    estado ENUM('activo', 'cancelado', 'completo') DEFAULT 'activo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (servicio_id) REFERENCES servicios(id) ON DELETE CASCADE,
    FOREIGN KEY (coach_id) REFERENCES coaches(id) ON DELETE SET NULL,
    INDEX idx_dia_semana (dia_semana),
    INDEX idx_hora_inicio (hora_inicio)
);

-- Tabla de reservas
CREATE TABLE reservas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    horario_clase_id INT NOT NULL,
    fecha_reserva DATE NOT NULL,
    estado ENUM('confirmada', 'pendiente', 'cancelada', 'completada') DEFAULT 'pendiente',
    fecha_asistencia DATETIME,
    notas TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (horario_clase_id) REFERENCES horarios_clases(id) ON DELETE CASCADE,
    UNIQUE KEY unique_reserva (usuario_id, horario_clase_id, fecha_reserva),
    INDEX idx_usuario_id (usuario_id),
    INDEX idx_fecha_reserva (fecha_reserva)
);

-- Tabla de pagos
CREATE TABLE pagos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    membresia_id INT,
    monto DECIMAL(10,2) NOT NULL,
    concepto VARCHAR(100) NOT NULL,
    metodo_pago ENUM('tarjeta', 'efectivo', 'transferencia') NOT NULL,
    referencia_pago VARCHAR(100),
    estado ENUM('pendiente', 'completado', 'fallido', 'reembolsado') DEFAULT 'pendiente',
    fecha_pago DATE,
    fecha_vencimiento DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (membresia_id) REFERENCES membresias(id) ON DELETE SET NULL,
    INDEX idx_usuario_id (usuario_id),
    INDEX idx_estado (estado)
);

-- Tabla de asistencias
CREATE TABLE asistencias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    fecha_entrada DATETIME NOT NULL,
    fecha_salida DATETIME,
    tipo ENUM('gimnasio', 'clase') DEFAULT 'gimnasio',
    reserva_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (reserva_id) REFERENCES reservas(id) ON DELETE SET NULL,
    INDEX idx_usuario_id (usuario_id),
    INDEX idx_fecha_entrada (fecha_entrada)
);

-- Tabla de configuraciones del sistema
CREATE TABLE configuraciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    clave VARCHAR(100) UNIQUE NOT NULL,
    valor TEXT,
    descripcion TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

USE fitlife_club;

-- Insertar usuario administrador
INSERT INTO usuarios (nombre, apellido, email, password_hash, telefono, fecha_nacimiento, genero, rol, estado) VALUES
('Admin', 'FitLife', 'admin@fitlifeclub.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1234567890', '1990-01-01', 'masculino', 'admin', 'activo');

-- Insertar coaches (usuarios primero)
INSERT INTO usuarios (nombre, apellido, email, password_hash, telefono, fecha_nacimiento, genero, rol) VALUES
('Ana', 'Martínez', 'ana.martinez@fitlifeclub.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1234567891', '1985-05-15', 'femenino', 'coach'),
('Miguel', 'Torres', 'miguel.torres@fitlifeclub.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1234567892', '1988-08-20', 'masculino', 'coach'),
('Carlos', 'Rodríguez', 'carlos.rodriguez@fitlifeclub.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1234567893', '1990-03-10', 'masculino', 'coach'),
('Sofia', 'López', 'sofia.lopez@fitlifeclub.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+1234567894', '1987-11-25', 'femenino', 'coach');

-- Insertar datos de coaches
INSERT INTO coaches (usuario_id, especialidad, certificaciones, experiencia, biografia, tarifa_horaria) VALUES
(2, 'Yoga & Mindfulness', 'Yoga Alliance RYT-500, Mindfulness Meditation Teacher', '8+ años en yoga terapéutico y meditación', 'Especializada en bienestar integral y reducción de estrés', 50.00),
(3, 'CrossFit & Functional Training', 'CrossFit Level 3 Trainer, NASM Certified', '10+ años transformando vidas through functional fitness', 'Head Coach especializado en atletas avanzados', 60.00),
(4, 'Cycling & Cardio', 'Schwinn Cycling Certified, ACE Group Fitness', '6+ años en entrenamiento cardiovascular', 'Especialista en cycling y programas de endurance', 45.00),
(5, 'Nutrición Deportiva', 'Licenciada en Nutrición, Especialista en Nutrición Deportiva', '7+ años en planificación nutricional', 'Nutricionista deportiva con enfoque en resultados medibles', 55.00);

-- Insertar servicios
INSERT INTO servicios (nombre, descripcion, categoria, precio, duracion, capacidad_maxima) VALUES
('Entrenamiento Personalizado', 'Sesiones one-on-one con coach certificado. Programas adaptados a tus objetivos específicos.', 'entrenamiento', 899.00, 60, 1),
('Clases Grupales - Yoga', 'Clase de yoga para todos los niveles. Enfocada en flexibilidad, respiración y meditación.', 'clase_grupal', 499.00, 60, 20),
('Clases Grupales - Spinning', 'Entrenamiento cardiovascular intenso en bicicleta estática. Música motivadora y ambiente energético.', 'clase_grupal', 499.00, 60, 15),
('Clases Grupales - CrossFit', 'Entrenamiento funcional de alta intensidad. Mejora fuerza, resistencia y condición física general.', 'clase_grupal', 499.00, 60, 12),
('Asesoría Nutricional', 'Plan alimenticio personalizado con seguimiento semanal. Complementa tu entrenamiento con nutrición adecuada.', 'nutricion', 699.00, 60, 1),
('Evaluación Corporal', 'Análisis completo de composición corporal. Mediciones, porcentaje de grasa y plan de acción.', 'wellness', 299.00, 30, 1);

-- Insertar horarios de clases
INSERT INTO horarios_clases (servicio_id, coach_id, dia_semana, hora_inicio, hora_fin, sala, capacidad) VALUES
(2, 1, 'lunes', '06:00:00', '07:00:00', 'Sala Yoga', 20),
(2, 1, 'martes', '06:00:00', '07:00:00', 'Sala Yoga', 20),
(2, 1, 'miercoles', '06:00:00', '07:00:00', 'Sala Yoga', 20),
(2, 1, 'jueves', '06:00:00', '07:00:00', 'Sala Yoga', 20),
(2, 1, 'viernes', '06:00:00', '07:00:00', 'Sala Yoga', 20),
(2, 1, 'sabado', '07:00:00', '08:00:00', 'Sala Yoga', 20),

(3, 3, 'lunes', '07:00:00', '08:00:00', 'Sala Cycling', 15),
(3, 3, 'martes', '07:00:00', '08:00:00', 'Sala Cycling', 15),
(3, 3, 'miercoles', '07:00:00', '08:00:00', 'Sala Cycling', 15),
(3, 3, 'jueves', '07:00:00', '08:00:00', 'Sala Cycling', 15),
(3, 3, 'viernes', '07:00:00', '08:00:00', 'Sala Cycling', 15),
(3, 3, 'sabado', '08:00:00', '09:00:00', 'Sala Cycling', 15),

(4, 2, 'lunes', '08:00:00', '09:00:00', 'Área CrossFit', 12),
(4, 2, 'martes', '08:00:00', '09:00:00', 'Área CrossFit', 12),
(4, 2, 'miercoles', '08:00:00', '09:00:00', 'Área CrossFit', 12),
(4, 2, 'jueves', '08:00:00', '09:00:00', 'Área CrossFit', 12),
(4, 2, 'viernes', '08:00:00', '09:00:00', 'Área CrossFit', 12),
(4, 2, 'sabado', '09:00:00', '10:00:00', 'Área CrossFit', 12);

-- Insertar configuraciones del sistema
INSERT INTO configuraciones (clave, valor, descripcion) VALUES
('nombre_club', 'FitLife Club', 'Nombre del club fitness'),
('telefono_contacto', '+1 234 567 890', 'Teléfono de contacto'),
('email_contacto', 'info@fitlifeclub.com', 'Email de contacto'),
('direccion', 'Av. Fitness 123, Ciudad', 'Dirección del club'),
('horario_apertura', '05:00:00', 'Hora de apertura del gimnasio'),
('horario_cierre', '22:00:00', 'Hora de cierre del gimnasio'),
('precio_membresia_basica', '499.00', 'Precio membresía básica mensual'),
('precio_membresia_premium', '899.00', 'Precio membresía premium mensual'),
('precio_membresia_vip', '1299.00', 'Precio membresía VIP mensual');