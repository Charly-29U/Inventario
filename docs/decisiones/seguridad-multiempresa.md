# Seguridad multiempresa

**Estado:** requisitos de aislamiento aprobados; mecanismos concretos descritos aquí como propuesta, sujetos a revisión. No hay controles implementados todavía.

## Invariantes aprobados

- SaaS multiempresa desde la primera versión; cada negocio tiene datos y usuarios autorizados propios.
- El backend verifica identidad, membresía y permisos en cada operación.
- La interfaz no es una frontera de seguridad.
- Un identificador enviado por el cliente (empresa, producto, venta, archivo u otro) no concede acceso por sí mismo.
- El acceso cruzado entre empresas se deniega salvo autorización explícita, acotada y auditada.
- Datos personales, documentos y archivos quedan asociados a la empresa correcta.
- Spring Boot es autoridad de autenticación/autorización y el cliente no recibe credenciales administrativas de PostgreSQL/Supabase.
- Las operaciones offline quedan ligadas a su usuario y empresa de origen y se revalidan al sincronizar.

## Estrategia propuesta

1. Mantener una relación explícita entre usuario, empresa y rol/membresía. Resolver empresa activa solo entre membresías autorizadas.
2. Autenticar la solicitud y construir en el backend un contexto confiable de usuario y empresa. No usar `tenantId` del cuerpo/query como criterio único de acceso.
3. En cada lectura o modificación, limitar la consulta por empresa autorizada y verificar que todas las entidades relacionadas pertenecen al mismo tenant. Responder de forma que no revele si existe un registro ajeno.
4. Aplicar autorización por operación y recurso (por ejemplo, lectura, ajuste, devolución, abono, exportación y administración de usuarios), con denegación por defecto.
5. En archivos, asociar metadatos a empresa y entidad; usar rutas/identificadores no predecibles, autorización al emitir y consumir enlaces, límites de tipo/tamaño, controles contra contenido malicioso, y cifrado en tránsito/reposo según proveedor. Nunca exponer un bucket o directorio compartido públicamente.
6. Proteger credenciales y secretos mediante almacén/configuración fuera del control de versiones; aplicar transporte seguro, rotación, sesiones revocables y protección ante abuso. El mecanismo concreto de autenticación queda pendiente.
7. Auditar accesos y mutaciones sensibles con usuario, empresa, recurso, acción, resultado y fecha. Minimizar datos personales en registros técnicos y restringir acceso/retención de auditoría.
8. Tratar documentos OCR como datos potencialmente sensibles: permisos por empresa, evaluación de proveedor y uso de datos, retención y borrado definido, y validación humana antes de confirmar resultados.

## Proveedor central aprobado

Supabase está aprobado como proveedor de PostgreSQL administrado. Esta aprobación no incluye Supabase Auth, Storage u otros productos. Los clientes web y Windows se comunican con Spring Boot; Spring Boot accede a PostgreSQL mediante credenciales protegidas fuera del cliente. La región, configuración operativa, conexión y políticas concretas aún deben definirse.

## Colas locales y modo offline: propuesta

- Particionar datos, caché y operaciones pendientes por empresa y contexto de usuario. Los IDs locales no conceden acceso.
- No transferir pendientes a otra empresa ni enviarlos bajo otro usuario durante cambio de sesión.
- Al sincronizar, comprobar nuevamente sesión, membresía y permisos. La operación offline no preserva automáticamente una autorización revocada.
- Si ya no existe autorización, conservar la operación local en estado bloqueado/revisión según política; no descartarla ni reatribuirla automáticamente. El procedimiento de resolución requiere aprobación.
- IndexedDB no cifra automáticamente los datos de la aplicación. Minimización, retención, cifrado local, bloqueo, borrado y recuperación de dispositivos compartidos/perdidos siguen pendientes.
- Un Service Worker puede mantener recursos seleccionados; no se debe interpretar como control de seguridad ni garantía de acceso a datos.

## Cajas y conciliación

Las cajas, sesiones, dispositivos y usuarios son conceptos distintos. Cada operación sincronizada debe validar su pertenencia a la empresa y permisos para la acción. La falta de cupos por caja permite ventas offline; no elimina el conflicto posible de existencias compartidas. Las ventas, pagos, movimientos y conciliaciones conservan estados y trazabilidad separados. Un caso de conciliación no puede revelar ventas de otra empresa ni ser resuelto por el ID de caja o dispositivo.

RLS de PostgreSQL podría evaluarse como defensa adicional, con pruebas del contexto de tenant y conexiones agrupadas. No sustituye las verificaciones del backend.

## Prevención de duplicados en Productos

- Toda búsqueda por código, nombre, marca o presentación se limita al tenant que el backend determinó a partir de la identidad y membresía autorizadas.
- No revelar ni sugerir productos de otra empresa, incluso si el código de barras coincide globalmente.
- El backend vuelve a verificar pertenencia y permisos al seleccionar, editar o asociar un producto. IDs enviados por cliente no otorgan acceso ni permiten vincular entidades cross-tenant.
- La validación de duplicados no reemplaza autenticación, autorización por recurso ni comprobación de tenant en las relaciones.
- La unicidad del código se define por empresa, por lo que el mismo código en dos empresas distintas es válido.

## Mecanismo de aislamiento de datos pendiente

Debe evaluarse aislamiento por fila con `tenant_id`, esquema por empresa o base separada. Si se elige aislamiento por fila, una política de PostgreSQL (por ejemplo, Row-Level Security) podría ser defensa adicional, pero no reemplaza la autorización del backend. No está aprobada aún una estrategia de políticas de base de datos ni se prescribe una política ejecutable en esta fase.

También quedan pendientes el proveedor de alojamiento, autenticación, gestión de sesiones, secretos, almacenamiento de archivos, cifrado y recuperación.

## Pruebas de seguridad requeridas antes de validar módulos

- Usuario de empresa A intenta listar, leer, cambiar, borrar, exportar y descargar recursos de empresa B usando identificadores conocidos y alterados.
- A intenta vincular entidades propias con IDs de B (líneas, pagos, archivos, lotes, devoluciones y clientes).
- Usuario sin rol suficiente intenta acciones privilegiadas dentro de su empresa.
- Usuario revocado, sesión expirada o cambio de empresa activa no conserva permisos antiguos.
- Se prueban rutas REST, filtros, búsquedas, reportes, errores, tareas asíncronas y acceso a archivos, no solo la pantalla.
- Se comprueba que errores y logs no filtren datos personales ni existencia de recursos de otro tenant.
- Casos concurrentes verifican aislamiento y consistencia de movimientos financieros y de inventario.
- En Productos, las búsquedas de duplicados de A nunca exponen productos de B; el mismo código puede repetirse entre tenants; altas simultáneas del mismo código en un tenant no generan dos productos.

La batería debe incluir pruebas automatizadas de autorización y casos de integración con PostgreSQL, complementadas con revisión de seguridad antes de producción.



