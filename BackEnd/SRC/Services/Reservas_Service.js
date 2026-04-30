const db = require('../Config/BD_Config');
const ApiError = require('../Utils/Api_Error');
const {
    pick,
    nullIfEmpty,
    toIntOrNull,
    formatDate,
    ensureTimeWithSeconds,
    mapReserva
} = require('../Utils/Normalizar_Datos');

const ESTADOS_RESERVA = ['PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'VENCIDA'];

const parseFecha = (fecha) => {
    if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        return null;
    }

    const [year, month, day] = fecha.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day));
};

const fechaHoyUtc = () => {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
};

const minutosDesdeMedianoche = (hora) => {
    const time = ensureTimeWithSeconds(hora);

    if (!time || !/^\d{2}:\d{2}:\d{2}$/.test(time)) {
        return null;
    }

    const [hours, minutes] = time.split(':').map(Number);
    return (hours * 60) + minutes;
};

const validarReglasHorario = (fecha, horaInicio, horaFinal) => {
    const fechaObj = parseFecha(fecha);

    if (!fechaObj) {
        throw new ApiError('La fecha de reserva no es valida');
    }

    const dia = fechaObj.getUTCDay();

    if (dia === 0 || dia === 6) {
        throw new ApiError('Solo se pueden hacer reservas de lunes a viernes');
    }

    const hoy = fechaHoyUtc();
    const maximo = new Date(hoy);
    maximo.setUTCDate(hoy.getUTCDate() + 30);

    if (fechaObj < hoy) {
        throw new ApiError('No se pueden reservar fechas pasadas');
    }

    if (fechaObj > maximo) {
        throw new ApiError('Solo se pueden hacer reservas dentro de los siguientes 30 dias');
    }

    const inicio = minutosDesdeMedianoche(horaInicio);
    const fin = minutosDesdeMedianoche(horaFinal);

    if (inicio === null || fin === null) {
        throw new ApiError('El formato de hora no es valido');
    }

    if (inicio >= fin) {
        throw new ApiError('La hora de inicio debe ser menor que la hora final');
    }

    if (inicio < 540 || fin > 1020) {
        throw new ApiError('La reserva debe estar dentro del horario laboral de 09:00 a 17:00');
    }

    if (inicio % 30 !== 0 || fin % 30 !== 0) {
        throw new ApiError('Las reservas deben usar bloques de 30 minutos');
    }
};

const actualizarReservasVencidas = async () => {
    await db.execute('CALL sp_actualizar_reservas_vencidas()');
};

const normalizarPayloadReserva = (data) => ({
    folio: nullIfEmpty(pick(data, ['folio', 'token'])),
    nombreSolicito: nullIfEmpty(pick(data, ['nombre_solicito', 'nombre_Solicito', 'nombre'])),
    idArea: toIntOrNull(pick(data, ['id_area', 'id_Area'])),
    idEspacio: toIntOrNull(pick(data, ['id_espacio', 'id_Espacio'])),
    fechaReserva: formatDate(pick(data, ['fecha_reserva', 'fecha_Reserva', 'fecha'])),
    horaInicio: ensureTimeWithSeconds(pick(data, ['hora_inicio', 'hora_Inicio'])),
    horaFinal: ensureTimeWithSeconds(pick(data, ['hora_final', 'hora_Final'])),
    descripcion: nullIfEmpty(data.descripcion),
    estado: nullIfEmpty(data.estado)?.toUpperCase()
});

const crearReserva = async (data) => {
    const reserva = normalizarPayloadReserva(data);

    if (!reserva.nombreSolicito || !reserva.idArea || !reserva.idEspacio || !reserva.fechaReserva || !reserva.horaInicio || !reserva.horaFinal) {
        throw new ApiError('Nombre, area, espacio, fecha y horario son obligatorios');
    }

    validarReglasHorario(reserva.fechaReserva, reserva.horaInicio, reserva.horaFinal);

    const [rows] = await db.execute(
        'CALL sp_crear_reserva(?, ?, ?, ?, ?, ?, ?)',
        [
            reserva.nombreSolicito,
            reserva.idArea,
            reserva.idEspacio,
            reserva.fechaReserva,
            reserva.horaInicio,
            reserva.horaFinal,
            reserva.descripcion
        ]
    );

    const folio = rows[0]?.[0]?.folio_generado;

    return {
        msg: 'Reserva creada correctamente',
        token: folio,
        folio
    };
};

const obtenerDisponibilidad = async (filtros = {}) => {
    const idEspacio = toIntOrNull(pick(filtros, ['id_espacio', 'id_Espacio', 'idEspacio']));
    const fechaReserva = formatDate(pick(filtros, ['fecha_reserva', 'fecha_Reserva', 'fecha']));

    if (!idEspacio || !fechaReserva) {
        throw new ApiError('id_espacio y fecha son obligatorios');
    }

    validarReglasHorario(fechaReserva, '09:00:00', '09:30:00');
    await actualizarReservasVencidas();

    const [rows] = await db.execute(
        'CALL sp_obtener_disponibilidad(?, ?)',
        [idEspacio, fechaReserva]
    );

    return rows[0].map((row) => ({
        hora_inicio_bloque: row.hora_inicio_bloque,
        hora_fin_bloque: row.hora_fin_bloque,
        hora_Inicio_Bloque: row.hora_inicio_bloque,
        hora_Fin_Bloque: row.hora_fin_bloque
    }));
};

