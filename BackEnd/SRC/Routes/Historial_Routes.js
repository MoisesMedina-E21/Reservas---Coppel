const express = require('express');
const router = express.Router();
const { obtenerHistorial } = require('../Controllers/Historial_Controller');
const verificarToken = require('../Middleware/Auth_Middleware');
const permitirRoles = require('../Middleware/Rol_Middleware');
const validarArea = require('../Middleware/Area_Middleware');

router.get('/', verificarToken, permitirRoles('ADMIN', 'JEFE'), validarArea, obtenerHistorial);

module.exports = router;