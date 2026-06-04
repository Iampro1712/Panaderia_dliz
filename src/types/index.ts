export interface Tamano {
  id_tamano: number;
  nombre: string;
}

export interface Proveedor {
  id_proveedor: number;
  nombre: string;
  telefono: string;
  direccion: string;
}

export interface Insumos {
  id_insumos: number;
  nombre: string;
  cantidad: number;
  id_proveedor: number;
}

export interface Producto {
  id_producto: number;
  nombre: string;
  precio_unit: number;
  stock: number;
  id_tamano: number;
  image?: string;
}

export interface Receta {
  id_receta: number;
  id_producto: number;
  descripcion: string;
}

export interface Cliente {
  id_cliente: number;
  nombre: string;
  direccion: string;
  telefono: string;
}

export interface Pedido {
  id_pedido: number;
  id_cliente: number;
  total: number;
  fecha_pedido: string;
}

export interface DetallePedido {
  id_pedido: number;
  id_producto: number;
  precio_unit: number;
  cantidad: number;
}
