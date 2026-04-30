const express = require('express');
const router = express.Router();
const { obtenerEspacios, crearEspacio, modificarEspacio} = require('../Controllers/Espacios_Controller');
const verificarToken = require('../Middleware/Auth_Middleware');
const permitirRoles = require('../Middleware/Rol_Middleware');

router.get('/', obtenerEspacios);
router.post('/', verificarToken, permitirRoles('ADMIN'), crearEspacio);
router.put('/', verificarToken, permitirRoles('ADMIN'), modificarEspacio);

module.exports = router;