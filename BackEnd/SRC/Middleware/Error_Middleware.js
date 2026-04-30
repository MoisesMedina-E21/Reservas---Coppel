const manejarErrores = (err, req, res, next) => {
    console.error('ERROR:', err);

    if (res.headersSent) {
        return next(err);
    }

    if (err.sqlMessage) {
        return res.status(400).json({ error: err.sqlMessage });
    }

    return res.status(err.statusCode || err.status || 500).json({
        error: err.message || 'Error interno del servidor'
    });
};

module.exports = manejarErrores;
