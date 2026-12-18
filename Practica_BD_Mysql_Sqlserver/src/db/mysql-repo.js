import { mysqlDao } from './conRol_My.js';

export async function listarAccesos(usuario) {
    return mysqlDao(usuario, async (conn) => {
        let sql = `
            SELECT
                a.accesoId,
                a.alumnoId,
                a.nombreLaboratorio,
                a.tipoAcceso,
                a.fechaAcceso,
                a.horaEntrada,
                a.horaSalida
            FROM AccesosLab a
        `;
        const params = [];

        if (usuario.rol === 'alumno') {
            sql += ' WHERE a.alumnoId = ?';
            params.push(usuario.alumnoId);
        } else if (usuario.rol === 'profesor') {
            sql += `
                INNER JOIN Inscripciones i ON i.inscripcionId = a.inscripcionId
                INNER JOIN MateriasLab m ON m.materiaLabId = i.materiaLabId
                WHERE a.tipoAcceso = 'CLASE' AND m.numeroEmpleadoProf = ?
            `;
            params.push(usuario.numEmpProf);
        }

        sql += ' ORDER BY a.fechaAcceso DESC, a.horaEntrada DESC';

        const [rows] = await conn.execute(sql, params);
        return rows;
    });
}

export async function crearAcceso(usuario, datos) {
    return mysqlDao(usuario, async (conn) => {
        const alumnoIdFinal = usuario.alumnoId ?? datos.alumnoId;

        const [result] = await conn.execute(
            `INSERT INTO AccesosLab (
                alumnoId,
                nombreLaboratorio,
                tipoAcceso,
                inscripcionId,
                motivoAccesoLibre,
                fechaAcceso,
                horaEntrada
            ) VALUES (?, ?, ?, ?, ?, CURDATE(), CURTIME())`,
            [
                alumnoIdFinal,
                datos.nombreLaboratorio,
                datos.tipoAcceso,
                datos.inscripcionId ?? null,
                datos.motivoAccesoLibre ?? null,
            ]
        );

        return { accesoId: result.insertId };
    });
}