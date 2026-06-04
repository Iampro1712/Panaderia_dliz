import { Request, Response } from 'express';
import { pool } from '../db';

export const getProducts = async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        id_producto,
        nombre,
        precio_unit AS precio,
        stock
      FROM Producto
      ORDER BY nombre ASC
    `);
    res.json(rows);
  } catch (error: any) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({ message: 'Error interno al obtener productos', detail: error.message });
  }
};
