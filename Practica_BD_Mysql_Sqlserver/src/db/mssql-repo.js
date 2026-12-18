import { sql } from '../config/db.js';
import { conRol } from './conRol.js';

export async function listarAccesos(usuario) {
    const { recordset } = await conRol(usuario, (consulta) =>
        consulta().query(`
            SELECT
                accesoId,
                alumnoId,
                nombreLaboratorio,
                tipoAcceso,
                fechaAcceso,
                horaEntrada,
                horaSalida
            FROM dbo.AccesosLab
            ORDER BY fechaAcceso DESC, horaEntrada DESC
        `)
    );

    return recordset;
}

export async function crearAcceso(usuario, datos) {
    const { recordset } = await conRol(usuario, (consulta) =>
        consulta()
            .input('alumnoId', sql.Int, usuario.alumnoId ?? datos.alumnoId)
            .input('lab', sql.NVarChar(100), datos.nombreLaboratorio)
            .input('tipo', sql.VarChar(10), datos.tipoAcceso)
            .input('inscripcionId', sql.Int, datos.inscripcionId ?? null)
            .input('motivo', sql.NVarChar(250), datos.motivoAccesoLibre ?? null)
            .query(`
                INSERT INTO dbo.AccesosLab (
                    alumnoId,
                    nombreLaboratorio,
                    tipoAcceso,
                    inscripcionId,
                    motivoAccesoLibre,
                    fechaAcceso,
                    horaEntrada
                )
                VALUES (
                    @alumnoId,
                    @lab,
                    @tipo,
                    @inscripcionId,
                    @motivo,
                    CAST(GETDATE() AS DATE),
                    CAST(GETDATE() AS TIME(0))
                );
                SELECT CAST(SCOPE_IDENTITY() AS BIGINT) AS accesoId;
            `)
    );

    return recordset[0];
}