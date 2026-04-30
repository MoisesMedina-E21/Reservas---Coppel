const espaciosService = require('../Services/Espacios_Service');

const obtenerEspacios = async (req, res) => {
    try {
        const result = await espaciosService.obtenerEspacios(req.query);

        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const crearEspacio = async (req, res) => {
    try {
        const result = await espaciosService.crearEspacio(req.body);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const modificarEspacio = async (req, res) => {
    try {
        const result = await espaciosService.modificarEspacio(req.body);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

module.exports = { obtenerEspacios, crearEspacio, modificarEspacio };
