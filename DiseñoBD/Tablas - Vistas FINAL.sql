CREATE DATABASE reservas;
USE reservas;

CREATE TABLE areas (
  id_area INT AUTO_INCREMENT PRIMARY KEY,
  nombre_area VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE tipos_espacio (
  id_tipo_espacio INT AUTO_INCREMENT PRIMARY KEY,
  titulo_tipo_espacio VARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE espacios (
  id_espacio INT AUTO_INCREMENT PRIMARY KEY,
  id_tipo_espacio INT NOT NULL,
  nombre_espacio VARCHAR(100) NOT NULL,
  capacidad INT NOT NULL,
  descripcion TEXT,
  estado ENUM('DISPONIBLE', 'MANTENIMIENTO', 'BAJA') NOT NULL DEFAULT 'DISPONIBLE',
  CONSTRAINT chk_espacios_capacidad CHECK (capacidad > 0),
    FOREIGN KEY (id_tipo_espacio)
    REFERENCES tipos_espacio(id_tipo_espacio)
);

CREATE TABLE usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  contrasena VARCHAR(255) NOT NULL,
  id_area INT NULL,
  estado ENUM('ACTIVO', 'BAJA') NOT NULL DEFAULT 'ACTIVO',
  rol ENUM('ADMIN', 'JEFE') NOT NULL,
    FOREIGN KEY (id_area) REFERENCES areas(id_area)
);

CREATE TABLE reservas (
  id_reserva INT AUTO_INCREMENT PRIMARY KEY,
  folio VARCHAR(10) NOT NULL UNIQUE,
  nombre_solicito VARCHAR(150) NOT NULL,
  id_area INT NOT NULL,
  id_espacio INT NOT NULL,
  fecha_reserva DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_final TIME NOT NULL,
  descripcion TEXT,
  estado ENUM('PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'VENCIDA') NOT NULL DEFAULT 'PENDIENTE',
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_reservas_horario CHECK (hora_inicio < hora_final),
    FOREIGN KEY (id_area) REFERENCES areas(id_area),
    FOREIGN KEY (id_espacio) REFERENCES espacios(id_espacio)
);

CREATE TABLE historial_reservas (
  id_historial INT AUTO_INCREMENT PRIMARY KEY,
  id_reserva INT NOT NULL,
  id_usuario_realizo INT NULL,
  accion_realizada VARCHAR(50) NOT NULL,
  estado_previo ENUM('PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'VENCIDA') NULL,
  estado_nuevo ENUM('PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'VENCIDA') NULL,
  fecha_cambio TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_historial_reservas_reservas
    FOREIGN KEY (id_reserva) REFERENCES reservas(id_reserva),
  CONSTRAINT fk_historial_reservas_usuarios
    FOREIGN KEY (id_usuario_realizo) REFERENCES usuarios(id_usuario)
    ON DELETE SET NULL
);

CREATE VIEW vw_estado_reserva AS
SELECT folio, nombre_solicito, fecha_reserva, hora_inicio, estado 
FROM reservas;

CREATE OR REPLACE VIEW vw_usuarios AS
SELECT u.id_usuario, u.nombre, u.rol, u.estado, u.id_area, a.nombre_area 
FROM usuarios u
LEFT JOIN areas a ON u.id_area = a.id_area;

CREATE OR REPLACE VIEW vw_reservas_detalles AS
SELECT  r.id_reserva, r.folio, r.nombre_solicito, r.id_area, a.nombre_area, r.id_espacio, e.nombre_espacio,
  te.id_tipo_espacio, te.titulo_tipo_espacio, r.fecha_reserva, r.hora_inicio, r.hora_final, r.estado, r.descripcion,
  r.fecha_creacion
FROM reservas r
INNER JOIN areas a ON r.id_area = a.id_area
INNER JOIN espacios e ON r.id_espacio = e.id_espacio
INNER JOIN tipos_espacio te ON e.id_tipo_espacio = te.id_tipo_espacio;
















