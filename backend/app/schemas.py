from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, date
from decimal import Decimal

# --- CLIENTES ---
class ClienteBase(BaseModel):
    nombre: str
    direccion: Optional[str] = None
    telefono: Optional[str] = None

class ClienteCreate(ClienteBase):
    pass

class ClienteUpdate(BaseModel):
    nombre: Optional[str]= None
    direccion: Optional[str]= None
    telefono: Optional[str]= None
   
class Cliente(ClienteBase):
    id_cliente: int
    class Config:
        from_attributes = True

# --- PROVEEDORES ---
class ProveedorBase(BaseModel):
    nombre: str
    telefono: Optional[str] = None
    direccion: Optional[str] = None

class ProveedorCreate(ProveedorBase):
    pass

class Proveedor(ProveedorBase):
    id_proveedor: int
    class Config:
        from_attributes = True

# --- PRODUCTOS ---
class ProductoBase(BaseModel):
    nombre: str
    precio_unit: Decimal
    stock: int
    id_tamano: Optional[int] = None
    imagen_url: Optional[str] = None
    fecha_vencimiento: Optional[date] = None

class ProductoCreate(ProductoBase):
    pass

class Producto(ProductoBase):
    id_producto: int
    class Config:
        from_attributes = True

# --- INSUMOS ---
class InsumoBase(BaseModel):
    nombre: str
    cantidad: Decimal
    id_proveedor: Optional[int] = None

class InsumoCreate(InsumoBase):
    pass

class Insumo(InsumoBase):
    id_insumos: int
    class Config:
        from_attributes = True

class ProductoUpdate(BaseModel):
    nombre:Optional[str] = None
    precio_unit: Optional[Decimal] = None
    stock: Optional[int] = None
    idCategoria: Optional[int] = None
    idproveedor: Optional[int] = None

# --- VENTAS / PEDIDOS ---
class DetallePedidoBase(BaseModel):
    id_producto: int
    cantidad: int
    precio_unit: Decimal

class DetallePedidoCreate(DetallePedidoBase):
    pass

class DetallePedidoUpdate(DetallePedidoBase):
    pass

# ---> AGREGAR ESTA CLASE QUE FALTABA <---
class DetallePedido(DetallePedidoBase):
    id_pedido: int
    nombre_producto: Optional[str] = None
    subtotal: Optional[Decimal] = None
    class Config:
        from_attributes = True

class PedidoCreate(BaseModel):
    id_cliente: Optional[int] = None
    total: Decimal
    detalles: List[DetallePedidoCreate]

class Pedido(BaseModel):
    id_pedido: int
    id_cliente: Optional[int] = None
    total: Decimal
    fecha_pedido: datetime
    class Config:
        from_attributes = True

class PedidoUpdate(BaseModel):
    total: Decimal
    estado: Optional[str] = "Pendiente"
    detalles: List[DetallePedidoUpdate]

# Ahora sí, Pydantic encontrará DetallePedido sin problemas
class PedidoConDetalles(Pedido):
    detalles: List[DetallePedido] = []