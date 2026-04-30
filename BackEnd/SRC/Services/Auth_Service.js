const db = require('../Config/BD_Config');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const ENV = require('../Config/Env_Config');
const ApiError = require('../Utils/Api_Error');
const esHashBcrypt = (valor) => typeof valor === 'string' && valor.startsWith('$2');
const normalizarRol = (rol) => String(rol || '').trim().toUpperCase();

const login = async (nombre, contrasena) => {
    if (!nombre || !contrasena) {
        throw new ApiError('Nombre y contrasena son obligatorios', 400);
    }

    const [rows] = await db.execute('CALL sp_obtener_usuario_login(?)', [nombre]);
    const usuarios = rows[0] || [];

    if (usuarios.length === 0) {
        throw new ApiError('Usuario no encontrado', 401);
    }

    const usuario = usuarios[0];
    const passwordValido = esHashBcrypt(usuario.contrasena)
        ? await bcrypt.compare(contrasena, usuario.contrasena)
        : contrasena === usuario.contrasena;

    if (!passwordValido) {
        throw new ApiError('Contrasena incorrecta', 401);
    }

    const rol = normalizarRol(usuario.rol);

    if (!esHashBcrypt(usuario.contrasena)) {
        const hash = await bcrypt.hash(contrasena, 10);
        await db.execute(
            'CALL sp_actualizar_contrasena_usuario(?, ?)',
            [usuario.id_usuario, hash]
        );
    }

    const token = jwt.sign(
        {
            id: usuario.id_usuario, 
            rol,
            area: usuario.id_area
        },
        ENV.JWT_SECRET,
        { expiresIn: '8h' }
    );

    return {
        token,
        usuario: {
            id: usuario.id_usuario,
            nombre: usuario.nombre,
            rol,
            area: usuario.id_area
        }
    };
};

module.exports = { login };
