# Plan de pruebas del modo offline

**Estado:** escenarios y criterios futuros. No se han implementado ni ejecutado pruebas offline.

## Reglas de aceptación transversales

- Venta, líneas y operación pendiente se guardan de forma coherente y duradera; si el almacenamiento falla, no se muestra como guardada.
- En web y Windows, una operación local se distingue de una aceptada por el servidor.
- Confirmar una venta, un pago y un movimiento de inventario son resultados separables.
- Reintentar la misma operación no duplica efectos.
- Los conflictos se conservan para revisión; no se borran pendientes ni se modifican ventas históricas silenciosamente.
- Cada consulta y mutación respeta usuario, empresa, caja y permisos.

## Matriz de escenarios

| Caso | Resultado esperado verificable |
|---|---|
| Abrir web offline tras carga previa | Se abre la interfaz y solo los recursos cacheados están disponibles; áreas no disponibles se indican |
| Consultar datos offline | Se muestran datos locales autorizados y fecha/condición potencialmente desactualizada |
| Registrar venta offline | Venta, líneas y operación se guardan juntas; estado pendiente, nunca confirmada por servidor |
| Almacenamiento lleno/evicción | Error visible; no se informa que se guardó si IndexedDB/SQLite no confirmó escritura |
| Reinicio/cierre inesperado | Cola y venta se recuperan una vez, conservando identidades y dependencias |
| Caída tras envío antes del acuse | Reintento con mismo ID devuelve resultado previo y no duplica efectos |
| Repetición con contenido cambiado | Backend devuelve conflicto, no procesa como nueva venta |
| Lote parcialmente aceptado | Cada operación tiene resultado propio; las independientes siguen procesándose |
| Error temporal | Se conserva pendiente y se reintenta según espera/límites definidos |
| Error de regla o permisos | No se reintenta ciegamente; queda rechazo/revisión con motivo no sensible |
| Varias cajas offline venden últimas existencias | Se conservan ventas realizadas; diferencia se identifica; no se inventa stock ni se modifica historial |
| Conciliación | Solo actor autorizado resuelve; se crea registro trazable enlazado, sin duplicar movimiento |
| Cambio simultáneo de precio/producto | Versión incompatible se detecta; precio aplicado queda preservado y no hay sobrescritura silenciosa |
| Devolución/anulación offline | Se enlaza a la venta original; reintentos no duplican devolución/reintegro/movimiento |
| Revocación de membresía | Operación pendiente no se envía bajo otra identidad; se aplica el procedimiento de cuarentena/revisión que se apruebe |
| Cambio de empresa | Cola y caché anteriores quedan aisladas; ninguna operación pasa al tenant nuevo |
| Aislamiento entre empresas | Manipular IDs no permite lectura, asociación, exportación ni modificación cross-tenant |
| Caja con fallo de sincronización | Otras cajas siguen operando/sincronizando; no se mezcla estado de colas |
| Historial por caja | Filtros por caja/sesión/usuario/fecha muestran solo autorizados y distinguen confirmados de pendientes |
| Estados visibles | “Sincronizada” solo aparece después de guardar el acuse central; pagos y stock muestran su propio estado |
| Web vs. Windows futuro | Mismos casos de conformidad producen los mismos resultados semánticos y errores categorizados |

## Pruebas técnicas requeridas al implementar

- Unitarias para transiciones de estado, dependencias y reintentos.
- Integración con PostgreSQL para idempotencia, aislamiento, transacciones y concurrencia.
- Pruebas de contrato versionado entre clientes TypeScript y API Java.
- Pruebas de recuperación con cierres en distintas ventanas de envío/acuse.
- Pruebas de navegador para Service Worker, IndexedDB, desconexión y políticas de suspensión de pestaña en navegadores objetivo.
- Pruebas de Tauri/SQLite y reinicio de Windows cuando exista ese cliente.
- Revisión de seguridad de caché, colas, logs, dispositivos compartidos/perdidos y cambios de tenant.

## Puerta de avance

No habilitar escrituras offline de un módulo hasta que sus reglas, permisos, dependencias, errores, estados visibles y criterios de conciliación hayan sido aprobados y pasen las pruebas correspondientes. La matriz es plan futuro, no evidencia de ejecución o implementación.

## Decisiones que afectan las pruebas

Resolver en [pendientes](decisiones/pendientes.md) quién puede conciliar, qué ocurre al revocar permisos, retención local, múltiples dispositivos por caja, apertura de sesiones con pendientes y efectos comerciales/contables de stock insuficiente.

