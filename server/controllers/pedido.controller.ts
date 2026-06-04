import { Request, Response } from 'express';
import { pool } from '../db';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

export const getPedidos = async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        id_pedido,
        fecha_pedido,
        id_cliente,
        total
      FROM Pedido
      ORDER BY fecha_pedido DESC
    `);
    res.json(rows);
  } catch (error: any) {
    console.error('Error al obtener pedidos:', error);
    res.status(500).json({ message: 'Error interno del servidor', detail: error.message });
  }
};

export const createPedido = async (req: Request, res: Response) => {
  const id_cliente  = req.body.id_cliente  ?? req.body.IdCliente;
  const id_producto = req.body.id_producto ?? req.body.IdProducto;
  const cantidad    = req.body.cantidad    ?? req.body.Cantidad;

  if (!id_cliente || !id_producto || !cantidad || Number(cantidad) <= 0) {
    return res.status(422).json({
      message: 'Datos inválidos',
      detail: 'Faltan campos obligatorios o la cantidad es menor o igual a cero.',
    });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [productRows] = await conn.query<RowDataPacket[]>(
      'SELECT precio_unit, stock, nombre FROM Producto WHERE id_producto = ?',
      [id_producto],
    );

    if (productRows.length === 0) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    const { precio_unit, stock, nombre } = productRows[0];

    if (stock < Number(cantidad)) {
      await conn.rollback();
      conn.release();
      return res.status(400).json({
        message: 'Stock insuficiente',
        detail: `Disponible: ${stock}, solicitado: ${cantidad} (${nombre})`,
      });
    }

    const total_pedido = precio_unit * Number(cantidad);

    const [pedidoResult] = await conn.query<ResultSetHeader>(
      'INSERT INTO Pedido (id_cliente, total) VALUES (?, ?)',
      [id_cliente, total_pedido],
    );
    const id_pedido = pedidoResult.insertId;

    await conn.query(
      'INSERT INTO Detalle_Pedido (id_pedido, id_producto, cantidad, precio_unit) VALUES (?, ?, ?, ?)',
      [id_pedido, id_producto, cantidad, precio_unit],
    );

    await conn.query(
      'UPDATE Producto SET stock = stock - ? WHERE id_producto = ?',
      [cantidad, id_producto],
    );

    await conn.commit();
    conn.release();

    res.status(201).json({ message: 'Pedido creado exitosamente', id_pedido });
  } catch (error: any) {
    await conn.rollback();
    conn.release();
    console.error('Error al crear pedido:', error.message);
    res.status(500).json({ message: 'Error interno del servidor', detail: error.message });
  }
};
