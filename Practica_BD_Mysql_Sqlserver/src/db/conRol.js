import { poolPromise, sql } from '../config/db.js';
export async function conRol(u, trabajo) {//se lanza y mientras se realiza se continua con lo demas 
const tx = new sql.Transaction(await poolPromise);//nueva transaccion atraves de un pool de conexion 
await tx.begin();                      // reserva UNA conexión, se inicia la transaccion y se hace un commit o rollback
try {
const req = () => new sql.Request(tx);
await req()//generamos una peticiones pero se van a encadenar datos a esa peticion
      .input('rolActual', sql.VarChar(15), u.rol)//se le agrega el usario
      .input('alumnoId', sql.Int, u.alumnoId ?? null)
      .input('numeroEmpleadoProf', sql.VarChar(25), u.numEmpProf ?? null)//se evalua y se concatena en el de arriba y abajo
      .input('numeroEmpleadoAdmin', sql.VarChar(25), u.numEmpAdmin ?? null)
      .execute('Seguridad.UspEstablecerContextoRol');
const resultado = await trabajo(req);
await tx.commit();//si la transaccion se realizo bien se realiza el commit 
return resultado;
  } catch (err) {//si se observa el error se hace  el rollback de la transaccion
await tx.rollback().catch(() => {});  // el trigger pudo abortarla
throw err;
  }
}