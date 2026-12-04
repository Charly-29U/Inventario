# Cajas, ventas y consistencia

**Estado:** modelo y reglas de diseño. Ningún módulo de caja o ventas está implementado.

## Decisiones aprobadas

- Una empresa puede tener varias cajas simultáneas; cada caja atiende muchos clientes consecutivos y mantiene ventas independientes.
- Las cajas comparten el inventario lógico de la empresa.
- No se asignan cupos exclusivos de inventario por caja y la venta offline no se bloquea por falta de cupo.
- Toda venta conserva identidad propia, líneas, cantidades, precios aplicados, caja y usuario responsable.
- Las ventas offline se conservan localmente hasta sincronizar; no se muestran como confirmadas por el servidor antes del acuse persistido.
- Los reintentos no duplican venta, pago ni movimiento. Las discrepancias no borran ni alteran ventas históricas silenciosamente.

## Entidades y relaciones conceptuales

- **Empresa:** propietaria de cajas, productos, movimientos y ventas.
- **Caja lógica:** pertenece a una empresa. No es un usuario ni un dispositivo.
- **Dispositivo:** instalación web o Windows que mantiene almacenamiento local; no es credencial.
- **Sesión/turno de caja:** vincula caja, período y usuario responsable; puede referir uno o más dispositivos si esa opción se aprueba.
- **Usuario:** identidad autenticada y miembro autorizado de la empresa.
- **Cliente comercial:** referencia opcional de la venta, distinta del usuario que opera la caja.
- **Venta:** registro individual asociado a empresa, caja, sesión y responsable; contiene sus líneas y precios aplicados.
- **Pago:** registro relacionado con venta y, cuando aplique, caja/sesión. Estado separado del estado de venta.
- **Movimiento de inventario:** efecto trazable originado por la venta, con estado propio de aplicación o conciliación.
- **Operación de sincronización:** instrucción idempotente que transporta el cambio; puede referenciar entidades locales mientras se resuelven dependencias.

El servidor valida que todas las relaciones pertenezcan a la misma empresa. Los identificadores locales no autorizan lecturas o asociaciones.

## Reglas de operación

- Una atención genera ventas separadas; el cliente comercial puede ser opcional. El usuario responsable siempre se conserva según el requisito aprobado.
- Guardar una venta offline guarda sus líneas y operación pendiente de modo coherente. Fallo del almacenamiento local significa que no se puede afirmar que fue guardada.
- La copia local de precio/stock y la hora del dispositivo son datos contextuales; el backend valida reglas al sincronizar.
- Cada venta, pago, movimiento, devolución, anulación o ajuste tiene identificador idempotente independiente y referencias al origen.
- Varias cajas pueden sincronizar en paralelo. Un error en una caja no bloquea operaciones independientes de otras cajas.
- El historial permite filtrar por caja, sesión, responsable, fechas y estado, con autorización y tenant aplicados en backend. Ventas confirmadas centrales y registros locales pendientes se muestran diferenciados.

## Estados separados

**Venta:** borrador local; guardada localmente; pendiente; enviada; confirmada por servidor; rechazada; error temporal; conflicto; confirmada con efectos pendientes de conciliación.

**Pago:** borrador/pendiente local; enviado; confirmado; rechazado; error temporal; conflicto. No asumir que confirmar la venta confirma también sus pagos.

**Movimiento de inventario:** pendiente de sincronización; aplicado centralmente; rechazado por regla; diferencia pendiente de conciliación; conciliado. Una venta real no se borra si su movimiento queda pendiente.

Los estados definitivos y el significado contable/fiscal de cada transición requieren especificación de negocio. La interfaz debe evitar un estado único que oculte efectos no aplicados.

## Conflictos

- Ventas concurrentes sin cupos pueden exceder el stock disponible al consolidarse; se conserva la venta y se registra explícitamente el efecto no aplicado conforme a [conciliación de inventario](conciliacion-inventario.md).
- Cambios simultáneos de producto/precio deben detectarse por versiones o valores esperados; no se sustituye silenciosamente el precio aplicado.
- Devoluciones y anulaciones son operaciones enlazadas y trazables, no borrado o edición destructiva de la venta original.
- Ordenar por hora local no es suficiente como orden definitivo; el reloj del dispositivo no es confiable. Se usan IDs, dependencias y orden central de aceptación definido en el protocolo.

## Decisiones pendientes

Consultar [decisiones pendientes](pendientes.md): dispositivos simultáneos por caja, permisos de conciliación, nueva sesión con pendientes previos, revocación de acceso, retención local y efectos de ventas que superen existencias.

