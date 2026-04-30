const db = require('../Config/BD_Config');
const bcrypt = require('bcrypt');
const ApiError = require('../Utils/Api_Error');
const { mapUsuario, nullIfEmpty, pick, toIntOrNull } = require('../Utils/Normalizar_Datos');

const obtenerUsuarios = async (filtros = {}) => {
    const estado = nullIfEmpty(filtros.estado);
    const idArea = toIntOrNull(pick(filtros, ['id_area', 'id_Area', 'area']));
    const nombre = nullIfEmpty(filtros.nombre);

    const [rows] = await db.execute(
        'CALL sp_obtener_usuarios(?, ?, ?)',
        [estado, idArea, nombre]
    );

    return rows[0].map(mapUsuario);
};

const crearUsuario = async (data) => {
    const nombre = nullIfEmpty(data.nombre);
    const contrasena = nullIfEmpty(data.contrasena || data.password || data['contraseña']);
    const rol = nullIfEmpty(data.rol);
    const idArea = toIntOrNull(data.id_area || data.id_Area);

    if (!nombre || !contrasena || !rol) {
        throw new ApiError('Nombre, contrasena y rol son obligatorios');
    }

    const hashedPassword = await bcrypt.hash(contrasena, 10);
    const [rows] = await db.execute(
        'CALL sp_crear_usuario(?, ?, ?, ?)',
        [nombre, hashedPassword, rol, idArea]
    );

    return {
        msg: 'Usuario creado correctamente',
        id_usuario: rows[0]?.[0]?.id_usuario_creado
    };
};

const modificarUsuario = async (data) => {
    const idUsuario = toIntOrNull(data.id_usuario || data.id_Usuario);

    if (!idUsuario) {
        throw new ApiError('id_usuario es obligatorio');
    }

    await db.execute(
        'CALL sp_modificar_usuario(?, ?, ?, ?, ?)',
        [
            idUsuario,
            nullIfEmpty(data.nombre),
            nullIfEmpty(data.rol),
            toIntOrNull(data.id_area || data.id_Area),
            nullIfEmpty(data.estado)
        ]
    );

    return { msg: 'Usuario actualizado' };
};

module.exports = { obtenerUsuarios, crearUsuario, modificarUsuario };
