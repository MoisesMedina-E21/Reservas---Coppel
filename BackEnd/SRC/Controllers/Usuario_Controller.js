const usuarioService = require('../Services/Usuarios_Service');

const obtenerUsuarios = async (req, res) => {
    try {
        const result = await usuarioService.obtenerUsuarios(req.query);

        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const crearUsuario = async (req, res) => {
    try {
        const result = await usuarioService.crearUsuario(req.body);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const modificarUsuario = async (req, res) => {
    try {
        const result = await usuarioService.modificarUsuario(req.body);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

module.exports = { obtenerUsuarios, crearUsuario, modificarUsuario };
