import { api } from "@/shared/api/api";
import type { Producto, ProductosPaginados, ProductoFormData } from "../types/producto.types";

export interface FiltrosProductos {
  skip?: number;
  limit?: number;
  search?: string;
  categoria_id?: number;
  disponible?: boolean;
}

export const getProductos = async (filtros: FiltrosProductos = {}): Promise<ProductosPaginados> => {
  const params = new URLSearchParams();
  if (filtros.skip !== undefined) params.append("skip", filtros.skip.toString());
  if (filtros.limit !== undefined) params.append("limit", filtros.limit.toString());
  if (filtros.search) params.append("search", filtros.search);
  if (filtros.categoria_id) params.append("categoria_id", filtros.categoria_id.toString());
  if (filtros.disponible !== undefined) params.append("disponible", filtros.disponible.toString());

  const response = await api.get<ProductosPaginados>(`/api/v1/productos?${params.toString()}`);
  return response.data;
};

export const getProductoById = async (id: number): Promise<Producto> => {
  const response = await api.get<Producto>(`/api/v1/productos/${id}`);
  return response.data;
};

export const createProducto = async (data: ProductoFormData): Promise<Producto> => {
  const response = await api.post<Producto>("/api/v1/productos", data);
  return response.data;
};

export const updateProducto = async (id: number, data: Partial<ProductoFormData>): Promise<Producto> => {
  const response = await api.put<Producto>(`/api/v1/productos/${id}`, data);
  return response.data;
};

export const updateStockProducto = async (id: number, stock: number, disponible: boolean): Promise<Producto> => {
  const response = await api.patch<Producto>(`/api/v1/productos/${id}/stock`, { stock, disponible });
  return response.data;
};

export const deleteProducto = async (id: number): Promise<void> => {
  await api.delete(`/api/v1/productos/${id}`);
};