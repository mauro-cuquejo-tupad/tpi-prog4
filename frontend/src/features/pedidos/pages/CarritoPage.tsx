import { Link } from "react-router-dom";
import { useCartStore } from "../store/cartStore";

export function CarritoPage() {
    const { items, cambiarCantidad, quitar, vaciar, total } = useCartStore();
    const totalMonto = total();

    if (items.length === 0) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-16 text-center">
                <div className="w-20 h-20 bg-amber-100 dark:bg-amber-950/60 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
                    🛒
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Tu carrito está vacío</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Parece que todavía no agregaste ninguna comida a tu orden.
                </p>
                <Link
                    to="/"
                    className="inline-flex items-center px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold transition">
                    Explorar el Catálogo
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Tu Carrito de Compras</h1>
                <button
                    onClick={vaciar}
                    className="text-sm text-rose-500 hover:text-rose-600 font-medium transition">Vaciar Carrito</button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-6">
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                    {items.map((item) => (
                        <div key={item.producto_id} className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4">
                            {item.imagen_url ? (
                                <img
                                    src={item.imagen_url}
                                    alt={item.nombre}
                                    className="w-20 h-20 rounded-xl object-cover"
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600";
                                    }}
                                />
                            ) : (
                                <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center text-2xl">
                                    🍔
                                </div>
                            )}

                            <div className="flex-1 text-center sm:text-left">
                                <h3 className="font-semibold text-gray-900 dark:text-white text-lg">{item.nombre}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Precio unitario: ${item.precio_unitario.toLocaleString("es-AR")}
                                </p>
                            </div>

                            {/* selector de cantidad */}
                            <div className="flex items-center border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
                                <button
                                    onClick={() => cambiarCantidad(item.producto_id, item.cantidad - 1)}
                                    className="px-3 py-1 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-bold">
                                    -
                                </button>
                                <span className="px-4 py-1 text-sm font-semibold text-gray-800 dark:text-gray-100 min-w-[2.5rem] text-center">
                                    {item.cantidad}
                                </span>
                                <button
                                    disabled={item.cantidad >= item.stock_maximo}
                                    onClick={() => cambiarCantidad(item.producto_id, item.cantidad + 1)}
                                    className="px-3 py-1 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-bold disabled:opacity-40">
                                    +
                                </button>
                            </div>

                            {/* Subtotal */}
                            <div className="text-right min-w-[6rem]">
                                <p className="font-bold text-gray-900 dark:text-white">
                                    ${(item.precio_unitario * item.cantidad).toLocaleString("es-AR")}
                                </p>
                            </div>

                            {/* Eliminar ítem */}
                            <button
                                onClick={() => quitar(item.producto_id)}
                                className="text-gray-400 hover:text-rose-500 transition p-2"
                                title="Eliminar producto"
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Resumen y Checkout */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                    <span className="text-gray-500 dark:text-gray-400 text-sm">Total del pedido:</span>
                    <p className="text-3xl font-extrabold text-amber-600 dark:text-amber-400">
                        ${totalMonto.toLocaleString("es-AR")}
                    </p>
                </div>

                <div className="flex gap-4 w-full sm:w-auto">
                    <Link
                        to="/"
                        className="flex-1 sm:flex-initial text-center px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-semibold transition"
                    >
                        Seguir comprando
                    </Link>
                    <Link
                        to="/checkout"
                        className="flex-1 sm:flex-initial text-center px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold shadow-md transition"
                    >
                        Confirmar Pedido
                    </Link>
                </div>
            </div>
        </div>
    );
}