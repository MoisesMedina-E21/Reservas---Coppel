const express = require('express');
const router = express.Router();
const authRoutes = require('./Auth_Routes');
const areasRoutes = require('./Areas_Routes');
const reservasRoutes = require('./Reservas_Routes');
const espaciosRoutes = require('./Espacios_Routes');
const usuariosRoutes = require('./Usuarios_Routes');
const historialRoutes = require('./Historial_Routes');
const tiposEspacioRoutes = require('./TiposEspacio_Routes');

router.use('/auth', authRoutes);
router.use('/areas', areasRoutes);
router.use('/reservas', reservasRoutes);
router.use('/espacios', espaciosRoutes);
router.use('/usuarios', usuariosRoutes);
router.use('/historial', historialRoutes);
router.use('/tipos-espacio', tiposEspacioRoutes);

module.exports = router;