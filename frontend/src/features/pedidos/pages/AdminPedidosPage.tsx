import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { pedidosService } from "../services/pedidos.service";
import { BadgeEstado } from "@/shared/components/BadgeEstado";
import type { EstadoPedido } from "../types/pedido.types";

export function AdminPedidosPage() {
    const queryClient = useQueryClient();
    const [filtroEstado, setFiltroEstado] = useState<EstadoPedido | undefined>(undefined);
    const [pagina, setPagina] = useState(0);
    const LIMIT = 15;

    const { data, isLoading, isError } = useQuery({
        queryKey: ["admin-pedidos", { pagina, filtroEstado }],
        queryFn: () => pedidosService.listar(pagina * LIMIT, LIMIT, filtroEstado),
    });

    const cambiarEstadoMutation = useMutation({
        mutationFn: ({ id, estado }: { id: number; estado: EstadoPedido }) =>
            pedidosService.cambiarEstadoAdmin(id, estado),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-pedidos"] });
            queryClient.invalidateQueries({ queryKey: ["admin-resumen-pedidos"] });
        },
        onError: (err: any) => {
            alert(err?.response?.data?.detail || "No se pudo cambiar el estado del pedido.");
        },
    });

    const pedidos = data?.items ?? [];
    const total = data?.total ?? 0;
    const totalPaginas = Math.ceil(total / LIMIT);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-gray-200 dark:border-gray-700 mb-6 gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">
                        Gestión de Pedidos
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Gestionar órdenes de clientes
                    </p>
                </div>

                {/* Filtro por estado */}
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Filtrar:</span>
                    <select
                        value={filtroEstado || ""}
                        onChange={(e) => {
                            setFiltroEstado(e.target.value ? (e.target.value as EstadoPedido) : undefined);
                            setPagina(0);
                        }}
                        className="px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-semibold text-gray-700 dark:text-gray-200 focus:outline-none"
                    >
                        <option value="">Todos los estados</option>
                        <option value="PENDIENTE">Pendientes</option>
                        <option value="EN_PREPARACION">En Preparación</option>
                        <option value="ENTREGADO">Entregados</option>
                        <option value="CANCELADO">Cancelados</option>
                    </select>
                </div>
            </div>

            {isLoading && <div className="text-center py-12 text-gray-500">Cargando pedidos...</div>}
            {isError && <div className="text-center py-12 text-rose-500">Error al cargar pedidos.</div>}

            {!isLoading && !isError && pedidos.length === 0 && (
                <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
                    <p className="text-gray-500">No hay pedidos que coincidan con el filtro.</p>
                </div>
            )}

            {!isLoading && !isError && pedidos.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
                            <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs uppercase font-bold text-gray-500 dark:text-gray-400">
                                <tr>
                                    <th className="px-6 py-4">ID</th>
                                    <th className="px-6 py-4">Cliente</th>
                                    <th className="px-6 py-4">Fecha</th>
                                    <th className="px-6 py-4">Entrega</th>
                                    <th className="px-6 py-4">Pago</th>
                                    <th className="px-6 py-4">Ítems</th>
                                    <th className="px-6 py-4">Total</th>
                                    <th className="px-6 py-4">Estado</th>
                                    <th className="px-6 py-4 text-right">Acción</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {pedidos.map((p) => {
                                    return (
                                        <tr key={p.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-750 transition">
                                            <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">#{p.id}</td>
                                            <td className="px-6 py-4 text-xs font-medium text-gray-900 dark:text-white whitespace-nowrap">
                                                {p.usuario_nombre ? (
                                                    <div>
                                                        <div className="font-semibold">{p.usuario_nombre}</div>
                                                        <div className="text-[11px] text-gray-400">@{p.usuario_username}</div>
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400">Usuario #{p.usuario_id}</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-xs">{new Date(p.created_at).toLocaleString("es-AR")}</td>
                                            <td className="px-6 py-4 text-xs max-w-xs truncate" title={p.direccion_entrega}>
                                                {p.direccion_entrega}
                                            </td>
                                            <td className="px-6 py-4 text-xs font-semibold">{p.forma_pago}</td>
                                            <td className="px-6 py-4 text-xs">
                                                {p.items.map((i) => `${i.cantidad}x ${i.nombre_producto}`).join(", ")}
                                            </td>
                                            <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">
                                                ${p.total.toLocaleString("es-AR")}
                                            </td>
                                            <td className="px-6 py-4">
                                                <BadgeEstado estado={p.estado} />
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {/* Selector para cambiar de estado según transiciones permitidas */}
                                                {p.estado === "PENDIENTE" && (
                                                    <div className="inline-flex gap-1.5">
                                                        <button
                                                            disabled={cambiarEstadoMutation.isPending}
                                                            onClick={() =>
                                                                cambiarEstadoMutation.mutate({ id: p.id, estado: "EN_PREPARACION" })
                                                            }
                                                            className="px-2.5 py-1 text-xs rounded-lg font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 transition"
                                                        >
                                                            Preparar 🍳
                                                        </button>
                                                        <button
                                                            disabled={cambiarEstadoMutation.isPending}
                                                            onClick={() => {
                                                                if (window.confirm("¿Cancelar pedido y restituir stock?")) {
                                                                    cambiarEstadoMutation.mutate({ id: p.id, estado: "CANCELADO" });
                                                                }
                                                            }}
                                                            className="px-2.5 py-1 text-xs rounded-lg font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950 dark:text-rose-300 transition"
                                                        >
                                                            Cancelar ✕
                                                        </button>
                                                    </div>
                                                )}

                                                {p.estado === "EN_PREPARACION" && (
                                                    <div className="inline-flex gap-1.5">
                                                        <button
                                                            disabled={cambiarEstadoMutation.isPending}
                                                            onClick={() =>
                                                                cambiarEstadoMutation.mutate({ id: p.id, estado: "ENTREGADO" })
                                                            }
                                                            className="px-2.5 py-1 text-xs rounded-lg font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 transition"
                                                        >
                                                            Entregar ✅
                                                        </button>
                                                        <button
                                                            disabled={cambiarEstadoMutation.isPending}
                                                            onClick={() => {
                                                                if (window.confirm("¿Cancelar pedido y restituir stock?")) {
                                                                    cambiarEstadoMutation.mutate({ id: p.id, estado: "CANCELADO" });
                                                                }
                                                            }}
                                                            className="px-2.5 py-1 text-xs rounded-lg font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950 dark:text-rose-300 transition"
                                                        >
                                                            Cancelar ✕
                                                        </button>
                                                    </div>
                                                )}

                                                {(p.estado === "ENTREGADO" || p.estado === "CANCELADO") && (
                                                    <span className="text-xs text-gray-400 italic">Finalizado</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {totalPaginas > 1 && (
                        <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center text-sm">
                            <button
                                disabled={pagina === 0}
                                onClick={() => setPagina((p) => p - 1)}
                                className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 disabled:opacity-40"
                            >
                                ← Anterior
                            </button>
                            <span>
                                Página {pagina + 1} de {totalPaginas}
                            </span>
                            <button
                                disabled={pagina + 1 >= totalPaginas}
                                onClick={() => setPagina((p) => p + 1)}
                                className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 disabled:opacity-40"
                            >
                                Siguiente →
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}