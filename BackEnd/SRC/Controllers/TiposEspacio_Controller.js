const TiposService = require('../Services/TiposEspacio_Service');

const obtenerTiposEspacio = async (req, res) => {
    try {
        const tipos = await TiposService.obtenerTipos();

        res.json(tipos);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
};

module.exports = { obtenerTiposEspacio };