# Frontend - Food Store
**Materia:** Programación 4 - UTN  
**Alumno:** Mauro Cuquejo  

Frontend desarrollado en **React 19** y **TypeScript** con **Vite**, estilizado con **Tailwind CSS v4** y estructurado mediante una **arquitectura por features**.

---

## 🛠️ Arquitectura por Features Adoptada

El proyecto se encuentra organizado por **módulos de dominio o features**, donde cada parte del sistema es autónoma:

- **Estructura interna de cada feature:** dentro de cada carpeta en `src/features/` (`auth`, `categories`, `pedidos` y `products`) se agrupan exclusivamente los recursos que le pertenecen:
  - `components/`: elementos visuales propios de esa funcionalidad (tarjetas, listas, formularios modales).
  - `hooks/`: hooks personalizados que manejan la lógica y las llamadas asíncronas con TanStack Query.
  - `pages/`: las vistas o pantallas principales que renderiza el router.
  - `services/`: funciones que hacen las peticiones HTTP a la API.
  - `types/`: interfaces y tipos de TypeScript del dominio.
  - `index.ts`: archivo barrel que exporta la API pública de la feature.

- **Código compartido (`src/shared/`):** recursos reutilizables transversalmente, como la configuración de Axios (`apiClient`), interceptores de sesión, componentes visuales genéricos (`Navbar`, `Toast`, `Badge`, `Spinner`, etc.).

- **Rutas (`src/routes/`):** concentra la navegación en `AppRouter.tsx` y el guardián de acceso `ProtectedRoute.tsx`, separando las pantallas públicas de las privadas y protegiendo accesos de rol administrador.

- **Estado global (`src/features/` y `src/store/`):** stores de Zustand para autenticación (`authStore`), carrito de compras con persistencia (`cartStore`) y notificaciones temporales (`notificationStore`).

---

## 💻 Comandos del Proyecto

```bash
# Instalar dependencias
pnpm install

# Iniciar en modo desarrollo
pnpm dev

# Compilar para producción y verificar tipado
pnpm build

# Ejecutar el linter
pnpm lint
```
