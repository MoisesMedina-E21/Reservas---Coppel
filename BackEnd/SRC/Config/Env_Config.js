require('dotenv').config();

const ENV = {
    PORT: process.env.PORT || 3000,
    DB_HOST: process.env.DB_HOST || 'localhost',
    DB_USER: process.env.DB_USER || 'root',
    DB_PASSWORD: process.env.DB_PASSWORD || '',
    DB_NAME: process.env.DB_NAME || 'reservas',
    JWT_SECRET: process.env.JWT_SECRET || 'super_secret_key',
    CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
    NODE_ENV: process.env.NODE_ENV || 'development'
};

module.exports = ENV;
