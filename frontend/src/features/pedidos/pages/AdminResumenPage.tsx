import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { pedidosService } from "../services/pedidos.service";

export function AdminResumenPage() {
    const { data, isLoading, isError } = useQuery({
        queryKey: ["admin-resumen-pedidos"],
        queryFn: () => pedidosService.obtenerResumenAdmin(),
        refetchInterval: 15000, // Actualiza cada 15 segundos automáticamente
    });

    if (isLoading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-gray-500">
                Cargando indicadores del negocio...
            </div>
        );
    }

    if (isError || !data) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-rose-500">
                Ocurrió un error al cargar el resumen.
            </div>
        );
    }

    const tarjetas = [
        {
            titulo: "Pedidos Hoy",
            valor: data.pedidos_hoy,
            icono: "📅",
            color: "from-blue-500 to-indigo-600",
            descripcion: "Nuevas órdenes creadas hoy",
        },
        {
            titulo: "Pendientes",
            valor: data.pendientes,
            icono: "⏳",
            color: "from-amber-500 to-amber-600",
            descripcion: "Aguardando confirmación",
        },
        {
            titulo: "En Preparación",
            valor: data.en_preparacion,
            icono: "🍳",
            color: "from-sky-500 to-blue-600",
            descripcion: "Cocinándose actualmente",
        },
        {
            titulo: "Entregados",
            valor: data.entregados,
            icono: "✅",
            color: "from-emerald-500 to-teal-600",
            descripcion: "Completados con éxito",
        },
        {
            titulo: "Cancelados",
            valor: data.cancelados,
            icono: "❌",
            color: "from-rose-500 to-red-600",
            descripcion: "Cancelados con stock restituido",
        },
        {
            titulo: "Ingresos Entregados",
            valor: `$${data.ingresos_entregados.toLocaleString("es-AR")}`,
            icono: "💰",
            color: "from-violet-500 to-purple-600",
            descripcion: "Total acumulado de órdenes entregadas",
            colSpan: "sm:col-span-2 lg:col-span-3",
        },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Encabezado */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-gray-200 dark:border-gray-700 mb-8 gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">
                        Dashboard de Negocio
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Resumen en tiempo real de pedidos, estados e ingresos
                    </p>
                </div>

                <div className="flex gap-2">
                    <Link
                        to="/admin/pedidos"
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm transition shadow-sm"
                    >
                        Ver Todos los Pedidos →
                    </Link>
                </div>
            </div>

            {/* Grilla de Tarjetas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {tarjetas.map((t, idx) => (
                    <div
                        key={idx}
                        className={`rounded-2xl p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm relative overflow-hidden flex flex-col justify-between ${t.colSpan || ""
                            }`}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                {t.titulo}
                            </span>
                            <span className="text-2xl p-2 bg-gray-50 dark:bg-gray-700 rounded-xl">
                                {t.icono}
                            </span>
                        </div>

                        <div>
                            <p className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
                                {t.valor}
                            </p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                {t.descripcion}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}