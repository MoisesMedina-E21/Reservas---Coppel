const historialService = require('../Services/Historial_Service');

const obtenerHistorial = async (req, res) => {
    try {
        const result = await historialService.obtenerHistorial(req.query, req.usuario);

        res.json(result);

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

module.exports = { obtenerHistorial };
