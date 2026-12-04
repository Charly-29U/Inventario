# Protocolo de sincronización

**Estado:** propuesta de contrato; no hay endpoints ni sincronización implementados.

## Principios

- Spring Boot es el punto de entrada autenticado y la autoridad central; los clientes nunca reciben credenciales administrativas de Supabase/PostgreSQL.
- El cliente guarda localmente cada operación y su cola pendiente de forma coherente.
- La empresa indicada en el mensaje es contexto que debe validarse; no demuestra autorización.
- Cada operación tiene identidad estable e idempotente. Reintentar no repite efectos.
- Cada operación obtiene un resultado individual. Una falla no bloquea operaciones independientes.
- Solo se muestra confirmación central después de guardar localmente el acuse del servidor.

## Sobre conceptual de una operación

El contrato versionado debe representar: identificador único e inmutable de operación; tipo y versión; identidad de entidad local, incluida la venta; empresa de contexto; caja, sesión y dispositivo cuando apliquen; usuario de origen; instante local; secuencia local opcional; referencias a dependencias; versión de datos relevantes y contenido de la operación. No debe incluir contraseñas ni usar credenciales persistidas como prueba de autorización.

Los identificadores locales permiten correlación y referencias entre operaciones pendientes. El servidor asigna o confirma referencias centrales. IDs de empresa, usuario, caja o entidad enviados por el cliente se validan contra la sesión autorizada.

## Flujo

1. En una transacción de almacenamiento local, persistir el cambio funcional y su operación pendiente.
2. Seleccionar operaciones listas, respetando dependencias y contexto de identidad/empresa.
3. Enviar un lote autenticado al backend.
4. Spring Boot valida sesión, membresía, permisos, tenant, referencias, versión y reglas de negocio.
5. Procesar cada operación con límites transaccionales apropiados. Una venta y sus efectos pueden tener estados distintos conforme a la política de negocio.
6. Devolver un resultado independiente por operación y referencias centrales cuando proceda.
7. Persistir cada resultado localmente antes de cambiar el estado visible o retirar el elemento de la cola.
8. Reintentar solo errores temporales, con espera progresiva, variación aleatoria y límites configurables. Un conflicto o rechazo requiere decisión/acción, no repetición ciega.

## Idempotencia y recuperación

El backend registra la identidad de operación y el resultado de procesamiento de forma duradera. Mismo identificador y mismo contenido devuelve el resultado anterior y no repite venta, pago ni movimiento. Mismo identificador con contenido distinto produce conflicto. La clave se conserva durante el período de retención aprobado, que todavía está pendiente.

Si el cliente cierra inesperadamente antes del envío, recupera la operación pendiente. Si el servidor procesó y se perdió el acuse, un reintento devuelve el resultado ya guardado. Si se recibió la respuesta pero el cliente cerró antes de persistirla, consulta/reintenta con el mismo identificador; no genera uno nuevo.

## Dependencias, orden y resultados parciales

Una operación solo se envía cuando sus dependencias están confirmadas o cuando el contrato permite explícitamente una referencia local resoluble. Ejemplos: devolución después de venta original; recepción referida a compra; pago asociado a venta; venta que referencia un cliente creado localmente.

Estados recomendados por operación: `pendiente`, `enviada`, `resultado_recibido`, `confirmada`, `error_temporal`, `rechazada`, `conflicto` y `requiere_conciliacion`. Los nombres finales del contrato deben acordarse antes de implementarlo.

Los resultados parciales no marcan el lote entero como exitoso. El cliente conserva cada operación no confirmada y mantiene sus dependencias bloqueadas cuando corresponde.

## Versionado y compatibilidad

Versionar esquema del mensaje y capacidades aceptadas. Cambios incompatibles requieren versión nueva y una política de clientes antiguos. Los casos de conformidad comunes para TypeScript y Java deben definir qué se acepta, rechaza, reintenta o concilia. El formato REST, paginación, tamaños de lote, retención de idempotencia y negociación de versión siguen pendientes.

