import express from 'express';
import { pool } from './config/mysql-cfg.js';
import { identificar } from './middleware/auth-my.js';
import accesosMy from './routes/accesos-my.js';
import { aHttpMy } from './utils/errores-my.js';

const app = express();
app.use(express.json());
app.use('/api/accesos', identificar, accesosMy);
app.use(aHttpMy);

await pool.query('SELECT 1');
console.log(`MySQL listo en el puerto ${process.env.DB_PORT_MY || 3306}`);

const port = process.env.PORT_MYSQL || 3001;
app.listen(port, () => {
    console.log(`[ALT] API MySQL escuchando en http://localhost:${port}`);
});