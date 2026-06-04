import { Request, Response } from 'express';
import { pool } from '../db';

export const getClientes = async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query(`
      SELECT id_cliente, nombre
      FROM Cliente
      ORDER BY nombre ASC
    `);
    res.json(rows);
  } catch (error: any) {
    console.error('Error al obtener clientes:', error);
    res.status(500).json({ message: 'Error interno al obtener clientes', detail: error.message });
  }
};
