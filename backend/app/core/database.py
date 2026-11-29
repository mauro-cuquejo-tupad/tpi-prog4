from sqlmodel import create_engine, SQLModel, Session
from app.core.config import settings

# Importar todos los modelos para que SQLAlchemy resuelva mappers de relationships
import app.modules.categorias.models
import app.modules.productos.models
import app.modules.pedidos.models
import app.modules.usuarios.models

# Normalizar url de postgresql: por defecto y según consigna se utiliza psycopg2 (psycopg2-binary)
db_url = settings.DATABASE_URL
if db_url.startswith("postgresql://") or db_url.startswith("postgresql+psycopg://") or db_url.startswith("postgresql+psycopg2://"):
    try:
        import psycopg2  # driver estándar psycopg2-binary
        db_url = db_url.replace("postgresql+psycopg://", "postgresql+psycopg2://")
        if db_url.startswith("postgresql://"):
            db_url = db_url.replace("postgresql://", "postgresql+psycopg2://", 1)
    except ImportError:
        try:
            import psycopg  # fallback si solo existiera psycopg3 en el entorno
            db_url = db_url.replace("postgresql+psycopg2://", "postgresql+psycopg://")
            if db_url.startswith("postgresql://"):
                db_url = db_url.replace("postgresql://", "postgresql+psycopg://", 1)
        except ImportError:
            pass

connect_args = {"check_same_thread": False} if db_url.startswith("sqlite") else {}

engine = create_engine(
    db_url,
    echo=False,  # SQL visible en consola
    connect_args=connect_args
)

def create_db_and_tables():
    if settings.RESET_DB_ON_STARTUP:        
        SQLModel.metadata.drop_all(engine)
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session

def session_factory() -> Session:
    return Session(engine, expire_on_commit=False)
