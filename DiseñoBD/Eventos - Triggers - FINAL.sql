DELIMITER //

CREATE PROCEDURE sp_validar_reserva(
  IN p_id_reserva INT,
  IN p_id_espacio INT,
  IN p_fecha_reserva DATE,
  IN p_hora_inicio TIME,
  IN p_hora_final TIME
)
BEGIN
  IF p_hora_inicio >= p_hora_final THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La hora de inicio debe ser menor que la hora final';
  END IF;

  IF p_hora_inicio < CAST('09:00:00' AS TIME) OR p_hora_final > CAST('17:00:00' AS TIME) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La reserva debe respetar el horario laboral';
  END IF;

  IF MOD(TIME_TO_SEC(p_hora_inicio), 1800) <> 0 OR MOD(TIME_TO_SEC(p_hora_final), 1800) <> 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Las reservas deben usar bloques de 30 minutos';
  END IF;

  IF p_fecha_reserva < CURDATE() THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No se pueden reservar fechas pasadas';
  END IF;

  IF p_fecha_reserva > DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Las reservas solo estan disponibles en un margen de 30 dias';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM espacios e
    WHERE e.id_espacio = p_id_espacio
      AND e.estado = 'DISPONIBLE'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'El espacio no existe o no esta disponible';
  END IF;

  IF EXISTS (
    SELECT 1 FROM reservas r
    WHERE r.id_espacio = p_id_espacio
      AND r.fecha_reserva = p_fecha_reserva
      AND r.estado IN ('PENDIENTE', 'ACEPTADA')
      AND (p_id_reserva IS NULL OR r.id_reserva <> p_id_reserva)
      AND p_hora_inicio < r.hora_final
      AND p_hora_final > r.hora_inicio
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El horario ya esta ocupado';
  END IF;
END //

CREATE TRIGGER trg_reservas_validar_insert
BEFORE INSERT ON reservas FOR EACH ROW
BEGIN
  IF NEW.estado IN ('PENDIENTE', 'ACEPTADA') THEN
    CALL sp_validar_reserva(
      NULL,
      NEW.id_espacio,
      NEW.fecha_reserva,
      NEW.hora_inicio,
      NEW.hora_final
    );
  END IF;
END //

CREATE TRIGGER trg_reservas_validar_update
BEFORE UPDATE ON reservas FOR EACH ROW
BEGIN
  IF NEW.estado IN ('PENDIENTE', 'ACEPTADA')
     AND (
       OLD.estado <> NEW.estado
       OR OLD.id_espacio <> NEW.id_espacio
       OR OLD.fecha_reserva <> NEW.fecha_reserva
       OR OLD.hora_inicio <> NEW.hora_inicio
       OR OLD.hora_final <> NEW.hora_final
     ) THEN
    CALL sp_validar_reserva(
      OLD.id_reserva,
      NEW.id_espacio,
      NEW.fecha_reserva,
      NEW.hora_inicio,
      NEW.hora_final
    );
  END IF;
END //

CREATE TRIGGER trg_reservas_historial_update
AFTER UPDATE ON reservas FOR EACH ROW
BEGIN
  IF OLD.estado <> NEW.estado
     OR OLD.fecha_reserva <> NEW.fecha_reserva
     OR OLD.id_espacio <> NEW.id_espacio
     OR OLD.hora_inicio <> NEW.hora_inicio
     OR OLD.hora_final <> NEW.hora_final THEN
    INSERT INTO historial_reservas (
      id_reserva,
      id_usuario_realizo,
      accion_realizada,
      estado_previo,
      estado_nuevo
    )
    VALUES (
      OLD.id_reserva,
      @usuario_id,
      CASE
        WHEN OLD.estado <> NEW.estado
             AND NEW.estado = 'VENCIDA'
             AND @usuario_id IS NULL THEN 'VENCIMIENTO AUTOMATICO'
        WHEN OLD.estado <> NEW.estado THEN 'CAMBIO DE ESTADO'
        ELSE 'MODIFICACION DE DATOS'
      END,
      OLD.estado,
      NEW.estado
    );
  END IF;
END //

CREATE EVENT ev_reservas_vencidas
ON SCHEDULE EVERY 1 DAY STARTS (TIMESTAMP(CURRENT_DATE) + INTERVAL 1 DAY + INTERVAL 1 MINUTE)
DO
BEGIN
  UPDATE reservas SET estado = 'VENCIDA'
  WHERE fecha_reserva < CURDATE()AND estado IN ('PENDIENTE', 'ACEPTADA');
END //

DELIMITER ;