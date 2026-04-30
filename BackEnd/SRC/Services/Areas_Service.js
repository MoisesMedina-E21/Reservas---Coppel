const db = require('../Config/BD_Config');
const { mapArea } = require('../Utils/Normalizar_Datos');

class AreasService {
    static async obtenerAreas() {
        const [rows] = await db.query('CALL sp_obtener_areas()');
        return rows[0].map(mapArea);
    }
}

module.exports = AreasService;
