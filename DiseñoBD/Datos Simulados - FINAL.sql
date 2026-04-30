INSERT INTO areas (nombre_area) 
VALUES
  ('Recursos Humanos'),
  ('Sistemas'),
  ('Finanzas'),
  ('Operaciones'),
  ('Marketing');

INSERT INTO tipos_espacio (titulo_tipo_espacio) 
VALUES
  ('Sala pequena'),
  ('Sala grande'),
  ('Auditorio'),
  ('Area descanso');

INSERT INTO espacios (id_tipo_espacio, nombre_espacio, capacidad, descripcion) 
VALUES
  (1, 'Sala A1', 6, 'Sala pequena para juntas rapidas'),
  (1, 'Sala A2', 8, 'Sala pequena con proyector'),
  (2, 'Sala B1', 15, 'Sala grande para equipos'),
  (2, 'Sala B2', 20, 'Sala grande ejecutiva'),
  (3, 'Auditorio Central', 50, 'Eventos y presentaciones'),
  (4, 'Zona Relax 1', 10, 'Area de descanso'),
  (4, 'Zona Relax 2', 12, 'Area con sillones');

INSERT INTO usuarios (nombre, contrasena, id_area, rol) 
VALUES
  ('Carlos Admin', '$2b$10$gIoZ7.2mm6pbFVKPnJ9XoOvimnxPCr7.8rEFn8BKMhjXX2CZ5ih0m', 1, 'ADMIN'),
  ('Laura Marketing', '$2b$10$gIoZ7.2mm6pbFVKPnJ9XoOvimnxPCr7.8rEFn8BKMhjXX2CZ5ih0m', 2, 'JEFE'),
  ('Miguel Finanzas', '$2b$10$gIoZ7.2mm6pbFVKPnJ9XoOvimnxPCr7.8rEFn8BKMhjXX2CZ5ih0m', 3, 'JEFE'),
  ('Ana Operaciones', '$2b$10$gIoZ7.2mm6pbFVKPnJ9XoOvimnxPCr7.8rEFn8BKMhjXX2CZ5ih0m', 4, 'JEFE'),
  ('Sofia Marketing', '$2b$10$gIoZ7.2mm6pbFVKPnJ9XoOvimnxPCr7.8rEFn8BKMhjXX2CZ5ih0m', 5, 'JEFE'),
  ('MoisesME', '$2b$10$gIoZ7.2mm6pbFVKPnJ9XoOvimnxPCr7.8rEFn8BKMhjXX2CZ5ih0m', 1, 'ADMIN'),
  ('Laura Sistemas', '$2b$10$.KPPUKZ4nMm8ZckI5dMJwuSIVl2FXFaGxB3CJPR489io/oq0tvv0G', 2, 'JEFE'),
  ('Lelisa', '$2b$10$3VIytjQR/EsgQ/2T.NLzzOHuGlmgXxdj7ZduQqwoFDLo1WF5AcxR2', 2, 'ADMIN'),
  ('HJAIR', '$2b$10$6qtGEVbpRLRvLSgPj3S7N./nxsesqyo9cIc4TIJxR/Mtzi30qESNK', 3, 'JEFE');

INSERT INTO reservas (folio, nombre_solicito, id_area, id_espacio, fecha_reserva, hora_inicio, hora_final, descripcion, estado)
VALUES
  ('ABC124', 'Juan Perez', 2, 1, CURDATE() + INTERVAL 1 DAY, '09:00:00', '09:30:00', 'Reunion diaria', 'PENDIENTE'),
  ('DEF456', 'Maria Lopez', 3, 3, CURDATE() + INTERVAL 2 DAY, '10:00:00', '11:00:00', 'Planeacion financiera', 'ACEPTADA'),
  ('GHI789', 'Pedro Ruiz', 4, 2, CURDATE() + INTERVAL 3 DAY, '11:30:00', '12:00:00', 'Seguimiento operativo', 'RECHAZADA'),
  ('JKL012', 'Luis Gomez', 5, 5, CURDATE() + INTERVAL 4 DAY, '13:00:00', '14:00:00', 'Evento marketing', 'PENDIENTE'),
  ('MNO345', 'Ana Torres', 1, 4, CURDATE() + INTERVAL 5 DAY, '15:00:00', '15:30:00', 'Reunion RH', 'ACEPTADA');