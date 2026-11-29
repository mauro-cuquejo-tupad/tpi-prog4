from typing import Annotated
from fastapi import APIRouter, Depends, Response, status
from fastapi.security import OAuth2PasswordRequestForm
from app.core.config import settings
from app.core.deps import get_current_active_user, get_usuario_uow
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork
from app.modules.auth.schemas import UserRegister, UserPublic
from app.modules.auth.service import AuthService

router = APIRouter(prefix="/auth", tags=["Autenticación"])

def get_auth_service(uow: Annotated[UsuarioUnitOfWork, Depends(get_usuario_uow)]) -> AuthService:
    return AuthService(uow)

ServicioAuth = Annotated[AuthService, Depends(get_auth_service)]

@router.post("/register", response_model=UserPublic, status_code=status.HTTP_201_CREATED)
def register(data: UserRegister, service: ServicioAuth):
    return service.register(data)

@router.post("/token")
def login(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    service: ServicioAuth,
    response: Response,
):
    token_str = service.authenticate(form_data.username, form_data.password)
    response.set_cookie(
        key="access_token",
        value=token_str,
        httponly=True,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        samesite="lax",
        secure=False,
    )
    return {"message": "Login exitoso"}

@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(key="access_token", httponly=True, samesite="lax")
    return {"message": "Sesión cerrada exitosamente"}

@router.get("/me", response_model=UserPublic)
def get_me(current_user: Annotated[UserPublic, Depends(get_current_active_user)]):
    return current_user
