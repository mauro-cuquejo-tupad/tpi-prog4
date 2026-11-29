import sys
from fastapi.testclient import TestClient
from app.main import app

def run_integration_tests():
    client = TestClient(app)

    print("--- 1. Login Admin ---")
    res = client.post("/api/v1/auth/token", data={"username": "admin", "password": "Admin1234!"})
    assert res.status_code == 200, f"Admin login falló: {res.text}"
    assert "access_token" in client.cookies
    print("Admin login exitoso (Cookie HttpOnly recibida).")

    print("\n--- 2. Verificación de Catálogo ---")
    res = client.get("/api/v1/productos")
    assert res.status_code == 200
    data = res.json()
    items = data.get("items", [])
    assert len(items) > 0, "No se encontraron productos en el catálogo"
    p1 = items[0]
    stock_inicial = p1["stock"]
    print(f"Producto ID {p1['id']} ('{p1['nombre']}') - Stock inicial: {stock_inicial}")

    print("\n--- 3. Crear Pedido (RN-01: Descuento atómico de stock) ---")
    pedido_data = {
        "direccion_entrega": "Av. Corrientes 1234, CABA",
        "forma_pago": "EFECTIVO",
        "items": [{"producto_id": p1["id"], "cantidad": 2}]
    }
    res = client.post("/api/v1/pedidos", json=pedido_data)
    assert res.status_code == 201, f"Creación de pedido falló: {res.text}"
    pedido = res.json()
    pedido_id = pedido["id"]
    print(f"Pedido #{pedido_id} creado en estado '{pedido['estado']}' con total ${pedido['total']}")

    print("\n--- 4. Verificar Descuento de Stock ---")
    res = client.get(f"/api/v1/productos/{p1['id']}")
    assert res.json()["stock"] == stock_inicial - 2
    print(f"Stock descontado correctamente: {res.json()['stock']} (esperado: {stock_inicial - 2})")

    print("\n--- 5. Cancelar Pedido (RN-02 y RN-03: Restitución de Stock) ---")
    res = client.patch(f"/api/v1/pedidos/{pedido_id}/cancelar")
    assert res.status_code == 200, f"Cancelación falló: {res.text}"
    assert res.json()["estado"] == "CANCELADO"
    print("Pedido cancelado exitosamente.")

    print("\n--- 6. Verificar Restitución de Stock ---")
    res = client.get(f"/api/v1/productos/{p1['id']}")
    assert res.json()["stock"] == stock_inicial
    print(f"Stock restituido a la perfección: {res.json()['stock']} (esperado: {stock_inicial})")

    print("\n--- 7. Métricas y Dashboard Admin ---")
    res = client.get("/api/v1/pedidos/resumen")
    assert res.status_code == 200
    resumen = res.json()
    print(f"Resumen de ventas obtenido: {resumen}")

    print("\n--- 8. Admin Gestión de Usuarios ---")
    res = client.get("/api/v1/admin/usuarios")
    assert res.status_code == 200
    usuarios = res.json()
    print(f"Total de usuarios registrados en el sistema: {len(usuarios)}")

    print("\n======================================================================")
    print(">>> ¡TODAS LAS PRUEBAS DE INTEGRACIÓN PASARON EXITOSAMENTE! (100% OK) <<<")
    print("======================================================================")

if __name__ == "__main__":
    try:
        run_integration_tests()
    except Exception as e:
        print("ERROR:", e)
        sys.exit(1)
