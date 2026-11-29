import type { EstadoPedido } from "@/features/pedidos/types/pedido.types";

interface BadgeEstadoProps {
    estado: EstadoPedido;
}

export function BadgeEstado({ estado }: BadgeEstadoProps) {
    const configs: Record<EstadoPedido, { label: string; className: string }> = {
        PENDIENTE: {
            label: "Pendiente",
            className: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800"
        },
        EN_PREPARACION: {
            label: "En Preparación",
            className: "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800",
        },
        ENTREGADO: {
            label: "Entregado",
            className: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800",
        },
        CANCELADO: {
            label: "Cancelado",
            className: "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800",
        },
    };

    const current = configs[estado] ?? { label: estado, className: "bg-gray-100 text-gray-800" };

    return (
        <span className={`inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold border ${current.className}`}>
            {current.label}
        </span>
    );
}