import { pool } from '../config/mysql-cfg.js';

export async function mysqlDao(u, trabajo) {
    const conn = await pool.getConnection();
    await conn.beginTransaction();

    try {
        const resultado = await trabajo(conn);
        await conn.commit();
        return resultado;
    } catch (err) {
        await conn.rollback().catch(() => {});
        throw err;
    } finally {
        conn.release();
    }
}