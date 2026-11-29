from fastapi.openapi.utils import status_code_ranges
from typing import Optional
from datetime import datetime, timezone
from fastapi import HTTPException, status
from app.modules.usuarios.schemas import UserPublic
from app.modules.pedidos.schemas import PedidoCreate, PedidoRead, PedidosPaginados, CambioEstado, ResumenPedidos
from app.modules.pedidos.unit_of_work import PedidoUnitOfWork
from app.modules.pedidos.models import Estado, Pedido, DetallePedido


# RN-02: Máquina de estados.
TRANSICIONES_VALIDAS = {
    Estado.PENDIENTE: [Estado.EN_PREPARACION, Estado.CANCELADO],
    Estado.EN_PREPARACION: [Estado.ENTREGADO, Estado.CANCELADO],
    Estado.ENTREGADO: [],
    Estado.CANCELADO: []
}

class PedidoService:
    def __init__(self, uow: PedidoUnitOfWork):
        self.uow = uow

    def crear_pedido(self, data: PedidoCreate, usuario: UserPublic) -> PedidoRead:
        # RN-01: Validar que no haya productos repetidos en el carrito
        ids = [item.producto_id for item in data.items]
        if len(ids) != len(set(ids)):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail= "No puede haber productos repetidos en el pedido."
            )

        with self.uow as uow:
            ahora = datetime.now(timezone.utc)
            pedido = Pedido(
                usuario_id=usuario.id,
                estado=Estado.PENDIENTE,
                forma_pago=data.forma_pago,
                direccion_entrega=data.direccion_entrega,
                notas=data.notas,
                total=0.0,
                created_at=ahora,
                updated_at=ahora,
            )
            uow.pedidos.add(pedido)

            total_acumulado = 0.0
            detalles = []

            for item in data.items:
                producto = uow.productos.get_by_id(item.producto_id)
                
                #Producto inexistente o inactivo -> 404
                if not producto or not producto.activo:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail=f"Producto {item.producto_id} no encontrado o inactivo."
                    )
                
                # producto no disponible -> 400
                if not producto.disponible:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Producto {producto.nombre} no se encuentra disponible."
                    )

                # stock insuficiente -> 400
                if producto.stock < item.cantidad:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Stock insuficiente para el producto '{producto.nombre}'. Disponible: {producto.stock}, solicitado: {item.cantidad}."
                    )

                
                producto.stock -= item.cantidad

                subtotal = round(producto.precio_base * item.cantidad, 2)
                total_acumulado += subtotal

                detalle = DetallePedido(
                    pedido_id=pedido.id,
                    producto_id=producto.id,
                    cantidad=item.cantidad,
                    nombre_producto=producto.nombre,
                    precio_unitario=producto.precio_base,
                    subtotal=subtotal
                )
                uow.pedidos.add_detalle(detalle)
                detalles.append(detalle)

            pedido.total = round(total_acumulado, 2)
            pedido.items = detalles
            return PedidoRead.model_validate(pedido)

    def listar_pedidos(
        self,
        current_user: UserPublic,
        skip: int = 0,
        limit: int = 20,
        estado: Optional[Estado] = None,
        solo_propios: bool = False,
    ) -> PedidosPaginados:
        with self.uow as uow:
            # RN-04: Cliente ve sólo sus pedidos - Admin ve todos los pedidos (salvo que pida solo_propios)
            usuario_filtro = current_user.id if (current_user.role != "admin" or solo_propios) else None

            total, items = uow.pedidos.list_paginado(
                skip=skip,
                limit=limit,
                usuario_id=usuario_filtro,
                estado=estado
            )
            resultado_items = []
            for p in items:
                read_item = PedidoRead.model_validate(p)
                if p.usuario:
                    read_item.usuario_nombre = p.usuario.full_name
                    read_item.usuario_username = p.usuario.username
                resultado_items.append(read_item)

            return PedidosPaginados(
                total=total,
                items=resultado_items
            )
                    
    def obtener_por_id(self, pedido_id: int, current_user: UserPublic) -> PedidoRead:
        with self.uow as uow:
            pedido = uow.pedidos.get_by_id(pedido_id)
            if not pedido:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Pedido con id {pedido_id} no encontrado."
                )

            #RN-04: El cliente sólo puede ver sus propios pedidos
            if current_user.role != "admin" and pedido.usuario_id != current_user.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="No tiene permiso para ver este pedido."
                )
            return PedidoRead.model_validate(pedido)

    def cambiar_estado(self, pedido_id: int, data: CambioEstado) -> PedidoRead:
        #Sólo admin
        with self.uow as uow:
            pedido = uow.pedidos.get_by_id(pedido_id)
            if not pedido:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Pedido con id {pedido_id} no encontrado."
                )
            
            #RN-02: Validar transición
            transiciones = TRANSICIONES_VALIDAS.get(pedido.estado, [])
            if data.estado not in transiciones:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Transición inválida de '{pedido.estado.value}' a '{data.estado.value}'."
                )
            
            #RN-03: Resittuir stock si se cancela
            if data.estado == Estado.CANCELADO:
                self._restituir_stock(pedido, uow)

            pedido.estado = data.estado
            pedido.updated_at = datetime.now(timezone.utc)
            return PedidoRead.model_validate(pedido)

    def cancelar_propio(self, pedido_id: int, current_user: UserPublic) -> PedidoRead:
        # RN-04: Cliente dueño cancela sólo en PENDIENTE
        with self.uow as uow:
            pedido = uow.pedidos.get_by_id(pedido_id)
            if not pedido:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Pedido con id {pedido_id} no encontrado."
                )
            
            if pedido.usuario_id != current_user.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="No tiene permiso para cancelar este pedido."
                )
            
            if pedido.estado != Estado.PENDIENTE:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Sólo se pueden cancelar pedidos en estado PENDIENTE. Estado actual: '{pedido.estado.value}'."
                )
            
            #RN-03: Restitución de stock
            self._restituir_stock(pedido, uow)

            pedido.estado = Estado.CANCELADO
            pedido.updated_at = datetime.now(timezone.utc)

            return PedidoRead.model_validate(pedido)

    def _restituir_stock(self, pedido: Pedido, uow: PedidoUnitOfWork) -> None:
        """RN-03: Restituye el stock de cada item en la misma transacción"""
        for linea in pedido.items:
            producto = uow.productos.get_by_id(linea.producto_id)
            if producto:
                producto.stock += linea.cantidad

    def obtener_resumen(self) -> ResumenPedidos:
        # Sólo admin
        with self.uow as uow:
            return ResumenPedidos(
                pendientes=uow.pedidos.count_by_estado(Estado.PENDIENTE),
                en_preparacion=uow.pedidos.count_by_estado(Estado.EN_PREPARACION),                
                entregados=uow.pedidos.count_by_estado(Estado.ENTREGADO),
                cancelados=uow.pedidos.count_by_estado(Estado.CANCELADO),
                pedidos_hoy=uow.pedidos.count_pedidos_hoy(),
                ingresos_entregados=uow.pedidos.sum_ingresos_entregados()
            )