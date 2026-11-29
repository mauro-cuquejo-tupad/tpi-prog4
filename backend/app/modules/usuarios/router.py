from typing import Annotated, List
from fastapi import APIRouter, Depends
from app.core.deps import require_role, get_usuario_service
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.service import UsuarioService

router = APIRouter(prefix="/admin/usuarios", tags=["Admin Usuarios"])

ServicioUsuario = Annotated[UsuarioService, Depends(get_usuario_service)]
SoloAdmin = Annotated[UserPublic, Depends(require_role(["admin"]))]

@router.get("/", response_model=List[UserPublic])
def list_usuarios_admin(_admin: SoloAdmin, service: ServicioUsuario):
    return service.list_all()

@router.post("/{id}/activar", response_model=UserPublic)
def activar_usuario(id: int, _admin: SoloAdmin, service: ServicioUsuario):
    return service.activar(id)

@router.post("/{id}/desactivar", response_model=UserPublic)
def desactivar_usuario(id: int, admin: SoloAdmin, service: ServicioUsuario):
    return service.desactivar(id, admin.id)
