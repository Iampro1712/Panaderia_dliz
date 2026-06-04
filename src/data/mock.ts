import { Tamano, Proveedor, Insumos, Producto, Cliente, Pedido } from '../types';

export const MOCK_TAMANOS: Tamano[] = [
  { id_tamano: 1, nombre: 'Pequeño' },
  { id_tamano: 2, nombre: 'Mediano' },
  { id_tamano: 3, nombre: 'Grande' },
  { id_tamano: 4, nombre: 'Familiar' },
];

export const MOCK_PROVEEDORES: Proveedor[] = [
  { id_proveedor: 1, nombre: 'Harinas del Sol', telefono: '555-0101', direccion: 'Calle Central 123' },
  { id_proveedor: 2, nombre: 'Lácteos Pura Vida', telefono: '555-0102', direccion: 'Av. Industrial 45' },
  { id_proveedor: 3, nombre: 'Azúcares Finos', telefono: '555-0103', direccion: 'Pasaje Dulce 789' },
];

export const MOCK_INSUMOS: Insumos[] = [
  { id_insumos: 1, nombre: 'Harina de Trigo', cantidad: 100.5, id_proveedor: 1 },
  { id_insumos: 2, nombre: 'Leche Enterprise', cantidad: 50, id_proveedor: 2 },
  { id_insumos: 3, nombre: 'Mantequilla Sin Sal', cantidad: 25.2, id_proveedor: 2 },
  { id_insumos: 4, nombre: 'Azúcar Refinada', cantidad: 80, id_proveedor: 3 },
  { id_insumos: 5, nombre: 'Levadura Fresca', cantidad: 10, id_proveedor: 1 },
];

export const MOCK_PRODUCTOS: Producto[] = [
  { id_producto: 1, nombre: 'Pan de Masa Madre', precio_unit: 4.5, stock: 24, id_tamano: 2, image: 'https://images.unsplash.com/photo-1585478259715-876a6a81fc08?w=800&auto=format&fit=crop&q=60' },
  { id_producto: 2, nombre: 'Croissant de Mantequilla', precio_unit: 2.50, stock: 40, id_tamano: 1, image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800&auto=format&fit=crop&q=60' },
  { id_producto: 3, nombre: 'Baguette Tradicional', precio_unit: 1.80, stock: 35, id_tamano: 3, image: 'https://images.unsplash.com/photo-1597615795415-8a628a8a4730?w=800&auto=format&fit=crop&q=60' },
  { id_producto: 4, nombre: 'Muffin de Arándanos', precio_unit: 3.20, stock: 15, id_tamano: 1, image: 'https://images.unsplash.com/photo-1558401391-7899b4bd5bbf?w=800&auto=format&fit=crop&q=60' },
  { id_producto: 5, nombre: 'Tarta de Frutos Rojos', precio_unit: 22.00, stock: 5, id_tamano: 4, image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&auto=format&fit=crop&q=60' },
];

export const MOCK_CLIENTES: Cliente[] = [
  { id_cliente: 1, nombre: 'María García', direccion: 'Av. Las Palmas 56', telefono: '555-2020' },
  { id_cliente: 2, nombre: 'Juan Pérez', direccion: 'Calle Falsa 123', telefono: '555-3030' },
  { id_cliente: 3, nombre: 'Sofía Martínez', direccion: 'Res. El Bosque B-12', telefono: '555-4040' },
];

export const MOCK_PEDIDOS: Pedido[] = [
  { id_pedido: 101, id_cliente: 1, total: 15.50, fecha_pedido: '2024-03-20 10:30' },
  { id_pedido: 102, id_cliente: 2, total: 42.00, fecha_pedido: '2024-03-21 09:15' },
  { id_pedido: 103, id_cliente: 3, total: 12.80, fecha_pedido: '2024-03-22 14:45' },
];
