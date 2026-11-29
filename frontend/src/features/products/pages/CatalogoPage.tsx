import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getProductos } from "../services/producto.service";
import { useCategories } from "@/features/categories/hooks/useCategories";
import { useCartStore } from "@/features/pedidos/store/cartStore";

const LIMIT = 8;

export function CatalogoPage() {
    const [pagina, setPagina] = useState(0);
    const [search, setSearch] = useState("");
    const [categoriaId, setCategoriaId] = useState<number | undefined>(undefined);

    const agregarAlCarrito = useCartStore((s) => s.agregar);
    const cartItems = useCartStore((s) => s.items);

    // Categorías para el filtro
    const { categorias } = useCategories();

    // Consulta paginada con TanStack Query
    const { data, isLoading, isError } = useQuery({
        queryKey: ["productos-catalogo", { pagina, search, categoriaId }],
        queryFn: () =>
            getProductos({
                skip: pagina * LIMIT,
                limit: LIMIT,
                search: search.trim() || undefined,
                categoria_id: categoriaId,
                disponible: true,
            }),
    });

    const productos = data?.items ?? [];
    const total = data?.total ?? 0;
    const totalPaginas = Math.ceil(total / LIMIT);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Banner de Bienvenida */}
            <div className="relative rounded-3xl bg-gradient-to-r from-amber-500 to-orange-600 text-white p-8 md:p-12 mb-10 overflow-hidden shadow-lg">
                <div className="max-w-2xl relative z-10">
                    <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3">
                        ¡Tu comida favorita a un clic!
                    </h1>
                    <p className="text-amber-100 text-base md:text-lg mb-6">
                        Elegí las mejores hamburguesas, pizzas, empanadas y postres elaborados artesanalmente.
                    </p>
                </div>
                <div className="absolute -bottom-6 -right-6 text-9xl opacity-20 select-none">
                    🍔
                </div>
            </div>

            {/* Barra de Filtros y Búsqueda */}
            <div className="flex flex-col md:flex-row gap-4 mb-8 items-center justify-between">
                <div className="w-full md:w-96 relative">
                    <input
                        type="text"
                        placeholder="Buscar hamburguesa, pizza, empanada..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPagina(0);
                        }}
                        className="w-full px-4 py-2.5 pl-10 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                    <span className="absolute left-3 top-3 text-gray-400">🔍</span>
                </div>

                {/* Píldoras de Categorías */}
                <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
                    <button
                        onClick={() => {
                            setCategoriaId(undefined);
                            setPagina(0);
                        }}
                        className={`px-4 py-2 rounded-xl text-sm font-semibold transition shrink-0 ${categoriaId === undefined
                            ? "bg-amber-500 text-white shadow-sm"
                            : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                            }`}
                    >
                        Todas
                    </button>
                    {categorias?.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => {
                                setCategoriaId(cat.id);
                                setPagina(0);
                            }}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition shrink-0 ${categoriaId === cat.id
                                ? "bg-amber-500 text-white shadow-sm"
                                : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                                }`}
                        >
                            {cat.nombre}
                        </button>
                    ))}
                </div>
            </div>

            {/* Skeletons de Carga */}
            {isLoading && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {[...Array(LIMIT)].map((_, i) => (
                        <div key={i} className="animate-pulse bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
                            <div className="h-44 bg-gray-200 dark:bg-gray-700 rounded-xl mb-4" />
                            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
                            <div className="h-4 bg-gray-100 dark:bg-gray-700/60 rounded w-full mb-4" />
                            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded" />
                        </div>
                    ))}
                </div>
            )}

            {/* Error */}
            {isError && (
                <div className="text-center py-16 text-rose-500">
                    Ocurrió un error al cargar el catálogo de productos.
                </div>
            )}

            {/* Estado Vacío */}
            {!isLoading && !isError && productos.length === 0 && (
                <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700">
                    <span className="text-5xl mb-3 block">🍽️</span>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-1">
                        No encontramos productos disponibles
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                        Prueba buscando con otro término o seleccionando otra categoría.
                    </p>
                </div>
            )}

            {/* Grilla de Productos */}
            {!isLoading && !isError && productos.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {productos.map((prod) => {
                        const enCarrito = cartItems.find((i) => i.producto_id === prod.id)?.cantidad || 0;
                        const sinStock = prod.stock <= 0 || enCarrito >= prod.stock;

                        return (
                            <div
                                key={prod.id}
                                className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                            >
                                <div>
                                    {prod.imagen_url ? (
                                        <img
                                            src={prod.imagen_url}
                                            alt={prod.nombre}
                                            className="w-full h-44 object-cover"
                                            onError={(e) => {
                                                // Fallback si la imagen externa falla o da 404
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600";
                                            }}
                                        />
                                    ) : (
                                        <div className="w-full h-44 bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-4xl">
                                            🍔
                                        </div>
                                    )}

                                    <div className="p-4">
                                        {prod.categoria && (
                                            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                                                {prod.categoria.nombre}
                                            </span>
                                        )}
                                        <h3 className="font-bold text-gray-900 dark:text-white text-base mt-1 line-clamp-1">
                                            {prod.nombre}
                                        </h3>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2 min-h-[2rem]">
                                            {prod.descripcion || "Sin descripción"}
                                        </p>
                                    </div>
                                </div>

                                <div className="p-4 pt-0">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-xl font-extrabold text-gray-900 dark:text-white">
                                            ${prod.precio_base.toLocaleString("es-AR")}
                                        </span>
                                        <span className="text-xs text-gray-400 font-medium">
                                            Stock: {prod.stock}
                                        </span>
                                    </div>

                                    <button
                                        disabled={sinStock}
                                        onClick={() => agregarAlCarrito(prod)}
                                        className="w-full py-2.5 px-4 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white disabled:bg-gray-200 dark:disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        {prod.stock <= 0
                                            ? "Sin Stock"
                                            : enCarrito > 0
                                                ? `En el carrito (${enCarrito}) +`
                                                : "Agregar al Carrito 🛒"}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Paginación */}
            {totalPaginas > 1 && (
                <div className="flex items-center justify-center gap-3 mt-10">
                    <button
                        disabled={pagina === 0}
                        onClick={() => setPagina((p) => Math.max(0, p - 1))}
                        className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-semibold disabled:opacity-30 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                        ← Anterior
                    </button>
                    <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                        Página {pagina + 1} de {totalPaginas}
                    </span>
                    <button
                        disabled={pagina + 1 >= totalPaginas}
                        onClick={() => setPagina((p) => p + 1)}
                        className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-semibold disabled:opacity-30 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                        Siguiente →
                    </button>
                </div>
            )}
        </div>
    );
}