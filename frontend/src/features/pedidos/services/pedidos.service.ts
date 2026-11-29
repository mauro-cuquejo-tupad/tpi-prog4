import { api } from "@/shared/api/api";
import type { Pedido, PedidoCreate, EstadoPedido, PedidosPaginados, ResumenPedidos } from "../types/pedido.types";


export const pedidosService = {
    crear: async (data: PedidoCreate): Promise<Pedido> => {
        const res = await api.post<Pedido>("/api/v1/pedidos", data);
        return res.data;
    },

    listar: async (skip = 0, limit = 20, estado?: EstadoPedido, soloPropios = false): Promise<PedidosPaginados> => {
        const params = new URLSearchParams({ skip: skip.toString(), limit: limit.toString() });
        if (estado) params.append("estado", estado);
        if (soloPropios) params.append("solo_propios", "true");
        const res = await api.get<PedidosPaginados>(`/api/v1/pedidos?${params.toString()}`);
        return res.data;
    },

    obtenerPorId: async (id: number): Promise<Pedido> => {
        const res = await api.get<Pedido>(`/api/v1/pedidos/${id}`);
        return res.data;
    },

    cancelarPropio: async (id: number): Promise<Pedido> => {
        const res = await api.patch<Pedido>(`/api/v1/pedidos/${id}/cancelar`);
        return res.data;
    },

    cambiarEstadoAdmin: async (id: number, estado: EstadoPedido): Promise<Pedido> => {
        const res = await api.patch<Pedido>(`/api/v1/pedidos/${id}/estado`, { estado });
        return res.data;
    },

    obtenerResumenAdmin: async (): Promise<ResumenPedidos> => {
        const res = await api.get<ResumenPedidos>(`/api/v1/pedidos/resumen`);
        return res.data;
    },

}