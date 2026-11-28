from fastapi import HTTPException, status
from app.modules.productos.schemas import ProductosPaginados, ProductoRead, ProductoCreate, ProductoUpdate, ProductoStockUpdate
from app.modules.productos.models import Producto
from typing import Optional
from app.modules.productos.unit_of_work import ProductoUnitOfWork


class ProductoService:
    def __init__(self, uow: ProductoUnitOfWork):
        self.uow = uow
    
    def listar_paginado(
        self,
        skip: int = 0,
        limit: int = 20,
        search: Optional[str] = None,
        categoria_id: Optional[int] = None,
        disponible: Optional[bool] = None
    ) -> ProductosPaginados:
        with self.uow as uow:
            total, items = uow.productos.search_paginado(
                skip=skip,
                limit=limit,
                search=search,
                categoria_id=categoria_id,
                disponible=disponible
            )

            return ProductosPaginados(
                total=total,
                items=[ProductoRead.model_validate(p) for p in items]
            )

    def obtener_por_id(self, producto_id: int) -> ProductoRead:
        with self.uow as uow:
            p = uow.productos.get_by_id(producto_id)
            if not p or not p.activo:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Producto con id {producto_id} no encontrado."
                )
            return ProductoRead.model_validate(p)


    def crear(self, data: ProductoCreate) -> ProductoRead:
        with self.uow as uow:
            categoria = uow.categorias.get_by_id(data.categoria_id)
            if not categoria or not categoria.activo:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="La categoría con id {data.categoria_id} no existe o está dada de baja."
                )

            nuevo = Producto(
                nombre=data.nombre,
                descripcion=data.descripcion,
                precio_base=data.precio_base,
                imagen_url=data.imagen_url,
                stock=data.stock,
                disponible=data.disponible,
                categoria_id=data.categoria_id,
                activo=True
            )
            uow.productos.add(nuevo)
            return ProductoRead.model_validate(nuevo)
    
    def actualizar(self, producto_id: int, data: ProductoUpdate) -> ProductoRead:
        with self.uow as uow:
            p = uow.productos.get_by_id(producto_id)
            if not p or not p.activo:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Producto con id {producto_id} no encontrado."
                )

            if data.categoria_id is not None and data.categoria_id != p.categoria_id:
                nueva_cat = uow.categorias.get_by_id(data.categoria_id)
                if not nueva_cat or not nueva_cat.activo:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail=f"Categoría con id {data.categoria_id} no existe o está dada de baja."
                    )
                p.categoria_id = data.categoria_id

            #actualización parcial de campos enviados
            update_dict = data.model_dump(exclude_unset=True, exclude={"categoria_id"})
            for key, val in update_dict.items():
                setattr(p, key, val)

            return ProductoRead.model_validate(p)

    def actualizar_stock(self, producto_id: int, data: ProductoStockUpdate) -> ProductoRead:
        with self.uow as uow:
            p = uow.productos.get_by_id(producto_id)
            if not p or not p.activo:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Producto con id {producto_id} no encontrado"
                )
            p.stock = data.stock
            p.disponible = data.disponible
            return ProductoRead.model_validate(p)
        
    def eliminar_logico(self, producto_id: int) -> None:
        with self.uow as uow:
            p = uow.productos.get_by_id(producto_id)
            if not p or not p.activo:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Producto con id {producto_id} no encontrado"
                )
            p.activo = False