const mapa = new Map([//se define un mapeo de errores que se vana presentar de este lado como de la base de datos 
  [50301, [403, 'El alumno no está activo']],//traduccionde el error de sql al error de http 50301 es el de sql
  [50302, [422, 'Acceso CLASE inválido']],
  [50303, [409, 'Laboratorio ocupado por una materia']],
  [33504, [403, 'RLS bloqueó la escritura']],
  [2627,  [409, 'Registro duplicado']],
  [547,   [422, 'Viola un CHECK o una llave foránea']],
]);//mapeo indispensable para no informaqr en que gestor y q error le esta pasando al usuario y que no lo sepa 
export function aHttp(err, req, res, next) {//gestor global o handler de errores preguntaa deexamen cual es el gestor que requiere 4 parametros
const [status, error] = mapa.get(err.number) ?? [500, 'Error interno'];
if (status === 500) console.error(err);
  res.status(status).json({ error });
}