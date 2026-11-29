import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/features/auth";
import { useCartStore } from "@/features/pedidos/store/cartStore";
import { ThemeToggle } from "./ThemeToggle";

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, hasRole } = useAuthStore();
  const cantidadItemsCarrito = useCartStore((s) => s.cantidadTotal());

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const isActive = (path: string) => location.pathname === path;
  const isAdmin = hasRole("admin");

  return (
    <nav className="bg-slate-900 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo y Enlaces Principales */}
          <div className="flex items-center space-x-6">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl">🍔</span>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
                Food Store
              </span>
            </Link>

            <div className="hidden md:flex space-x-2">
              <Link
                to="/"
                className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${isActive("/")
                    ? "bg-slate-800 text-amber-400"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
              >
                Catálogo
              </Link>

              {user && (
                <Link
                  to="/mis-pedidos"
                  className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${isActive("/mis-pedidos")
                      ? "bg-slate-800 text-amber-400"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`}
                >
                  Mis Pedidos
                </Link>
              )}

              {isAdmin && (
                <>
                  <Link
                    to="/admin/resumen"
                    className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${isActive("/admin/resumen")
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "text-amber-400 hover:bg-slate-800 hover:text-amber-300"
                      }`}
                  >
                    Resumen
                  </Link>
                  <Link
                    to="/admin/pedidos"
                    className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${isActive("/admin/pedidos")
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "text-amber-400 hover:bg-slate-800 hover:text-amber-300"
                      }`}
                  >
                    Pedidos
                  </Link>
                  <Link
                    to="/admin/productos"
                    className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${isActive("/admin/productos")
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "text-amber-400 hover:bg-slate-800 hover:text-amber-300"
                      }`}
                  >
                    Productos
                  </Link>
                  <Link
                    to="/admin/categorias"
                    className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${isActive("/admin/categorias")
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "text-amber-400 hover:bg-slate-800 hover:text-amber-300"
                      }`}
                  >
                    Categorías
                  </Link>
                  <Link
                    to="/admin/usuarios"
                    className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${isActive("/admin/usuarios")
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "text-amber-400 hover:bg-slate-800 hover:text-amber-300"
                      }`}
                  >
                    Usuarios
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Iconos a la derecha: Carrito, Modo Oscuro y Perfil */}
          <div className="flex items-center space-x-4">
            {/* Botón Carrito */}
            <Link
              to="/carrito"
              className="relative p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition flex items-center gap-1.5"
              title="Ver Carrito"
            >
              <span className="text-xl">🛒</span>
              {cantidadItemsCarrito > 0 && (
                <span className="bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
                  {cantidadItemsCarrito}
                </span>
              )}
            </Link>

            <ThemeToggle />

            {/* Usuario autenticado o botones Login/Register */}
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="hidden sm:block text-right">
                  <div className="text-sm font-semibold text-slate-200">
                    {user.full_name || user.username}
                  </div>
                  <div className="text-xs text-slate-400">
                    {isAdmin ? "Administrador" : "Cliente"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl bg-slate-800 hover:bg-rose-900/60 text-slate-300 hover:text-white px-3 py-1.5 text-xs font-semibold border border-slate-700 hover:border-rose-700 transition-colors cursor-pointer"
                >
                  Cerrar sesión
                </button>
              </div>
            ) : (
              <div className="space-x-2">
                <Link
                  to="/login"
                  className="px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Ingresar
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold bg-amber-500 hover:bg-amber-600 text-white transition-colors shadow-sm"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;