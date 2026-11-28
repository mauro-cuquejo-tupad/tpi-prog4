from datetime import datetime, timezone, time
from typing import List, Optional, Tuple
from sqlmodel import Session, select, func
from app.modules.pedidos.models import Pedido, Estado, DetallePedido
from app.core.base_repository import BaseRepository

class PedidoRepository(BaseRepository[Pedido]):
    def __init__(self, session: Session):
        super().__init__(session, Pedido)

    def list_paginado(
        self,
        skip: int = 0,
        limit: int = 20,
        usuario_id: Optional[int] = None,
        estado: Optional[Estado] = None
    ) -> Tuple[int, List[Pedido]]:
        condiciones = []
        if usuario_id is not None:
            condiciones.append(Pedido.usuario_id == usuario_id)
        if estado is not None:
            condiciones.append(Pedido.estado == estado)
        
        count_query = select(func.count(Pedido.id))
        if condiciones:
            count_query = count_query.where(*condiciones)
        total = self.session.exec(count_query).one()

        query = select(Pedido)
        if condiciones:
            query = query.where(*condiciones)

        #orden descendente por fecha de creación descendente
        query = query.order_by(Pedido.created_at.desc()).offset(skip).limit(limit)
        items = list(self.session.exec(query).all())

        return total, items

    def count_by_estado(self, estado: Estado) -> int:
        statement = select(func.count(Pedido.id)).where(Pedido.estado == estado)
        return self.session.exec(statement).one()

    def count_pedidos_hoy(self) -> int:
        hoy = datetime.now(timezone.utc).date()
        inicio_hoy = datetime.combine(hoy, time.min, tzinfo=timezone.utc)
        statement = select(func.count(Pedido.id)).where(Pedido.created_at >= inicio_hoy)
        return self.session.exec(statement).one()

    def sum_ingresos_entregados(self) -> float:
        statement = select(func.sum(Pedido.total)).where(Pedido.estado == Estado.ENTREGADO)
        resultado = self.session.exec(statement).one()
        return float(resultado) if resultado is not None else 0.0

    def add_detalle(self, detalle: DetallePedido) -> DetallePedido:
        self.session.add(detalle)
        self.session.flush()
        return detalle


        
        