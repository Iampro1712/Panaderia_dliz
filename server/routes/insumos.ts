import { Router } from 'express';
import { pool } from '../db';
import { ResultSetHeader } from 'mysql2';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        i.id_insumos,
        i.nombre,
        i.cantidad,
        i.id_proveedor,
        p.nombre AS proveedor_nombre
      FROM Insumos i
      LEFT JOIN Proveedor p ON i.id_proveedor = p.id_proveedor
    `);
    res.json(rows);
  } catch (error: any) {
    console.error('Error al obtener insumos:', error.message);
    res.status(500).json({ error: 'Error interno del servidor al obtener los insumos' });
  }
});

router.get('/proveedores', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id_proveedor, nombre FROM Proveedor');
    res.json(rows);
  } catch (error: any) {
    console.error('Error al obtener proveedores:', error.message);
    res.status(500).json({ error: 'Error interno del servidor al obtener los proveedores' });
  }
});

router.post('/solicitar', async (req, res) => {
  const { id_insumo, cantidad } = req.body;

  if (!id_insumo || !cantidad) {
    res.status(400).json({ error: 'Todos los campos son obligatorios' });
    return;
  }

  try {
    await pool.query(
      'UPDATE Insumos SET cantidad = cantidad + ? WHERE id_insumos = ?',
      [cantidad, id_insumo],
    );
    res.json({ success: true, message: '¡Materia prima reabastecida con éxito!' });
  } catch (error: any) {
    console.error('Error al actualizar cantidad de insumo:', error.message);
    res.status(500).json({ error: 'Error interno al procesar la solicitud' });
  }
});

export default router;
