from fastapi.testclient import TestClient

def test_flujo_completo_pedido_y_restitucion_stock(client: TestClient):
    # 1. Login Admin
    res = client.post("/api/v1/auth/token", data={"username": "admin", "password": "Admin1234!"})
    assert res.status_code == 200, f"Admin login falló: {res.text}"
    assert "access_token" in client.cookies

    # 2. Catálogo: Obtener producto y stock inicial
    res = client.get("/api/v1/productos")
    assert res.status_code == 200
    data = res.json()
    items = data.get("items", [])
    assert len(items) > 0, "No se encontraron productos en el catálogo"
    p1 = items[0]
    stock_inicial = p1["stock"]

    # 3. RN-01: Crear pedido y descontar stock atómicamente
    pedido_data = {
        "direccion_entrega": "Av. Corrientes 1234, CABA",
        "forma_pago": "EFECTIVO",
        "items": [{"producto_id": p1["id"], "cantidad": 2}]
    }
    res = client.post("/api/v1/pedidos", json=pedido_data)
    assert res.status_code == 201, f"Creación de pedido falló: {res.text}"
    pedido = res.json()
    pedido_id = pedido["id"]
    assert pedido["estado"] == "PENDIENTE"

    # 4. Verificar descuento de stock
    res = client.get(f"/api/v1/productos/{p1['id']}")
    assert res.status_code == 200
    assert res.json()["stock"] == stock_inicial - 2

    # 5. RN-02 y RN-03: Cancelar pedido y restituir stock
    res = client.patch(f"/api/v1/pedidos/{pedido_id}/cancelar")
    assert res.status_code == 200, f"Cancelación falló: {res.text}"
    assert res.json()["estado"] == "CANCELADO"

    # 6. Verificar restitución de stock
    res = client.get(f"/api/v1/productos/{p1['id']}")
    assert res.status_code == 200
    assert res.json()["stock"] == stock_inicial

def test_metricas_dashboard_admin(client: TestClient):
    client.post("/api/v1/auth/token", data={"username": "admin", "password": "Admin1234!"})
    res = client.get("/api/v1/pedidos/resumen")
    assert res.status_code == 200
    resumen = res.json()
    assert "pendientes" in resumen
    assert "entregados" in resumen
    assert "cancelados" in resumen
    assert "ingresos_entregados" in resumen

def test_admin_gestion_usuarios(client: TestClient):
    client.post("/api/v1/auth/token", data={"username": "admin", "password": "Admin1234!"})
    res = client.get("/api/v1/admin/usuarios")
    assert res.status_code == 200
    usuarios = res.json()
    assert isinstance(usuarios, list)
    assert len(usuarios) >= 2
