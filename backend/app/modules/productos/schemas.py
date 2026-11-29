from app.modules.categorias.schemas import CategoriaRead
from pydantic.types import StringConstraints
from pydantic import BaseModel, ConfigDict, Field
from typing import List, Optional, Annotated

NonEmptyStr = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)]

class ProductoBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    nombre: NonEmptyStr = Field(..., examples=["Burger Doble Cheddar"])
    descripcion: Optional[str] = None
    precio_base: float = Field(..., ge=0.0, examples=[8500.0])
    imagen_url: Optional[str] = None
    stock: int = Field(default=0, ge=0)
    disponible: bool = True
    categoria_id: int

class ProductoCreate(ProductoBase):
    pass

class ProductoUpdate(BaseModel):
    nombre: Optional[NonEmptyStr] = None
    descripcion: Optional[str] = None
    precio_base: Optional[float] = Field(default=None, ge=0.0)
    imagen_url: Optional[str] = None
    stock: Optional[int] = Field(default=None, ge=0)
    disponible: Optional[bool] = None
    categoria_id: Optional[int] = None

class ProductoStockUpdate(BaseModel):
    stock: int = Field(..., ge=0)    
    disponible: bool

class ProductoRead(ProductoBase):
    id: int    
    activo: bool
    categoria: Optional[CategoriaRead] = None
    
class ProductosPaginados(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    total: int
    items: List[ProductoRead]