import mysql from 'mysql2/promise';

const config = {
    host: process.env.DB_HOST_MY ?? process.env.DB_SERVER_MY,
    port: Number(process.env.DB_PORT_MY) || 3306,
    database: process.env.DB_NAME_MY,
    user: process.env.DB_USER_MY,
    password: process.env.DB_PASSWORD_MY,
    ssl: process.env.DB_SSL_MY === 'true'
        ? { rejectUnauthorized: process.env.DB_REJECT_UNAUTHORIZED !== 'false' }
        : undefined,
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 10,
    idleTimeout: 30_000,
    queueLimit: 0
};

export const pool = mysql.createPool(config);
export { mysql };