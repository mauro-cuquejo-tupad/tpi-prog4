from typing import Optional, List, Tuple
from sqlmodel import Session, col, select, func
from app.core.base_repository import BaseRepository
from app.modules.productos.models import Producto


class ProductoRepository(BaseRepository[Producto]):
    def __init__(self, session: Session):
        super().__init__(session, Producto)

    def search_paginado(
        self,
        skip: int = 0,
        limit: int = 20,
        search: Optional[str] = None,
        categoria_id: Optional[int] = None,
        disponible: Optional[bool] = None,        
    ) -> Tuple[int, List[Producto]]:
        # Filtro base: solo activos
        condiciones = [Producto.activo == True]
        
        if search:
            #Case-insensitive search en nombre
            condiciones.append(col(Producto.nombre).ilike(f"%{search}%"))

        if categoria_id is not None:
            condiciones.append(Producto.categoria_id == categoria_id)

        if disponible is not None:
            condiciones.append(Producto.disponible == disponible)

        # Contar total de coincidencias
        count_query = select(func.count(Producto.id)).where(*condiciones)
        total = self.session.exec(count_query).one()

        # Obtener los elementos paginados
        query = select(Producto).where(*condiciones).offset(skip).limit(limit)
        items = list(self.session.exec(query).all())

        return total, items
