import { api } from "@/shared/api/api";
import type { Categoria, CategoriaFormData } from "../types/categoria.types";

const CATEGORIAS = "/api/v1/categorias";

export const getCategorias = async (): Promise<Categoria[]> => {
  const response = await api.get<Categoria[]>(CATEGORIAS);
  return response.data;
};

export const getCategoriaById = async (id: number): Promise<Categoria> => {
  const response = await api.get<Categoria>(`${CATEGORIAS}/${id}`);
  return response.data;
};

export const createCategoria = async (data: CategoriaFormData): Promise<Categoria> => {
  const response = await api.post<Categoria>(CATEGORIAS, data);
  return response.data;
};

export const updateCategoria = async (
  id: number,
  data: CategoriaFormData
): Promise<Categoria> => {
  const response = await api.put<Categoria>(`${CATEGORIAS}/${id}`, data);
  return response.data;
};

export const deleteCategoria = async (id: number): Promise<void> => {
  await api.delete(`${CATEGORIAS}/${id}`);
};
