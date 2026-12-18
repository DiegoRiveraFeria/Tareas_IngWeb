import express from 'express';
import { poolPromise } from './config/db.js';
import { identificar } from './middleware/auth.js';
import accesos from './routes/accesos.js';
import { aHttp } from './utils/errores.js';
const app = express();//configuramos el servidor express
app.use(express.json());
//htttp://localhost:3000/api/accesos ->se concatene en api/accessos simepre y cuando se tengan los permisos
app.use('/api/accesos', identificar, accesos);//vas a poder acceder ala ruta api accesos siempre y cuando saltes la identificacion y se le pasa el middleware identificar y la ruta accesos
//exije el middleware identificar para poder acceder a la ruta accesos y se le pasa el middleware identificar y la ruta accesos
app.use(aHttp);
await poolPromise;  // si la BD no responde, falla al arrancar
app.listen(process.env.PORT_MSSQL || 3000);
const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`[MAIN] API SQL Server escuchando en http://localhost:${port}`);
});