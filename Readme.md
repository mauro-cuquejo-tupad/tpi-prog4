# Food Store - Trabajo Práctico Integrador
**Materia:** Programación 4 - Tecnicatura Universitaria en Programación a Distancia (UTN)  
**URL del Repositorio:** [https://github.com/mauro-cuquejo-tupad/tpi-prog4](https://github.com/mauro-cuquejo-tupad/tpi-prog4)  
**Video de Demostración:** *(Completar con link a video público de YouTube / Drive / Loom de 10 a 15 min con cámara encendida)*

---

## 📌 Descripción del Sistema
**Food Store** es una aplicación web integral para un negocio de comidas gastronómicas:
- **Clientes (rol `user`)**: Navegan el catálogo con búsqueda y filtro de categorías, arman un carrito de compras persistido en el navegador, confirman pedidos indicando dirección de entrega y forma de pago (Efectivo o Transferencia), y consultan/cancelan sus pedidos (solo en estado `PENDIENTE`).
- **Administrador (rol `admin`)**: Gestiona categorías, productos, stock, pedidos con máquina de estados y usuarios (activación/desactivación), visualizando un resumen del negocio en tiempo real.

---

## 🏗️ Arquitectura Técnica

### 🔹 Backend (`backend/`)
- **Tecnologías:** Python 3.12, FastAPI 0.115+, SQLModel 0.0.22+, Pydantic v2, PostgreSQL / SQLite.
- **Arquitectura en capas:** Router $\to$ Service $\to$ Unit of Work $\to$ Repository $\to$ Model.
- **Unit of Work estricto:** El `commit` y `rollback` ocurren exclusivamente en el `__exit__` del Unit of Work. Ningún Service ni Router llama a `session.commit()`.
- **Autenticación y Seguridad:** JWT transmitido exclusivamente en **Cookie HttpOnly** `access_token` (expiración a los 30 minutos). El frontend nunca lee ni almacena el token en `localStorage`.
- **Reglas de Negocio:**
  - **RN-01:** Creación transaccional de pedido desde carrito con validación de stock y descuento atómico.
  - **RN-02:** Máquina de estados: `PENDIENTE` $\to$ `EN_PREPARACION` / `CANCELADO`; `EN_PREPARACION` $\to$ `ENTREGADO` / `CANCELADO`. `ENTREGADO` y `CANCELADO` son terminales.
  - **RN-03:** Cancelación con restitución de stock automática en la misma transacción.
  - **RN-04:** Restricciones de acceso y roles (`require_role(["admin"])`). Dueños solo acceden a sus propios pedidos.
  - **RN-05:** Líneas de pedido inmutables con copia del nombre y precio unitario al momento de la compra.
  - **RN-06:** Formas de pago restringidas (`EFECTIVO`, `TRANSFERENCIA`) y validación de dirección.

### 🔹 Frontend (`frontend/`)
- **Tecnologías:** React 19, TypeScript (estricto sin `any`), Vite, Tailwind CSS v4 con `@tailwindcss/vite`.
- **Estado del Servidor:** TanStack Query v5 (queries descriptivas e invalidación automática en mutaciones).
- **Formularios y Tablas:** TanStack Form (validación en tiempo real) y TanStack Table (para paneles de administración).
- **Estado del Cliente:** Zustand con `persist` para el carrito (`cartStore`) y la sesión (`authStore`).

---

## 🚀 Instalación y Puesta en Marcha

### Requisitos Previos
- Python 3.11 a 3.13 (Recomendado: Python 3.12)
- Node.js 20.19 o superior
- Gestor de paquetes `pnpm` (`npm install -g pnpm`)

---

### 1. Puesta en Marcha del Backend

1. **Ingresar a la carpeta `backend/`**:
   ```bash
   cd backend
   ```

2. **Crear y activar entorno virtual**:
   - En Windows (PowerShell):
     ```powershell
     py -3.12 -m venv .venv
     .\.venv\Scripts\Activate.ps1
     ```
   - En Linux/macOS:
     ```bash
     python3.12 -m venv .venv
     source .venv/bin/activate
     ```

3. **Instalar dependencias fijadas**:
   ```bash
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

4. **Configurar variables de entorno**:
   Copiar `.env.example` a `.env`:
   ```bash
   cp .env.example .env
   ```
   *(Por defecto viene configurado con SQLite `sqlite:///./foodstore.db` para desarrollo inmediato, o podés configurar PostgreSQL)*.

5. **Ejecutar el Seed idempotente (Crea admin, categorías y productos con stock)**:
   ```bash
   python -m app.db.seed
   ```

6. **Iniciar el servidor backend**:
   ```bash
   uvicorn app.main:app --reload
   ```
   - API REST: [http://localhost:8000](http://localhost:8000)
   - Swagger / Documentación OpenAPI: [http://localhost:8000/docs](http://localhost:8000/docs)
   - ReDoc: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

### 2. Puesta en Marcha del Frontend

1. **Ingresar a la carpeta `frontend/`**:
   ```bash
   cd frontend
   ```

2. **Configurar variables de entorno**:
   Copiar `.env.example` a `.env` (o verificar que contenga `VITE_API_URL=http://localhost:8000/api/v1`):
   ```bash
   cp .env.example .env
   ```

3. **Instalar dependencias**:
   ```bash
   pnpm install
   ```

4. **Verificar tipado y compilar producción**:
   ```bash
   pnpm build
   ```

5. **Iniciar en modo desarrollo**:
   ```bash
   pnpm dev
   ```
   - Aplicación Web: [http://localhost:5173](http://localhost:5173)

---

## 🔑 Credenciales de Acceso Iniciales (Seed)

| Usuario | Contraseña | Rol | Descripción |
| :--- | :--- | :--- | :--- |
| **`admin`** | `Admin1234!` | `admin` | Administrador con acceso al Dashboard, ABMs y control de pedidos |
| **`cliente`** | `Cliente1234!` | `user` | Cliente estándar para compras en el catálogo y seguimiento de pedidos |

*(O podés registrar una cuenta nueva como cliente desde `/register`)*.
