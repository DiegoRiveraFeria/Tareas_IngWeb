import { pool } from '../config/mysql-cfg.js';

const consultasPorRol = new Map([
    [
        'alumno',
        'SELECT alumnoId FROM Alumnos WHERE boleta = ? AND activo = 1 LIMIT 1',
    ],
    [
        'profesor',
        'SELECT 1 AS ok FROM MateriasLab WHERE numeroEmpleadoProf = ? LIMIT 1',
    ],
    [
        'admin',
        'SELECT 1 AS ok FROM Admins WHERE numeroEmpleadoAdmin = ? AND activo = 1 LIMIT 1',
    ],
]);

export async function identificar(req, res, next) {
    try {
        if (process.env.NODE_ENV === 'production') {
            return res.status(503).json({
                error: 'Autenticación por cabeceras deshabilitada en producción',
            });
        }

        if (process.env.ALLOW_HEADER_AUTH !== 'true') {
            return res.status(401).json({
                error: 'Autenticación por cabeceras no habilitada',
            });
        }

        const rol = req.get('x-rol')?.trim();
        const id = req.get('x-id')?.trim();

        if (!rol || !id || !consultasPorRol.has(rol) || id.length > 25) {
            return res.status(401).json({ error: 'Faltan x-rol o x-id válidos' });
        }

        const [filas] = await pool.execute(consultasPorRol.get(rol), [id]);

        if (!filas.length) {
            return res.status(401).json({ error: 'Usuario no válido' });
        }

        req.usuario = {
            rol,
            alumnoId: rol === 'alumno' ? filas[0].alumnoId : null,
            numEmpProf: rol === 'profesor' ? id : null,
            numEmpAdmin: rol === 'admin' ? id : null,
        };

        next();
    } catch (err) {
        next(err);
    }
}

export const permitir = (...roles) => (req, res, next) => {
    const rolActual = req.usuario?.rol;
    if (!rolActual || !roles.includes(rolActual)) {
        return res.status(403).json({
            error: `El rol ${rolActual ?? 'desconocido'} no tiene permiso`,
        });
    }
    next();
};