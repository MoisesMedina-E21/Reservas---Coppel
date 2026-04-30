const express = require('express');
const router = express.Router();
const {obtenerUsuarios, crearUsuario, modificarUsuario} = require('../Controllers/Usuario_Controller');
const verificarToken = require('../Middleware/Auth_Middleware');
const permitirRoles = require('../Middleware/Rol_Middleware');

router.get('/', verificarToken, permitirRoles('ADMIN'), obtenerUsuarios);
router.post('/', verificarToken, permitirRoles('ADMIN'), crearUsuario);
router.put('/', verificarToken, permitirRoles('ADMIN'), modificarUsuario);

module.exports = router;