import pytest
from datetime import datetime, timezone
from fastapi.testclient import TestClient
from sqlmodel import SQLModel, create_engine, Session
from sqlmodel.pool import StaticPool

from app.main import app as fastapi_app
from app.modules.usuarios.models import Usuario, RolUsuario
from app.modules.categorias.models import Categoria
from app.modules.productos.models import Producto
from app.core.security import hash_password
import app.core.database
import app.core.unit_of_work

@pytest.fixture(name="client")
def client_fixture(monkeypatch):
    engine_test = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool
    )

    def session_test_factory():
        return Session(engine_test, expire_on_commit=False)

    monkeypatch.setattr(app.core.database, "engine", engine_test)
    monkeypatch.setattr(app.core.database, "session_factory", session_test_factory)
    
    # Deshabilitar seed de startup durante tests
    monkeypatch.setattr("app.core.config.settings.SEED_ON_STARTUP", False)

    SQLModel.metadata.create_all(engine_test)

    with session_test_factory() as session:
        # Admin inicial
        u_admin = Usuario(
            username="admin",
            full_name="Administrador Root",
            email="admin@test.com",
            hashed_password=hash_password("Admin1234!"),
            role=RolUsuario.ADMIN,
            disabled=False,
            created_at=datetime.now(timezone.utc),
        )
        # Cliente inicial
        u_user = Usuario(
            username="juanperez",
            full_name="Juan Perez",
            email="juan@test.com",
            hashed_password=hash_password("Juan1234!"),
            role=RolUsuario.USER,
            disabled=False,
            created_at=datetime.now(timezone.utc),
        )
        session.add_all([u_admin, u_user])
        session.commit()

        # Categoría y Producto de prueba
        cat = Categoria(nombre="Hamburguesas", descripcion="Artesanales", activo=True)
        session.add(cat)
        session.commit()
        session.refresh(cat)

        prod = Producto(
            nombre="Burger Clásica",
            descripcion="Con queso y lechuga",
            precio_base=5000.0,
            stock=20,
            disponible=True,
            activo=True,
            categoria_id=cat.id,
        )
        session.add(prod)
        session.commit()

    with TestClient(fastapi_app) as test_client:
        yield test_client

    fastapi_app.dependency_overrides.clear()
    SQLModel.metadata.drop_all(engine_test)
