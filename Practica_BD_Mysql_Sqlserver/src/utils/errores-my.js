const mapaMy = new Map([
    [1062, [409, 'Registro duplicado']],
    [1452, [422, 'Viola una llave foránea']],
    [3819, [422, 'Viola una restricción CHECK']],
]);

const mapaSignal = new Map([
    ['50301', [403, 'El alumno no está activo']],
    ['50302', [422, 'Acceso CLASE inválido']],
    ['50303', [409, 'Laboratorio ocupado por una materia']],
]);

export function aHttpMy(err, req, res, next) {
    if (err.errno === 1644 && typeof err.sqlMessage === 'string') {
        const codigo = err.sqlMessage.split(':')[0].trim();
        const [status, error] = mapaSignal.get(codigo) ?? [422, err.sqlMessage];
        return res.status(status).json({ error });
    }

    const [status, error] = mapaMy.get(err.errno) ?? [500, 'Error interno'];
    if (status === 500) console.error(err);
    res.status(status).json({ error });
}