const express = require('express');
const router = express.Router();

const {obtenerTiposEspacio} = require('../Controllers/TiposEspacio_Controller');

router.get('/', obtenerTiposEspacio);

module.exports = router;