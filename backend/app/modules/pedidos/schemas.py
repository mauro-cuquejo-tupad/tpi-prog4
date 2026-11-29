from app.modules.pedidos.models import FormaPago, Estado
from pydantic import BaseModel, ConfigDict, Field
from typing import List, Optional
from datetime import datetime

class ItemPedidoCreate(BaseModel):
    producto_id: int = Field(..., gt=0)
    cantidad: int = Field(..., ge=1)

class PedidoCreate(BaseModel):
    items: List[ItemPedidoCreate] = Field(..., min_length=1)
    forma_pago: FormaPago
    direccion_entrega: str = Field(..., min_length=5, max_length=200)
    notas: Optional[str] = None

class DetallePedidoRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    producto_id: int
    cantidad: int
    nombre_producto: str
    precio_unitario: float
    subtotal: float

class PedidoRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    usuario_id: int
    usuario_nombre: Optional[str] = None
    usuario_username: Optional[str] = None
    estado: Estado
    forma_pago: FormaPago
    direccion_entrega: str
    notas: Optional[str] = None
    total: float
    created_at: datetime
    updated_at: datetime
    items: List[DetallePedidoRead] = []

class PedidosPaginados(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    total: int
    items: List[PedidoRead]
    

class CambioEstado(BaseModel):
    estado: Estado

class ResumenPedidos(BaseModel):
    pendientes: int
    en_preparacion: int
    entregados: int
    cancelados: int
    pedidos_hoy: int
    ingresos_entregados: float