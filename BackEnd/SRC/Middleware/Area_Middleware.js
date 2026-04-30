const { pick, toIntOrNull } = require('../Utils/Normalizar_Datos');

const validarArea = (req, res, next) => {
    const usuario = req.usuario;

    if (!usuario) {
        return res.status(401).json({ error: 'No autenticado' });
    }

    if (usuario.rol === 'ADMIN') {
        return next();
    }

    if (usuario.rol === 'JEFE') {
        const areaSolicitada = toIntOrNull(pick(req.query, ['area', 'id_area', 'id_Area']));

        if (areaSolicitada !== null && areaSolicitada !== usuario.area) {
            return res.status(403).json({ error: 'No puedes acceder a otra area' });
        }

        req.query.area = usuario.area;
    }

    return next();
};

module.exports = validarArea;
