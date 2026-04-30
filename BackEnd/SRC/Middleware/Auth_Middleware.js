const jwt = require('jsonwebtoken');
const ENV = require('../Config/Env_Config');

const normalizarRol = (rol) => String(rol || '').trim().toUpperCase();

const verificarToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({ error: 'Token requerido' });
        }

        const [type, token] = authHeader.split(' ');

        if (type !== 'Bearer' || !token) {
            return res.status(401).json({ error: 'Token invalido' });
        }

        const decoded = jwt.verify(token, ENV.JWT_SECRET);

        req.usuario = {
            id: decoded.id,
            rol: normalizarRol(decoded.rol),
            area: decoded.area
        };

        return next();
    } catch (error) {
        return res.status(403).json({ error: 'Token invalido o expirado' });
    }
};

module.exports = verificarToken;
