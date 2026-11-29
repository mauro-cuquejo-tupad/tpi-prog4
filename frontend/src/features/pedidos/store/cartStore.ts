import { create } from "zustand";
import { persist } from "zustand/middleware";


export interface CartItem {
    producto_id: number;
    nombre: string;
    precio_unitario: number;
    cantidad: number;
    imagen_url?: string | null;
    stock_maximo: number;
}

interface CartState {
    items: CartItem[];
    agregar: (producto: { id: number; nombre: string; precio_base: number; stock: number; imagen_url?: string | null }) => void;
    quitar: (producto_id: number) => void;
    cambiarCantidad: (producto_id: number, cantidad: number) => void;
    vaciar: () => void;
    total: () => number;
    cantidadTotal: () => number;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],

            agregar: (producto) => {
                const items = get().items;
                const existente = items.find((i) => i.producto_id === producto.id);

                if (existente) {
                    if (existente.cantidad < producto.stock) {
                        set({
                            items: items.map((i) => i.producto_id === producto.id ? { ...i, cantidad: i.cantidad + 1 } : i),
                        });
                    }
                } else {
                    if (producto.stock > 0) {
                        set({
                            items: [...items, { producto_id: producto.id, nombre: producto.nombre, precio_unitario: producto.precio_base, cantidad: 1, imagen_url: producto.imagen_url, stock_maximo: producto.stock, },],
                        });
                    }
                }
            },

            quitar: (producto_id) => {
                set({
                    items: get().items.filter((i) => i.producto_id !== producto_id),
                });
            },

            cambiarCantidad: (producto_id, cantidad) => {
                if (cantidad <= 0) {
                    get().quitar(producto_id);
                    return;
                }
                set({
                    items: get().items.map((i) => {
                        if (i.producto_id === producto_id) {
                            const cantAjustada = Math.min(cantidad, i.stock_maximo);
                            return { ...i, cantidad: cantAjustada };
                        }
                        return i;
                    }),
                });
            },

            vaciar: () => set({ items: [] }),

            total: () => {
                return get().items.reduce((acc, item) => acc + item.precio_unitario * item.cantidad, 0);
            },

            cantidadTotal: () => {
                return get().items.reduce((acc, item) => acc + item.cantidad, 0);
            },
        }),
        {
            name: "foodstore-cart",
        }
    )
);