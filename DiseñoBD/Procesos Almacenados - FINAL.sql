DELIMITER //
CREATE PROCEDURE sp_actualizar_reservas_vencidas()
BEGIN
  UPDATE reservas
  SET estado = 'VENCIDA'
  WHERE fecha_reserva < CURDATE()
    AND estado IN ('PENDIENTE', 'ACEPTADA');
END //

CREATE PROCEDURE sp_obtener_usuario_login(
  IN p_nombre VARCHAR(150)
)
BEGIN
  SELECT id_usuario, nombre, contrasena, id_area, estado, rol
  FROM usuarios
  WHERE nombre = p_nombre
    AND estado = 'ACTIVO'
  LIMIT 1;
END //

CREATE PROCEDURE sp_actualizar_contrasena_usuario(
  IN p_id_usuario INT,
  IN p_contrasena VARCHAR(255)
)
BEGIN
  IF NOT EXISTS (SELECT 1 FROM usuarios WHERE id_usuario = p_id_usuario
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El usuario indicado no existe';
  END IF;

  UPDATE usuarios
  SET contrasena = p_contrasena
  WHERE id_usuario = p_id_usuario;
END //

CREATE PROCEDURE sp_obtener_disponibilidad(
  IN p_id_espacio INT,
  IN p_fecha_reserva DATE
)
BEGIN
  WITH RECURSIVE horarios AS (
    SELECT
      CAST('09:00:00' AS TIME) AS hora_inicio_bloque,
      CAST('09:30:00' AS TIME) AS hora_fin_bloque
    UNION ALL
    SELECT ADDTIME(hora_inicio_bloque, '00:30:00'), ADDTIME(hora_fin_bloque, '00:30:00')
    FROM horarios WHERE hora_inicio_bloque < CAST('16:30:00' AS TIME)
  )
  SELECT h.hora_inicio_bloque, h.hora_fin_bloque
  FROM horarios h
  WHERE EXISTS (
      SELECT 1 FROM espacios e WHERE e.id_espacio = p_id_espacio AND e.estado = 'DISPONIBLE'
    )
    AND NOT EXISTS (
      SELECT 1
      FROM reservas r
      WHERE r.id_espacio = p_id_espacio AND r.fecha_reserva = p_fecha_reserva
        AND r.estado IN ('PENDIENTE', 'ACEPTADA')
        AND h.hora_inicio_bloque < r.hora_final
        AND h.hora_fin_bloque > r.hora_inicio
    )
  ORDER BY h.hora_inicio_bloque;
END //

CREATE PROCEDURE sp_obtener_areas()
BEGIN
  SELECT id_area, nombre_area
  FROM areas ORDER BY nombre_area ASC;
END //

CREATE PROCEDURE sp_obtener_tipos_espacio()
BEGIN
  SELECT id_tipo_espacio, titulo_tipo_espacio
  FROM tipos_espacio ORDER BY titulo_tipo_espacio ASC;
END //

CREATE PROCEDURE sp_obtener_espacios(
  IN p_id_tipo_espacio INT,
  IN p_estado VARCHAR(20),
  IN p_nombre VARCHAR(100)
)
BEGIN
  IF p_estado IS NOT NULL AND p_estado NOT IN ('DISPONIBLE', 'MANTENIMIENTO', 'BAJA') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El estado del espacio no es valido';
  END IF;

  SELECT e.id_espacio, e.id_tipo_espacio, te.titulo_tipo_espacio, e.nombre_espacio, e.capacidad, e.descripcion, e.estado
  FROM espacios e
  INNER JOIN tipos_espacio te ON e.id_tipo_espacio = te.id_tipo_espacio
  WHERE (p_id_tipo_espacio IS NULL OR e.id_tipo_espacio = p_id_tipo_espacio)
    AND (p_estado IS NULL OR e.estado = p_estado)
    AND (p_nombre IS NULL OR e.nombre_espacio LIKE CONCAT('%', p_nombre, '%'))
  ORDER BY e.nombre_espacio ASC;
END //

CREATE PROCEDURE sp_obtener_estado_reserva(
  IN p_folio VARCHAR(10)
)
BEGIN
  SELECT folio, nombre_solicito, fecha_reserva, hora_inicio, hora_final, estado, CASE
      WHEN estado = 'PENDIENTE' THEN 'No hay actualizacion aun.'
      WHEN estado = 'VENCIDA' THEN 'La fecha de esta reserva ya paso.'
      WHEN estado = 'ACEPTADA' THEN CONCAT('Su reserva fue ACEPTADA. Dia: ', fecha_reserva, ' Hora: ', hora_inicio, ' - ', hora_final)
      WHEN estado = 'RECHAZADA' THEN 'Su reserva fue RECHAZADA por motivos administrativos.'
      ELSE 'Estado desconocido.'
    END AS motivo_estado
  FROM vw_reservas_detalles WHERE folio = p_folio;
END //

CREATE PROCEDURE sp_obtener_usuarios(
  IN p_estado VARCHAR(20),
  IN p_id_area INT,
  IN p_nombre VARCHAR(150)
)
BEGIN
  IF p_estado IS NOT NULL AND p_estado NOT IN ('ACTIVO', 'BAJA') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El estado del usuario no es valido';
  END IF;

  SELECT id_usuario, nombre, rol, estado, id_area, nombre_area
  FROM vw_usuarios
  WHERE (p_estado IS NULL OR estado = p_estado)
    AND (p_id_area IS NULL OR id_area = p_id_area)
    AND (p_nombre IS NULL OR nombre LIKE CONCAT('%', p_nombre, '%'))
  ORDER BY nombre ASC;
END //

CREATE PROCEDURE sp_crear_usuario(
  IN p_nombre VARCHAR(150),
  IN p_contrasena VARCHAR(255),
  IN p_rol VARCHAR(20),
  IN p_id_area INT
)
BEGIN
  DECLARE v_rol VARCHAR(20);
  SET v_rol = UPPER(TRIM(p_rol));
  
  IF v_rol IS NULL OR v_rol NOT IN ('ADMIN', 'JEFE') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El rol del usuario no es valido';
  END IF;

  INSERT INTO usuarios (nombre, contrasena, rol, id_area)
  VALUES (p_nombre, p_contrasena, v_rol,
  CASE 
  WHEN v_rol = 'ADMIN' THEN NULL ELSE p_id_area 
  END);

  SELECT LAST_INSERT_ID() AS id_usuario_creado;
END //

CREATE PROCEDURE sp_modificar_usuario(
  IN p_id_usuario INT,
  IN p_nombre VARCHAR(150),
  IN p_rol VARCHAR(20),
  IN p_id_area INT,
  IN p_estado VARCHAR(20)
)
BEGIN
  DECLARE v_rol VARCHAR(20);
  SET v_rol = UPPER(TRIM(p_rol));

  IF NOT EXISTS (
    SELECT 1 FROM usuarios WHERE id_usuario = p_id_usuario
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El usuario indicado no existe';
  END IF;

  IF v_rol IS NOT NULL AND v_rol NOT IN ('ADMIN', 'JEFE') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El rol del usuario no es valido';
  END IF;

  IF p_estado IS NOT NULL AND p_estado NOT IN ('ACTIVO', 'BAJA') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El estado del usuario no es valido';
  END IF;

  UPDATE usuarios
  SET nombre = COALESCE(p_nombre, nombre),
      rol = COALESCE(v_rol, rol),
      id_area = CASE
        WHEN COALESCE(v_rol, rol) = 'ADMIN' THEN NULL
        WHEN p_id_area IS NULL THEN id_area
        ELSE p_id_area
      END,
      estado = COALESCE(p_estado, estado)
  WHERE id_usuario = p_id_usuario;
END //

CREATE PROCEDURE sp_crear_espacio(
  IN p_id_tipo_espacio INT,
  IN p_nombre_espacio VARCHAR(100),
  IN p_capacidad INT,
  IN p_descripcion TEXT
)
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM tipos_espacio WHERE id_tipo_espacio = p_id_tipo_espacio
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El tipo de espacio indicado no existe';
  END IF;

  IF p_capacidad IS NULL OR p_capacidad <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La capacidad del espacio debe ser mayor que cero';
  END IF;

  INSERT INTO espacios (id_tipo_espacio, nombre_espacio, capacidad, descripcion)
  VALUES (p_id_tipo_espacio, p_nombre_espacio, p_capacidad, p_descripcion);

  SELECT LAST_INSERT_ID() AS id_espacio_creado;
END //

CREATE PROCEDURE sp_modificar_espacio(
  IN p_id_espacio INT,
  IN p_id_tipo_espacio INT,
  IN p_nombre_espacio VARCHAR(100),
  IN p_capacidad INT,
  IN p_descripcion TEXT,
  IN p_estado VARCHAR(20)
)
BEGIN
  IF NOT EXISTS (SELECT 1 FROM espacios WHERE id_espacio = p_id_espacio) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El espacio indicado no existe';
  END IF;

  IF p_id_tipo_espacio IS NOT NULL 
  AND NOT EXISTS (SELECT 1 FROM tipos_espacio WHERE id_tipo_espacio = p_id_tipo_espacio) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El tipo de espacio indicado no existe';
  END IF;

  IF p_estado IS NOT NULL
     AND p_estado NOT IN ('DISPONIBLE', 'MANTENIMIENTO', 'BAJA') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El estado del espacio no es valido';
  END IF;

  IF p_capacidad IS NOT NULL AND p_capacidad <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La capacidad del espacio debe ser mayor que cero';
  END IF;

  UPDATE espacios
  SET id_tipo_espacio = COALESCE(p_id_tipo_espacio, id_tipo_espacio),
      nombre_espacio = COALESCE(p_nombre_espacio, nombre_espacio),
      capacidad = COALESCE(p_capacidad, capacidad),
      descripcion = COALESCE(p_descripcion, descripcion),
      estado = COALESCE(p_estado, estado)
  WHERE id_espacio = p_id_espacio;
END //

CREATE PROCEDURE sp_crear_reserva(
  IN p_nombre_solicito VARCHAR(150),
  IN p_id_area INT,
  IN p_id_espacio INT,
  IN p_fecha_reserva DATE,
  IN p_hora_inicio TIME,
  IN p_hora_final TIME,
  IN p_descripcion TEXT
)
BEGIN
  DECLARE v_folio VARCHAR(10);
  DECLARE v_folio_existe INT DEFAULT 0;

  REPEAT
    SET v_folio = CONCAT('COP-', UPPER(LEFT(REPLACE(UUID(), '-', ''), 6)));

    SELECT COUNT(*) INTO v_folio_existe
    FROM reservas WHERE folio = v_folio;
  UNTIL v_folio_existe = 0
  END REPEAT;

  INSERT INTO reservas (folio, nombre_solicito, id_area, id_espacio, fecha_reserva, hora_inicio, hora_final, descripcion)
  VALUES (v_folio, p_nombre_solicito, p_id_area, p_id_espacio, p_fecha_reserva, p_hora_inicio, p_hora_final, p_descripcion);

  SELECT v_folio AS folio_generado;
END //

CREATE PROCEDURE sp_modificar_reserva(
  IN p_folio VARCHAR(10),
  IN p_nombre_solicito VARCHAR(150),
  IN p_id_usuario_admin INT,
  IN p_id_area INT,
  IN p_id_espacio INT,
  IN p_fecha_reserva DATE,
  IN p_hora_inicio TIME,
  IN p_hora_final TIME,
  IN p_descripcion TEXT,
  IN p_estado VARCHAR(20)
)
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    SET @usuario_id = NULL;
    RESIGNAL;
  END;

  IF NOT EXISTS (
    SELECT 1 FROM reservas WHERE folio = p_folio
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La reserva indicada no existe';
  END IF;

  IF EXISTS (
    SELECT 1 FROM reservas WHERE folio = p_folio AND estado = 'VENCIDA'
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No se puede modificar una reserva vencida';
  END IF;

  IF p_estado IS NOT NULL
     AND p_estado NOT IN ('PENDIENTE', 'ACEPTADA', 'RECHAZADA') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El estado de la reserva no es valido';
  END IF;

  IF p_id_usuario_admin IS NOT NULL
     AND NOT EXISTS (
       SELECT 1 FROM usuarios
       WHERE id_usuario = p_id_usuario_admin AND estado = 'ACTIVO'
     ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El usuario administrador no existe o esta dado de baja';
  END IF;

  SET @usuario_id = p_id_usuario_admin;

  UPDATE reservas SET nombre_solicito = COALESCE(p_nombre_solicito, nombre_solicito),
      id_area = COALESCE(p_id_area, id_area),
      id_espacio = COALESCE(p_id_espacio, id_espacio),
      fecha_reserva = COALESCE(p_fecha_reserva, fecha_reserva),
      hora_inicio = COALESCE(p_hora_inicio, hora_inicio),
      hora_final = COALESCE(p_hora_final, hora_final),
      descripcion = COALESCE(p_descripcion, descripcion),
      estado = COALESCE(p_estado, estado)
  WHERE folio = p_folio;

  SET @usuario_id = NULL;
END //

CREATE PROCEDURE sp_responder_reserva(
  IN p_folio VARCHAR(10),
  IN p_nuevo_estado VARCHAR(20),
  IN p_id_usuario_admin INT
)
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    SET @usuario_id = NULL;
    RESIGNAL;
  END;

  IF p_nuevo_estado IS NULL OR p_nuevo_estado NOT IN ('RECHAZADA', 'ACEPTADA') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La respuesta debe ser ACEPTADA o RECHAZADA';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM reservas WHERE folio = p_folio) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La reserva indicada no existe';
  END IF;

  IF EXISTS (
    SELECT 1 FROM reservas WHERE folio = p_folio AND estado = 'VENCIDA') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No se puede responder una reserva vencida';
  END IF;

  IF p_id_usuario_admin IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM usuarios
       WHERE id_usuario = p_id_usuario_admin AND estado = 'ACTIVO') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El usuario administrador no existe o esta dado de baja';
  END IF;

  SET @usuario_id = p_id_usuario_admin;

  UPDATE reservas SET estado = p_nuevo_estado
  WHERE folio = p_folio;

  SET @usuario_id = NULL;
END //

CREATE PROCEDURE sp_mostrar_reservas(
  IN p_estado VARCHAR(20),
  IN p_fecha_reserva DATE,
  IN p_id_area INT,
  IN p_folio VARCHAR(10),
  IN p_id_espacio INT
)
BEGIN
  IF p_estado IS NOT NULL
     AND p_estado NOT IN ('PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'VENCIDA') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El estado de la reserva no es valido';
  END IF;

  SELECT id_reserva, folio, nombre_solicito, id_area, nombre_area, id_espacio, nombre_espacio, id_tipo_espacio,
    titulo_tipo_espacio, fecha_reserva, hora_inicio, hora_final, estado, descripcion, fecha_creacion
  FROM vw_reservas_detalles
  WHERE (p_estado IS NULL OR estado = p_estado) AND (p_fecha_reserva IS NULL OR fecha_reserva = p_fecha_reserva)
    AND (p_id_area IS NULL OR id_area = p_id_area)
    AND (p_folio IS NULL OR folio = p_folio)
    AND (p_id_espacio IS NULL OR id_espacio = p_id_espacio)
  ORDER BY fecha_reserva DESC, hora_inicio ASC;
END //

CREATE PROCEDURE sp_obtener_historial(
  IN p_folio VARCHAR(10),
  IN p_usuario VARCHAR(150),
  IN p_fecha DATE,
  IN p_id_area INT
)
BEGIN
  SELECT h.id_historial, h.id_reserva, r.folio, h.id_usuario_realizo, u.nombre AS usuario_realizo, h.accion_realizada,
    h.estado_previo, h.estado_nuevo, h.fecha_cambio, r.fecha_reserva, r.id_area, a.nombre_area
  FROM historial_reservas h
  INNER JOIN reservas r ON h.id_reserva = r.id_reserva
  INNER JOIN areas a ON r.id_area = a.id_area
  LEFT JOIN usuarios u ON h.id_usuario_realizo = u.id_usuario
  WHERE (p_folio IS NULL OR r.folio = p_folio)
    AND (p_usuario IS NULL OR (p_usuario REGEXP '^[0-9]+$' AND h.id_usuario_realizo = CAST(p_usuario AS UNSIGNED)) OR u.nombre LIKE CONCAT('%', p_usuario, '%'))
    AND (p_fecha IS NULL OR DATE(h.fecha_cambio) = p_fecha)
    AND (p_id_area IS NULL OR r.id_area = p_id_area)
  ORDER BY h.fecha_cambio DESC;
END //

DELIMITER ;
