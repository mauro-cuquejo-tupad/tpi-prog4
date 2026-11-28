from app.modules.productos.schemas import ProductosPaginados, ProductoRead, ProductoCreate, ProductoUpdate, ProductoStockUpdate
from app.core.deps import require_role
from app.modules.usuarios.schemas import UserPublic
from app.modules.productos.service import ProductoService
from app.modules.productos.unit_of_work import ProductoUnitOfWork, get_producto_uow
from typing import Annotated, Optional
from fastapi import APIRouter, Depends, Query, Path, status, Response


router = APIRouter(prefix="/productos", tags=["Productos"])

def get_producto_service(uow: Annotated[ProductoUnitOfWork, Depends(get_producto_uow)]) -> ProductoService:
    return ProductoService(uow)

ServicioProducto = Annotated[ProductoService, Depends(get_producto_service)]
SoloAdmin = Annotated[UserPublic, Depends(require_role(["admin"]))]


# Lecturas públicas
@router.get("", response_model=ProductosPaginados)
def listar_productos(
    service: ServicioProducto,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None, description="Búsqueda por nombre"),
    categoria_id: Optional[int] = Query(None),
    disponible: Optional[bool] = Query(None)
):
    return service.listar_paginado(
        skip=skip,
        limit=limit,
        search=search,
        categoria_id=categoria_id,
        disponible=disponible
    )

@router.get("/{id}", response_model=ProductoRead)
def detalle_producto(service: ServicioProducto, id: int = Path(..., gt=0)):
    return service.obtener_por_id(id)


# Escrituras sólo admin
@router.post("", response_model=ProductoRead, status_code=status.HTTP_201_CREATED)
def crear_producto(serivce: ServicioProducto, data: ProductoCreate, _admin: SoloAdmin):    
    return serivce.crear(data)

@router.put("/{id}", response_model=ProductoRead)    
def actualizar_producto(service: ServicioProducto, id: int, data: ProductoUpdate, _admin: SoloAdmin):
    return service.actualizar(id, data)

@router.patch("/{id}/stock", response_model=ProductoRead)
def actualizar_stock_producto(service: ServicioProducto, id: int, data: ProductoStockUpdate, _admin: SoloAdmin):
    return service.actualizar_stock(id, data)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_producto(service: ServicioProducto, id: int, _admin: SoloAdmin):
    service.eliminar_logico(id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)