const obtenerReservas = async (filtros = {}, usuario = null) => {
    await actualizarReservasVencidas();

    const folio = nullIfEmpty(pick(filtros, ['folio', 'token']));
    const fechaReserva = formatDate(pick(filtros, ['fecha_reserva', 'fecha_Reserva', 'fecha']));
    const idEspacio = toIntOrNull(pick(filtros, ['id_espacio', 'id_Espacio', 'espacio']));
    const estadoFiltro = nullIfEmpty(filtros.estado);
    let idArea = toIntOrNull(pick(filtros, ['id_area', 'id_Area', 'area']));
    let estados = [];

    if (usuario?.rol === 'JEFE') {
        if (idArea !== null && idArea !== usuario.area) {
            throw new ApiError('No puedes consultar reservas de otra area', 403);
        }

        idArea = usuario.area;
    }

    if (estadoFiltro) {
        estados = String(estadoFiltro)
            .split(',')
            .map((estado) => estado.trim().toUpperCase())
            .filter((estado) => ESTADOS_RESERVA.includes(estado));

        if (estados.length === 0) {
            throw new ApiError('Estado de reserva no valido');
        }
    }

    const estadoSp = estados.length === 1 ? estados[0] : null;
    const [rows] = await db.execute(
        'CALL sp_mostrar_reservas(?, ?, ?, ?, ?)',
        [estadoSp, fechaReserva, idArea, folio, idEspacio]
    );

    let reservas = rows[0].map(mapReserva);

    if (estados.length > 1) {
        reservas = reservas.filter((reserva) => estados.includes(reserva.estado));
    }

    return reservas;
};

const obtenerReservaPorFolio = async (folio) => {
    await actualizarReservasVencidas();

    const [rows] = await db.execute(
        'CALL sp_mostrar_reservas(?, ?, ?, ?, ?)',
        [null, null, null, folio, null]
    );

    return rows[0]?.[0] ? mapReserva(rows[0][0]) : null;
};

const responderReserva = async (folio, estado, usuario) => {
    await actualizarReservasVencidas();

    const nuevoEstado = nullIfEmpty(estado)?.toUpperCase();

    if (!folio || !nuevoEstado) {
        throw new ApiError('Folio y estado son obligatorios');
    }

    if (!['ACEPTADA', 'RECHAZADA'].includes(nuevoEstado)) {
        throw new ApiError('La respuesta debe ser ACEPTADA o RECHAZADA');
    }

    const reserva = await obtenerReservaPorFolio(folio);

    if (!reserva) {
        throw new ApiError('La reserva indicada no existe', 404);
    }

    if (usuario?.rol === 'JEFE' && reserva.id_area !== usuario.area) {
        throw new ApiError('No puedes responder reservas de otra area', 403);
    }

    if (usuario?.rol === 'JEFE' && reserva.estado !== 'PENDIENTE') {
        throw new ApiError('Los jefes solo pueden responder reservas PENDIENTES');
    }

    if (usuario?.rol === 'ADMIN' && reserva.estado === 'VENCIDA') {
        throw new ApiError('No se puede modificar el estado de una reserva VENCIDA');
    }

    await db.execute(
        'CALL sp_responder_reserva(?, ?, ?)',
        [folio, nuevoEstado, usuario.id]
    );

    return { msg: 'Reserva actualizada', folio, estado: nuevoEstado };
};

const modificarReserva = async (data, usuario) => {
    const reserva = normalizarPayloadReserva(data);

    if (!reserva.folio) {
        throw new ApiError('El folio es obligatorio');
    }

    const actual = await obtenerReservaPorFolio(reserva.folio);

    if (!actual) {
        throw new ApiError('La reserva indicada no existe', 404);
    }

    if (usuario?.rol !== 'ADMIN') {
        throw new ApiError('Solo ADMIN puede modificar reservas', 403);
    }

    const fechaFinal = reserva.fechaReserva || actual.fecha_reserva;
    const horaInicioFinal = reserva.horaInicio || actual.hora_inicio;
    const horaFinalFinal = reserva.horaFinal || actual.hora_final;
    const estadoFinal = reserva.estado || null;

    if (estadoFinal && !['PENDIENTE', 'ACEPTADA', 'RECHAZADA'].includes(estadoFinal)) {
        throw new ApiError('El estado solo puede ser PENDIENTE, ACEPTADA o RECHAZADA');
    }

    validarReglasHorario(fechaFinal, horaInicioFinal, horaFinalFinal);

    await db.execute(
        'CALL sp_modificar_reserva(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
            reserva.folio,
            reserva.nombreSolicito,
            usuario.id,
            reserva.idArea,
            reserva.idEspacio,
            reserva.fechaReserva,
            reserva.horaInicio,
            reserva.horaFinal,
            reserva.descripcion,
            estadoFinal
        ]
    );

    return {
        msg: 'Reserva modificada correctamente',
        folio: reserva.folio,
        ...(estadoFinal && estadoFinal !== actual.estado ? { estado: estadoFinal } : {})
    };
};

const consultarEstado = async (folio) => {
    const folioNormalizado = String(folio || '').trim();
    await actualizarReservasVencidas();

    const [rows] = await db.execute('CALL sp_obtener_estado_reserva(?)', [folioNormalizado]);
    const estadoReserva = rows[0]?.[0];

    if (!estadoReserva) {
        return null;
    }

    return {
        folio: estadoReserva.folio,
        token: estadoReserva.folio,
        nombre_Solicito: estadoReserva.nombre_solicito,
        fecha_Reserva: formatDate(estadoReserva.fecha_reserva),
        hora_Inicio: estadoReserva.hora_inicio,
        hora_Final: estadoReserva.hora_final,
        estado: estadoReserva.estado,
        motivo_estado: estadoReserva.motivo_estado
    };
};

module.exports = {crearReserva, obtenerDisponibilidad, obtenerReservas, responderReserva, modificarReserva, consultarEstado};
