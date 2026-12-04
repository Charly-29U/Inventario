# Conciliación de ventas e inventario

**Estado:** procedimiento conceptual; no hay movimientos ni conciliación implementados.

## Propósito

Resolver diferencias que aparecen al sincronizar ventas offline sin cupos de stock por caja. Las ventas realmente realizadas se conservan. No se inventan existencias, no se duplican movimientos y no se modifica el historial de forma silenciosa.

## Condiciones que pueden producir una diferencia

- Varias cajas desconectadas venden cantidades cuya suma excede las existencias centrales disponibles al consolidar.
- Un dispositivo no recibió movimientos recientes de otra caja, compra, recepción o ajuste.
- Operaciones dependientes llegaron fuera de orden o una operación anterior quedó pendiente.
- Errores operativos o de conteo dejaron diferencias previas entre stock registrado y físico.

No se presume que toda sincronización produzca diferencias. El backend compara el saldo disponible según el libro de movimientos y las operaciones centralmente aceptadas antes de aplicar una nueva salida.

## Tratamiento propuesto

1. Recibir la operación autenticada y comprobar identidad, membresía, permisos, tenant y relaciones.
2. Identificar la venta de forma idempotente. Un reintento devuelve el resultado anterior.
3. Registrar el resultado comercial de acuerdo con la política de venta aprobada, conservando líneas, precio aplicado, caja, sesión y responsable.
4. Evaluar pago, caja y movimiento de inventario por separado. No declarar aplicados efectos que no se confirmaron.
5. Si la salida causaría saldo negativo y la regla central rechaza inventario negativo, conservar la venta y marcar el efecto de inventario para conciliación; no aplicar un ajuste automático ni agregar stock ficticio.
6. Abrir un caso trazable con producto, cantidad, saldos relevantes, ventas/movimientos relacionados, operación de origen, tenant y fecha de detección.
7. Un usuario con permiso explícito revisa la causa y resuelve mediante una operación auditada: corregir una entrada/movimiento omitido, registrar un ajuste autorizado o aplicar otra política que el propietario apruebe.
8. La resolución crea nuevos registros enlazados al caso. No modifica la venta histórica ni borra los intentos anteriores.

Este diseño separa el hecho comercial de sus efectos de inventario y dinero. Aún debe aprobarse si una venta puede quedar centralmente confirmada mientras su movimiento de stock o pago permanece pendiente, y cuál es el tratamiento contable de ese estado.

## Permisos y auditoría

Los permisos para confirmar ventas, recibir pagos, devolver, anular, ajustar stock y resolver conciliaciones deben ser explícitos y pueden diferir. El actor que resuelve registra identidad, empresa, motivo, fecha, datos anteriores y resultado. No se atribuye el permiso al identificador de caja ni al dispositivo.

## Idempotencia y concurrencia

La operación de venta y cualquier operación de conciliación usan IDs estables diferentes. Repetir cualquiera no genera un segundo efecto. La comprobación y aplicación de movimientos centrales debe ser atómica y segura ante ventas concurrentes; el detalle de bloqueo/aislamiento de persistencia queda para diseño técnico aprobado.

## Criterios

- El caso de diferencia no borra ni reescribe ventas.
- Stock central nunca aumenta sin una operación de entrada/ajuste explícita.
- Cada venta, movimiento y conciliación tiene referencias auditables.
- Reintentos no crean efectos duplicados.
- Una diferencia solo se cierra mediante resolución autorizada y registrada.
- Ningún caso expone datos de otra empresa.

