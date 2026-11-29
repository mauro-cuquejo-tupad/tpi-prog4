from app.modules.productos.models import Producto
from app.modules.categorias.models import Categoria
from datetime import datetime, timezone
from app.core.security import hash_password
from app.modules.usuarios.models import Usuario, RolUsuario
from sqlmodel import Session, select
from app.core.database import create_db_and_tables, engine

def seed_data():
    create_db_and_tables()

    with Session(engine) as session:
        # 1. usuario administrador (admin / Admin1234!)
        admin = session.exec(select(Usuario).where(Usuario.username == "admin")).first()
        if not admin:
            admin = Usuario(
                username="admin",
                full_name="Administrador del Sistema",
                email="admin@foodstore.com",
                hashed_password=hash_password("Admin1234!"),
                role=RolUsuario.ADMIN,
                disabled=False,
                created_at=datetime.now(timezone.utc)
            )
            session.add(admin)
            print("[SEED] Usuario 'admin' creado exitosamente.")
        else:
            admin.hashed_password = hash_password("Admin1234!")
            session.add(admin)

        # Usuario cliente de prueba (cliente / Cliente1234!)
        cliente = session.exec(select(Usuario).where(Usuario.username == "cliente")).first()
        if not cliente:
            cliente = Usuario(
                username="cliente",
                full_name="Cliente de Prueba",
                email="cliente@foodstore.com",
                hashed_password=hash_password("Cliente1234!"),
                role=RolUsuario.USER,
                disabled=False,
                created_at=datetime.now(timezone.utc)
            )
            session.add(cliente)
            print("[SEED] Usuario 'cliente' creado exitosamente.")
        
        session.commit()


        # 2. Creación de cinco categorías.
        categorias_data = [
            ("Hamburguesas", "Hamburguesas artesanales de carne, pollo y vegetarianas"),
            ("Pizzas", "Pizzas al horno de barro con masa madre"),
            ("Empanadas", "Empanadas caseras fritas y al horno"),
            ("Bebidas", "Gaseosas, cervezas artesanales y aguas"),
            ("Postres", "Postres artesanales y helados"),
        ]

        categorias_map = {}
        for nombre, descripcion in categorias_data:
            cat = session.exec(select(Categoria).where(Categoria.nombre == nombre)).first()
            if not cat:
                cat = Categoria(nombre=nombre, descripcion=descripcion, activo=True)
                session.add(cat)
                session.commit()
                session.refresh(cat)
                print(f"[SEED] Categoría creada: {nombre}")
            categorias_map[nombre] = cat

        # 3. Creación de nueve productos.
        productos_data = [
            # Hamburguesas
            {
                "nombre": "Burger Doble Cheddar",
                "descripcion": "Doble medallón de 120g con cuádruple cheddar y bacon crocante",
                "precio_base": 8500.0,
                "imagen_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600",
                "stock": 25,
                "categoria": "Hamburguesas"
            },
            {
                "nombre": "Burger Clásica Completa",
                "descripcion": "Medallón simple con lechuga, tomate, jamón, queso y huevo",
                "precio_base": 7200.0,
                "imagen_url": "https://images.unsplash.com/photo-1550547660-d9450f859349?w=600",
                "stock": 20,
                "categoria": "Hamburguesas"
            },
            # Pizzas
            {
                "nombre": "Pizza Muzzarella Especial",
                "descripcion": "Salsa de tomate casera, abundante muzzarella, orégano y aceitunas",
                "precio_base": 9500.0,
                "imagen_url": "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600",
                "stock": 15,
                "categoria": "Pizzas"
            },
            {
                "nombre": "Pizza Napolitana",
                "descripcion": "Muzzarella, rodajas de tomate natural, ajo picado y albahaca fresca",
                "precio_base": 10500.0,
                "imagen_url": "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600",
                "stock": 12,
                "categoria": "Pizzas"
            },
            # Empanadas
            {
                "nombre": "Empanada de Carne Cortada a Cuchillo",
                "descripcion": "Carne suave cocida a fuego lento con cebolla, verdeo y huevo",
                "precio_base": 1200.0,
                "imagen_url": "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600",
                "stock": 50,
                "categoria": "Empanadas"
            },
            {
                "nombre": "Empanada de Jamón y Queso",
                "descripcion": "Rellena con muzzarella premium y jamón cocido natural",
                "precio_base": 1100.0,
                "imagen_url": "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600",
                "stock": 40,
                "categoria": "Empanadas"
            },
            # Bebidas
            {
                "nombre": "Cerveza Artesanal IPA 500ml",
                "descripcion": "Cerveza rubia con amargor lupulado y aroma cítrico",
                "precio_base": 3200.0,
                "imagen_url": "https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=600",
                "stock": 30,
                "categoria": "Bebidas"
            },
            {
                "nombre": "Gaseosa Cola 1.5L",
                "descripcion": "Botella de gaseosa línea clásica bien fría",
                "precio_base": 2500.0,
                "imagen_url": "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600",
                "stock": 35,
                "categoria": "Bebidas"
            },
            # Postres
            {
                "nombre": "Volcán de Chocolate",
                "descripcion": "Bizcochuelo tibio con centro líquido de chocolate belga",
                "precio_base": 4200.0,
                "imagen_url": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600",
                "stock": 10,
                "categoria": "Postres"
            }
        ]

        for p_data in productos_data:
            nombre = p_data["nombre"]
            prod = session.exec(select(Producto).where(Producto.nombre == nombre)).first()
            if not prod:
                cat = categorias_map.get(p_data["categoria"])
                prod = Producto(
                    nombre=nombre,
                    descripcion=p_data["descripcion"],
                    precio_base=p_data["precio_base"],
                    imagen_url=p_data["imagen_url"],
                    stock=p_data["stock"],
                    disponible=True,
                    activo=True,
                    categoria_id=cat.id
                )
                session.add(prod)
                print(f"[SEED] Producto creado: {nombre}")

        session.commit()
        print("✅ [SEED] Carga inicial idempotente finalizada con éxito.")

if __name__ == "__main__":
    seed_data()