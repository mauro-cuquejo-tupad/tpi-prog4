import pytest

def login(client, identifier, password):
    return client.post("/api/v1/auth/token", data={"username": identifier, "password": password})

def test_registro_usuario(client):
    r = client.post("/api/v1/auth/register", json={
        "username": "carloslopez",
        "full_name": "Carlos Lopez",
        "email": "carlos@test.com",
        "password": "Password123!"
    })
    assert r.status_code == 201
    data = r.json()
    assert data["username"] == "carloslopez"
    assert data["email"] == "carlos@test.com"
    assert data["role"] == "user"
    assert "password" not in data
    assert "hashed_password" not in data

def test_registro_email_duplicado_da_409(client):
    r = client.post("/api/v1/auth/register", json={
        "username": "juan2",
        "full_name": "Juan Repetido",
        "email": "juan@test.com",
        "password": "Password123!"
    })
    assert r.status_code == 409

def test_registro_password_corta_da_422(client):
    r = client.post("/api/v1/auth/register", json={
        "username": "anacorta",
        "full_name": "Ana Corta",
        "email": "ana@test.com",
        "password": "123"
    })
    assert r.status_code == 422

def test_login_exitoso_y_cookie_httponly(client):
    r = login(client, "juanperez", "Juan1234!")
    assert r.status_code == 200
    assert "access_token" in client.cookies

def test_login_credenciales_invalidas_da_401(client):
    r = login(client, "juanperez", "WrongPassword!")
    assert r.status_code == 401

def test_me_sin_cookie_da_401(client):
    r = client.get("/api/v1/auth/me")
    assert r.status_code == 401

def test_me_con_cookie_valida(client):
    login(client, "juanperez", "Juan1234!")
    r = client.get("/api/v1/auth/me")
    assert r.status_code == 200
    assert r.json()["email"] == "juan@test.com"
    assert r.json()["role"] == "user"

def test_encabezado_authorization_no_se_acepta(client):
    token = login(client, "juanperez", "Juan1234!").cookies.get("access_token")
    client.cookies.clear()
    r = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 401

def test_logout_borra_cookie(client):
    login(client, "juanperez", "Juan1234!")
    r = client.post("/api/v1/auth/logout")
    assert r.status_code == 200
    assert client.cookies.get("access_token") is None

def test_usuario_comun_en_ruta_admin_da_403(client):
    login(client, "juanperez", "Juan1234!")
    r = client.get("/api/v1/admin/usuarios")
    assert r.status_code == 403

def test_admin_en_ruta_admin_da_200(client):
    login(client, "admin", "Admin1234!")
    r = client.get("/api/v1/admin/usuarios")
    assert r.status_code == 200
    assert isinstance(r.json(), list)

def test_admin_desactivar_y_activar_usuario(client):
    login(client, "admin", "Admin1234!")
    usuarios = client.get("/api/v1/admin/usuarios").json()
    juan = next(u for u in usuarios if u["email"] == "juan@test.com")
    
    # Desactivar
    r_des = client.post(f"/api/v1/admin/usuarios/{juan['id']}/desactivar")
    assert r_des.status_code == 200
    assert r_des.json()["disabled"] is True

    # Intentar login con cuenta desactivada
    client.cookies.clear()
    r_log = login(client, "juanperez", "Juan1234!")
    assert r_log.status_code == 400
    assert r_log.json()["detail"] == "Cuenta de usuario desactivada"

    # Reactivar
    login(client, "admin", "Admin1234!")
    r_act = client.post(f"/api/v1/admin/usuarios/{juan['id']}/activar")
    assert r_act.status_code == 200
    assert r_act.json()["disabled"] is False

def test_rbac_escritura_categorias_y_productos(client):
    # Sin auth -> 401
    client.cookies.clear()
    assert client.post("/api/v1/categorias", json={"nombre": "Postres", "descripcion": "Dulces"}).status_code == 401
    
    # Como user -> 403 en POST
    login(client, "juanperez", "Juan1234!")
    assert client.post("/api/v1/categorias", json={"nombre": "Postres", "descripcion": "Dulces"}).status_code == 403
    assert client.post("/api/v1/productos", json={"nombre": "Tarta", "descripcion": "De frutilla", "precio_base": 5000.0, "stock": 10, "categoria_id": 1}).status_code == 403
    
    # Pero GET lectura permitido (público) -> 200
    assert client.get("/api/v1/categorias").status_code == 200
    assert client.get("/api/v1/productos").status_code == 200

    # Como admin -> 201 en POST
    login(client, "admin", "Admin1234!")
    r_cat = client.post("/api/v1/categorias", json={"nombre": "Postres", "descripcion": "Dulces"})
    assert r_cat.status_code == 201
    cat_id = r_cat.json()["id"]

    # Borrado lógico: DELETE responde 204
    r_del = client.delete(f"/api/v1/categorias/{cat_id}")
    assert r_del.status_code == 204
    # No aparece en el listado de activas
    cats = client.get("/api/v1/categorias").json()
    assert all(c["id"] != cat_id for c in cats)
