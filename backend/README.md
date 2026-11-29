# Backend - Food Store
**Materia:** Programación 4 - UTN  
**Alumno:** Mauro Cuquejo  

API REST desarrollada con **FastAPI** y **SQLModel** para la gestión del catálogo gastronómico, administración de usuarios y procesamiento transaccional de pedidos.

---

## ⚙️ Características

- **Autenticación y Seguridad:** inicio de sesión y registro de usuarios, emitiendo tokens JWT gestionados exclusivamente mediante cookies seguras `HttpOnly` (`access_token`).
- **Control de Acceso (RBAC):** permisos diferenciados para usuarios estándar (`user`) y administradores (`admin`) sobre las operaciones del catálogo y gestión de pedidos.
- **Catálogo Completo:** endpoints para la gestión de productos y categorías con validaciones de negocio y stock.
- **Procesamiento de Pedidos:** creación transaccional de pedidos con descuento atómico de stock, cancelación con restitución de stock y máquina de estados.
- **Arquitectura Limpia:** desacoplamiento estricto en capas: Router $\to$ Service $\to$ Unit of Work $\to$ Repository $\to$ Model.

---

## 🚀 Instalación y Uso

1. **Crear y activar entorno virtual:**
   ```bash
   py -3.12 -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

2. **Instalar dependencias:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configurar el entorno:**
   Crear un archivo `.env` basado en `.env.example`:
   ```bash
   cp .env.example .env
   ```
   *(Compatible con PostgreSQL o SQLite: `sqlite:///./foodstore.db`)*.

4. **Poblar la base de datos (Seed inicial):**
   ```bash
   python -m app.db.seed
   ```

5. **Ejecutar la suite de tests automatizados:**
   ```bash
   python -m pytest
   ```

6. **Ejecutar la API:**
   ```bash
   uvicorn app.main:app --reload
   ```

Documentación interactiva disponible en: `http://localhost:8000/docs` o `http://localhost:8000/redoc`.
