import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "@tanstack/react-form";
import { useCartStore } from "../store/cartStore";
import { pedidosService } from "../services/pedidos.service";
import type { FormaPago } from "../types/pedido.types";

export function CheckoutPage() {
    const navigate = useNavigate();
    const { items, total, vaciar } = useCartStore();
    const [errorGlobal, setErrorGlobal] = useState<string | null>(null);
    const [cargando, setCargando] = useState(false);

    const form = useForm({
        defaultValues: {
            direccion_entrega: "",
            forma_pago: "EFECTIVO" as FormaPago,
            notas: "",
        },
        onSubmit: async ({ value }) => {
            if (items.length === 0) return;
            setErrorGlobal(null);
            setCargando(true);

            try {
                await pedidosService.crear({
                    direccion_entrega: value.direccion_entrega,
                    forma_pago: value.forma_pago,
                    notas: value.notas.trim() || null,
                    items: items.map((i) => ({
                        producto_id: i.producto_id,
                        cantidad: i.cantidad,
                    })),
                });

                vaciar();
                navigate("/mis-pedidos");
            } catch (err: any) {
                const mensaje =
                    err?.response?.data?.detail || "Ocurrió un error al procesar el pedido. Intenta nuevamente.";
                setErrorGlobal(typeof mensaje === "string" ? mensaje : JSON.stringify(mensaje));
            } finally {
                setCargando(false);
            }
        },
    });

    if (items.length === 0) {
        return (
            <div className="max-w-md mx-auto px-4 py-16 text-center">
                <h2 className="text-xl font-bold mb-4">No hay ítems en tu carrito</h2>
                <Link to="/" className="text-amber-600 hover:underline">
                    Volver al catálogo
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-6">
                Confirmación del Pedido
            </h1>

            {errorGlobal && (
                <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm">
                    {errorGlobal}
                </div>
            )}

            {/* Resumen breve */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 mb-6">
                <h2 className="font-semibold text-lg text-gray-900 dark:text-white mb-3">Resumen de ítems</h2>
                <div className="space-y-2 mb-4">
                    {items.map((i) => (
                        <div key={i.producto_id} className="flex justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-300">
                                {i.cantidad}x {i.nombre}
                            </span>
                            <span className="font-semibold text-gray-900 dark:text-white">
                                ${(i.precio_unitario * i.cantidad).toLocaleString("es-AR")}
                            </span>
                        </div>
                    ))}
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between font-bold text-lg">
                    <span>Total a abonar:</span>
                    <span className="text-amber-600 dark:text-amber-400">${total().toLocaleString("es-AR")}</span>
                </div>
            </div>

            {/* Formulario TanStack Form */}
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    form.handleSubmit();
                }}
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 space-y-6"
            >
                <form.Field
                    name="direccion_entrega"
                    validators={{
                        onChange: ({ value }) => {
                            if (!value || value.trim().length < 5) return "La dirección debe tener al menos 5 caracteres.";
                            if (value.trim().length > 200) return "La dirección no puede superar los 200 caracteres.";
                            return undefined;
                        },
                    }}
                >
                    {(field) => (
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                Dirección de entrega *
                            </label>
                            <input
                                type="text"
                                placeholder="Ej: Av. San Martín 1234, Dpto 2B"
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(e.target.value)}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                            />
                            {field.state.meta.errors ? (
                                <p className="mt-1 text-xs text-rose-500">{field.state.meta.errors.join(", ")}</p>
                            ) : null}
                        </div>
                    )}
                </form.Field>

                <form.Field name="forma_pago">
                    {(field) => (
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                Forma de pago *
                            </label>
                            <div className="grid grid-cols-2 gap-4">
                                {(["EFECTIVO", "TRANSFERENCIA"] as FormaPago[]).map((forma) => (
                                    <label
                                        key={forma}
                                        className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${field.state.value === forma
                                                ? "border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300"
                                                : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name="forma_pago"
                                            value={forma}
                                            checked={field.state.value === forma}
                                            onChange={() => field.handleChange(forma)}
                                            className="text-amber-500 focus:ring-amber-400"
                                        />
                                        <span className="font-medium text-sm">
                                            {forma === "EFECTIVO" ? "💵 Efectivo al recibir" : "🏦 Transferencia bancaria"}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}
                </form.Field>

                <form.Field name="notas">
                    {(field) => (
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                Notas para el pedido (opcional)
                            </label>
                            <textarea
                                placeholder="Aclaraciones sobre el timbre, cubiertos, etc."
                                rows={3}
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(e.target.value)}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                            />
                        </div>
                    )}
                </form.Field>

                <button
                    type="submit"
                    disabled={cargando}
                    className="w-full py-3 px-6 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold transition shadow-md disabled:opacity-50"
                >
                    {cargando ? "Enviando pedido..." : "Confirmar y Realizar Pedido"}
                </button>
            </form>
        </div>
    );
}