import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute";
import { LoginPage, RegisterPage, AdminUsersPage } from "@/features/auth";
import { CategoriasPage } from "@/features/categories";
import { ProductsPage, CatalogoPage } from "@/features/products";
import { CarritoPage, CheckoutPage, MisPedidosPage } from "@/features/pedidos";
import { UnauthorizedPage } from "@/shared/components/UnauthorizedPage";

export function AppRouter() {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/" element={<CatalogoPage />} />
      <Route path="/carrito" element={<CarritoPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Rutas para cualquier usuario con sesión */}
      <Route element={<ProtectedRoute />}>
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/mis-pedidos" element={<MisPedidosPage />} />
      </Route>

      {/* Rutas exclusivas para administradores */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin/usuarios" element={<AdminUsersPage />} />
        <Route path="/admin/categorias" element={<CategoriasPage />} />
        <Route path="/admin/productos" element={<ProductsPage />} />
        <Route path="/admin/pedidos" element={<Navigate to="/admin/resumen" replace />} />
        <Route path="/admin/resumen" element={<Navigate to="/admin/productos" replace />} />
      </Route>

      {/* Rutas antiguas o no encontradas */}
      <Route path="/categories" element={<Navigate to="/admin/categorias" replace />} />
      <Route path="/products" element={<Navigate to="/admin/productos" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRouter;