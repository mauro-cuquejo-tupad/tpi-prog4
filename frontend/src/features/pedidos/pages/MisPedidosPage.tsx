import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { pedidosService } from "../services/pedidos.service";
import { BadgeEstado } from "@/shared/components/BadgeEstado";
import { Link } from "react-router-dom";

export function MisPedidosPage() {
    const queryClient = useQueryClient();

    const { data, isLoading, error } = useQuery({
        queryKey: ["mis-pedidos"],
        queryFn: () => pedidosService.listar(0, 50, undefined, true),
    });

    const cancelarMutation = useMutation({
        mutationFn: (id: number) => pedidosService.cancelarPropio(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["mis-pedidos"] });
        },
    });

    if (isLoading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-12 text-center text-gray-500">
                Cargando tus pedidos...
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-12 text-center text-rose-500">
                Ocurrió un error al cargar tus pedidos.
            </div>
        );
    }

    const pedidos = data?.items ?? [];

    if (pedidos.length === 0) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-16 text-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No tenés pedidos realizados</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Tus pedidos confirmados aparecerán acá para que sigas su estado.
                </p>
                <Link
                    to="/"
                    className="inline-flex items-center px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold transition"
                >
                    Hacer mi primer pedido
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-6">Mis Pedidos</h1>

            <div className="space-y-6">
                {pedidos.map((p) => (
                    <div
                        key={p.id}
                        className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm"
                    >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 dark:border-gray-700 pb-4 mb-4">
                            <div>
                                <span className="text-xs text-gray-400 uppercase tracking-wider font-bold">Pedido #{p.id}</span>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {new Date(p.created_at).toLocaleString("es-AR")}
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <BadgeEstado estado={p.estado} />

                                {p.estado === "PENDIENTE" && (
                                    <button
                                        disabled={cancelarMutation.isPending}
                                        onClick={() => {
                                            if (window.confirm("¿Seguro que deseas cancelar este pedido? Se restituirá el stock.")) {
                                                cancelarMutation.mutate(p.id);
                                            }
                                        }}
                                        className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-rose-300 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition disabled:opacity-50"
                                    >
                                        Cancelar
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Detalles de las líneas */}
                        <div className="space-y-2 mb-4">
                            {p.items.map((linea) => (
                                <div key={linea.id} className="flex justify-between text-sm">
                                    <span className="text-gray-700 dark:text-gray-300">
                                        {linea.cantidad}x {linea.nombre_producto}
                                    </span>
                                    <span className="font-medium text-gray-900 dark:text-white">
                                        ${linea.subtotal.toLocaleString("es-AR")}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-gray-100 dark:border-gray-700 pt-3 flex flex-col sm:flex-row justify-between text-sm text-gray-600 dark:text-gray-400 gap-1">
                            <div>
                                <span>Entrega en: <strong>{p.direccion_entrega}</strong></span>
                                <span className="ml-3">Pago: <strong>{p.forma_pago}</strong></span>
                            </div>
                            <div className="text-right font-bold text-base text-gray-900 dark:text-white">
                                Total: ${p.total.toLocaleString("es-AR")}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}