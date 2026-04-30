const db = require('../Config/BD_Config');
const ApiError = require('../Utils/Api_Error');
const { mapEspacio, nullIfEmpty, toIntOrNull } = require('../Utils/Normalizar_Datos');

const obtenerEspacios = async (filtros = {}) => {
    const idTipoEspacio = toIntOrNull(filtros.tipo || filtros.id_tipo_espacio || filtros.id_Tipo_Espacio);
    const nombre = nullIfEmpty(filtros.nombre || filtros.nombre_espacio || filtros.nombre_Espacio);
    const estado = nullIfEmpty(filtros.estado);

    const [rows] = await db.execute(
        'CALL sp_obtener_espacios(?, ?, ?)',
        [idTipoEspacio, estado, nombre]
    );

    return rows[0].map(mapEspacio);
};

const crearEspacio = async (data) => {
    const idTipoEspacio = toIntOrNull(data.id_tipo_espacio || data.id_Tipo_Espacio || data.id_tipo);
    const nombreEspacio = nullIfEmpty(data.nombre_espacio || data.nombre_Espacio || data.nombre);
    const capacidad = toIntOrNull(data.capacidad);
    const descripcion = nullIfEmpty(data.descripcion);

    if (!idTipoEspacio || !nombreEspacio || !capacidad) {
        throw new ApiError('Tipo, nombre y capacidad son obligatorios');
    }

    const [rows] = await db.execute(
        'CALL sp_crear_espacio(?, ?, ?, ?)',
        [idTipoEspacio, nombreEspacio, capacidad, descripcion]
    );

    return {
        msg: 'Espacio creado correctamente',
        id_espacio: rows[0]?.[0]?.id_espacio_creado
    };
};

const modificarEspacio = async (data) => {
    const idEspacio = toIntOrNull(data.id_espacio || data.id_Espacio);

    if (!idEspacio) {
        throw new ApiError('id_espacio es obligatorio');
    }

    await db.execute(
        'CALL sp_modificar_espacio(?, ?, ?, ?, ?, ?)',
        [
            idEspacio,
            toIntOrNull(data.id_tipo_espacio || data.id_Tipo_Espacio || data.id_tipo),
            nullIfEmpty(data.nombre_espacio || data.nombre_Espacio || data.nombre),
            toIntOrNull(data.capacidad),
            nullIfEmpty(data.descripcion),
            nullIfEmpty(data.estado)
        ]
    );

    return { msg: 'Espacio actualizado' };
};

module.exports = { obtenerEspacios, crearEspacio, modificarEspacio};
