const db = require('../Config/BD_Config');
const ApiError = require('../Utils/Api_Error');
const { formatDate, nullIfEmpty, pick, toIntOrNull } = require('../Utils/Normalizar_Datos');

const mapHistorial = (row) => ({
    id_historial: row.id_historial,
    id_reserva: row.id_reserva,
    folio: row.folio,
    token: row.folio,
    id_usuario_realizo: row.id_usuario_realizo,
    usuario_realizo: row.usuario_realizo,
    accion_realizada: row.accion_realizada,
    estado_previo: row.estado_previo,
    estado_nuevo: row.estado_nuevo,
    fecha_cambio: row.fecha_cambio,
    fecha_reserva: formatDate(row.fecha_reserva),
    id_area: row.id_area,
    nombre_area: row.nombre_area
});

const obtenerHistorial = async (filtros = {}, usuario = null) => {
    const folio = nullIfEmpty(pick(filtros, ['folio', 'token']));
    const usuarioFiltro = nullIfEmpty(pick(filtros, ['usuario', 'id_usuario', 'id_Usuario']));
    const fecha = formatDate(filtros.fecha);
    let idArea = toIntOrNull(pick(filtros, ['id_area', 'id_Area', 'area']));

    if (usuario?.rol === 'JEFE') {
        if (idArea !== null && idArea !== usuario.area) {
            throw new ApiError('No puedes consultar historial de otra area', 403);
        }

        idArea = usuario.area;
    }

    const [rows] = await db.execute(
        'CALL sp_obtener_historial(?, ?, ?, ?)',
        [folio, usuarioFiltro, fecha, idArea]
    );

    return rows[0].map(mapHistorial);
};

module.exports = {obtenerHistorial};
