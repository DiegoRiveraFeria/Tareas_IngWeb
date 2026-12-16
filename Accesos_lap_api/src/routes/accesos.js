import { Router } from 'express';
import { sql } from '../config/db.js';
import { conRol } from '../db/conRol.js';
import { permitir } from '../middleware/auth.js';
const router = Router();
// Sin WHERE por rol: el predicado de RLS filtra en SQL Server
router.get('/', permitir('admin', 'profesor', 'alumno'), async (req, res) => {//verificamos que se uno de stos roles 
//especificcamos el corol
    const { recordset } = await conRol(req.usuario, (consulta) => consulta().query(`
    SELECT accesoId, alumnoId, nombreLaboratorio, tipoAcceso,
    fechaAcceso, horaEntrada, horaSalida
    FROM dbo.AccesosLab
    ORDER BY fechaAcceso DESC, horaEntrada DESC`));//ejecuta esta consulta
  res.json(recordset);//retorna filas de acuerdo al rol y la respuesta la da en formato json
});
router.post('/', permitir('alumno', 'admin'), async (req, res) => {
const { alumnoId, nombreLaboratorio, tipoAcceso, inscripcionId, motivoAccesoLibre } = req.body;
const { recordset } = await conRol(req.usuario, (consulta) => consulta()
    .input('alumnoId', sql.Int, req.usuario.alumnoId ?? alumnoId)  // el alumno no elige su id
    .input('lab', sql.NVarChar(100), nombreLaboratorio)
    .input('tipo', sql.VarChar(10), tipoAcceso)
    .input('inscripcionId', sql.Int, inscripcionId ?? null)
    .input('motivo', sql.NVarChar(250), motivoAccesoLibre ?? null)
    .query(`
      INSERT INTO dbo.AccesosLab (alumnoId, nombreLaboratorio, tipoAcceso,
        inscripcionId, motivoAccesoLibre, fechaAcceso, horaEntrada)
      VALUES (@alumnoId, @lab, @tipo, @inscripcionId, @motivo,
        CAST(GETDATE() AS DATE), CAST(GETDATE() AS TIME(0)));
      SELECT CAST(SCOPE_IDENTITY() AS BIGINT) AS accesoId;`));
  res.status(201).json(recordset[0]);
});
export default router;//retornamos 