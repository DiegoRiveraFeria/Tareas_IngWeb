import sql from 'mssql';//api para conectarse a la base de datos
/*2 cosas para conectar a la base de datos
el conector
cadena de conexion
 */
const config = {
  server: process.env.DB_SERVER,//se obtine eel name del server
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: { encrypt: true, trustServerCertificate: true },//opciones de conexionnecesarias para conectarse a la base de datos y se da la confianza lo  que se hixo al config la base de datos 
  pool: { max: 10, min: 0, idleTimeoutMillis: 30_000 },//se evita crear una conexion por usiuario lo que de hacerse no es practico
  //que es un pool de concexiones? es un grupo de conexiones que se pueden reutilizar para evitar crear una conexion por usuario
};
// Una sola promesa compartida por todo el proyecto
export const poolPromise = new sql.ConnectionPool(config).connect();//se retorna una promesa de cuando se establesca la conexion
export { sql };//en este objetoo se va a tener la conxion 
//lo que hace export es exportar unicamente esa variable la de sql