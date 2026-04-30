const express = require('express');
const cors = require('cors');
require('dotenv').config();
const ENV = require('./SRC/Config/Env_Config');
const routes = require('./SRC/Routes/All_Routes');
const errorMiddleware = require('./SRC/Middleware/Error_Middleware');
const app = express();

app.use(cors({
    origin: ENV.CORS_ORIGIN,
    credentials: true
}));
app.use(express.json());
app.get('/health', (req, res) => {
    res.json({ ok: true, service: 'backend-reservas' });
});
app.use('/api', routes);
app.use(errorMiddleware);

const PORT = ENV.PORT;

app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});
