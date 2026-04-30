const AreasService = require('../Services/Areas_Service');

const obtenerAreas = async (req, res) => {
    try {
        const areas = await AreasService.obtenerAreas();

        res.json(areas);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
};

module.exports = { obtenerAreas };