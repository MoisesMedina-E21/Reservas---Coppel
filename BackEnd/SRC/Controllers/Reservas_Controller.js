const reservasService = require('../Services/Reservas_Service');

const responder = (res, data, status = 200) => {
    res.status(status).json(data);
};

const manejarError = (res, error) => {
    res.status(error.statusCode || 400).json({ error: error.message });
};

const crearReserva = async (req, res) => {
    try {
        const result = await reservasService.crearReserva(req.body);
        responder(res, result, 201);
    } catch (error) {
        manejarError(res, error);
    }
};

const obtenerDisponibilidad = async (req, res) => {
    try {
        const result = await reservasService.obtenerDisponibilidad(req.query);
        responder(res, result);
    } catch (error) {
        manejarError(res, error);
    }
};

const obtenerReservas = async (req, res) => {
    try {
        const result = await reservasService.obtenerReservas(req.query, req.usuario);
        responder(res, result);
    } catch (error) {
        manejarError(res, error);
    }
};

const responderReserva = async (req, res) => {
    try {
        const { folio, token } = req.body;
        const estado = req.body.estado || req.body.nuevo_estado || req.body.nuevo_Estado;
        const result = await reservasService.responderReserva(folio || token, estado, req.usuario);
        responder(res, result);
    } catch (error) {
        manejarError(res, error);
    }
};

const modificarReserva = async (req, res) => {
    try {
        const result = await reservasService.modificarReserva(req.body, req.usuario);
        responder(res, result);
    } catch (error) {
        manejarError(res, error);
    }
};

const obtenerEstadoReserva = async (req, res) => {
    try {
        const folio = req.params.folio || req.params.token;
        const data = await reservasService.consultarEstado(folio);

        if (!data) {
            return res.status(404).json({ error: 'Folio no encontrado' });
        }

        return responder(res, data);
    } catch (error) {
        return manejarError(res, error);
    }
};

module.exports = { crearReserva, obtenerDisponibilidad, obtenerReservas, responderReserva, modificarReserva, obtenerEstadoReserva};
