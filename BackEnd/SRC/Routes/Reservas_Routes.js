const express = require('express');
const router = express.Router();
const { crearReserva, obtenerDisponibilidad, obtenerReservas, responderReserva, modificarReserva, obtenerEstadoReserva } = require('../Controllers/Reservas_Controller');
const verificarToken = require('../Middleware/Auth_Middleware');
const permitirRoles = require('../Middleware/Rol_Middleware');
const validarArea = require('../Middleware/Area_Middleware');

router.post('/', crearReserva);
router.get('/estado/:folio', obtenerEstadoReserva);
router.get('/consultar/:folio', obtenerEstadoReserva);
router.get('/disponibilidad', obtenerDisponibilidad);
router.get('/', verificarToken, permitirRoles('ADMIN', 'JEFE'), validarArea, obtenerReservas);
router.post('/responder', verificarToken, permitirRoles('ADMIN', 'JEFE'), responderReserva);
router.put('/', verificarToken, permitirRoles('ADMIN'), modificarReserva);

module.exports = router;
