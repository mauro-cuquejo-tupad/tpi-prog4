from app.modules.pedidos.schemas import PedidoRead, PedidoCreate, PedidosPaginados, ResumenPedidos, CambioEstado
from app.modules.usuarios.schemas import UserPublic
from app.modules.pedidos.unit_of_work import PedidoUnitOfWork, get_pedido_uow
from app.modules.pedidos.models import Estado
from typing import Annotated, Optional
from fastapi import APIRouter, Depends, status, Query
from app.core.deps import get_current_active_user, require_role
from app.modules.pedidos.service import PedidoService

router = APIRouter(prefix="/pedidos", tags=["pedidos"])

def get_pedido_service(uow: Annotated[PedidoUnitOfWork, Depends(get_pedido_uow)]) -> PedidoService:
    return PedidoService(uow)

ServicioPedido = Annotated[PedidoService, Depends(get_pedido_service)]
UsuarioActivo = Annotated[UserPublic, Depends(get_current_active_user)]
SoloAdmin = Annotated[UserPublic, Depends(require_role(["admin"]))]

@router.post("", response_model=PedidoRead, status_code=status.HTTP_201_CREATED)
def crear_pedido(service: ServicioPedido, data: PedidoCreate, current_user: UsuarioActivo):
    return service.crear_pedido(data, current_user)

@router.get("", response_model=PedidosPaginados)
def listar_pedidos(
    service: ServicioPedido,
    current_user: UsuarioActivo,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    estado: Optional[Estado] = Query(None),
    solo_propios: bool = Query(False, description="Si es True, devuelve solo los pedidos propios del usuario incluso si es admin")
):
    return service.listar_pedidos(current_user, skip, limit, estado, solo_propios)

@router.get("/resumen", response_model=ResumenPedidos)
def obtener_resumen(service: ServicioPedido, _admin: SoloAdmin):
    return service.obtener_resumen()

@router.get("/{id}", response_model=PedidoRead)
def detalle_pedido(service: ServicioPedido, id: int, current_user: UsuarioActivo):
    return service.obtener_por_id(id, current_user)

@router.patch("/{id}/estado", response_model=PedidoRead)
def cambiar_estado(service: ServicioPedido, id: int, data: CambioEstado, _admin: SoloAdmin):
    return service.cambiar_estado(id, data)

@router.patch("/{id}/cancelar", response_model=PedidoRead)
def cancelar_pedido_propio(service: ServicioPedido, id: int, current_user: UsuarioActivo):
    return service.cancelar_propio(id, current_user)
