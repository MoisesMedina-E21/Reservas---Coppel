const authService = require('../Services/Auth_Service');

const login = async (req, res) => {
    try {
        const { nombre } = req.body;
        const contrasena = req.body.contrasena || req.body.password || req.body['contraseña'];
        const result = await authService.login(nombre, contrasena);

        res.json(result);
    } catch (error) {
        res.status(error.statusCode || 401).json({ error: error.message });
    }
};

module.exports = { login };
