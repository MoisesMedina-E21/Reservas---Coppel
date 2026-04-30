const express = require('express');
const router = express.Router();
const { obtenerAreas} = require('../Controllers/Areas_Controller');

router.get('/', obtenerAreas);

module.exports = router;