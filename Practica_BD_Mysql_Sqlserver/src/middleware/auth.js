import { poolPromise, sql } from '../config/db.js';
const buscar = new Map([//se generan arreglos apartir de un map que es un objeto que tiene una llave y un valor
  ['alumno',   'SELECT alumnoId FROM dbo.Alumnos WHERE boleta = @id AND activo = 1'],
  ['profesor', 'SELECT TOP 1 1 AS ok FROM dbo.MateriasLab WHERE numeroEmpleadoProf = @id'],//genera llave profesro y asi pa los 3 
  ['admin',    'SELECT 1 AS ok FROM dbo.Admins WHERE numeroEmpleadoAdmin = @id AND activo = 1'],
]);//esto se almacena en buscar y esto reduce el codigo y se hace mas facil de leer y mantener
export async function identificar(req, res, next) {//se codifica esta funcion y es el controlador para la peticion
const rol = req.get('x-rol'), id = req.get('x-id');//valida que se tenga el rol y el id del usuario que se esta logeando
if (!buscar.has(rol) || !id) return res.status(401).json({ error: 'Faltan x-rol o x-id' });//validacion de que se tenga el rol y el id del usuario que se esta logeando y si no esta se genera el erro 401
const pool = await poolPromise;//en case de si se recupera la conexion ,el conjunto de resultados, atraves del pool
const { recordset } = await pool.request().input('id', sql.VarChar(25), id).query(buscar.get(rol));//que va atener la peticion  el id y el rol del usuario que se esta logeando y se hace la consulta a la base de datos
if (!recordset.length) return res.status(401).json({ error: 'Usuario no válido' });//si el resultado es vacio  es un usario no valido 
  req.usuario = {//definiendo en un varible usuario 
    rol,
    alumnoId: recordset[0].alumnoId ?? null,
    numEmpProf: rol === 'profesor' ? id : null,//si el rol es profesro el id se pone null y  por que el id solo se pone si es alumno y si es profesor o admin se pone el numero de empleado
    numEmpAdmin: rol === 'admin' ? id : null,
  };//se definen las propiedades del usuario que se esta logeando y se hace la validacion de que si es alumno se guarda el id del alumno y si es profesor o admin se guarda el numero de empleado
  next();//aqui se le da el sig paso a la peticion y se continua con el flujo de la aplicacion
}
//como funciona los sig?
export const permitir = (...roles) => (req, res, next) =>//funcion flecha se le manda el arreglo de los errores y lo ... generan una cipia de el arrglo 
  roles.includes(req.usuario.rol)//si roles incluye el obj usuario el atributo rol dale paso 
    ? next()
    : res.status(403).json({ error: `El rol ${req.usuario.rol} no tiene permiso` });//si no gnera el erro r403 y no se le autoriza 