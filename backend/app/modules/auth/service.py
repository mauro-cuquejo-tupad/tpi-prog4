from fastapi import HTTPException, status
from app.core.security import hash_password, verify_password, create_access_token
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork
from app.modules.auth.schemas import UserRegister

class AuthService:
    def __init__(self, uow: UsuarioUnitOfWork):
        self.uow = uow

    def register(self, data: UserRegister) -> Usuario:
        with self.uow as uow:
            if uow.usuarios.get_by_username(data.username):
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="El nombre de usuario ya está registrado",
                )
            if uow.usuarios.get_by_email(data.email):
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="El email ya está registrado",
                )
            user = Usuario(
                username=data.username,
                full_name=data.full_name,
                email=data.email,
                hashed_password=hash_password(data.password),
                role="user",
                disabled=False,
            )
            uow.usuarios.add(user)
            uow.commit()
            return user

    def authenticate(self, username_or_email: str, password: str) -> str:
        with self.uow as uow:
            user = uow.usuarios.get_by_username(username_or_email)
            if not user:
                user = uow.usuarios.get_by_email(username_or_email)
            
            if not user or not verify_password(password, user.hashed_password):
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Credenciales incorrectas",
                    headers={"WWW-Authenticate": "Bearer"},
                )
            if user.disabled:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Cuenta de usuario desactivada",
                )
            
            return create_access_token(data={"sub": user.username, "role": user.role})
