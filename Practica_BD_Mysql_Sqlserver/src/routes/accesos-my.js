import { Router } from 'express';
import { permitir } from '../middleware/auth-my.js';
import { listarAccesos, crearAcceso } from '../db/mysql-repo.js';

const router = Router();

router.get('/', permitir('admin', 'profesor', 'alumno'), async (req, res, next) => {
    try {
        const accesos = await listarAccesos(req.usuario);
        res.json(accesos);
    } catch (err) {
        next(err);
    }
});

router.post('/', permitir('alumno', 'admin'), async (req, res, next) => {
    try {
        const nuevo = await crearAcceso(req.usuario, req.body);
        res.status(201).json(nuevo);
    } catch (err) {
        next(err);
    }
});

export default router;