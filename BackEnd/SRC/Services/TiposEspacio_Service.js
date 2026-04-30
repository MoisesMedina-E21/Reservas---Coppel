const db = require('../Config/BD_Config');
const { mapTipoEspacio } = require('../Utils/Normalizar_Datos');

class TiposEspacioService {
    static async obtenerTipos() {
        const [rows] = await db.query('CALL sp_obtener_tipos_espacio()');
        return rows[0].map(mapTipoEspacio);
    }
}

module.exports = TiposEspacioService;
