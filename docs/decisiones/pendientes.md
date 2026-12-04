# Decisiones técnicas y de negocio pendientes

Este registro distingue decisiones aprobadas de asuntos abiertos. Las decisiones aprobadas orientan el diseño, pero no implican que estén implementadas. Consultar [arquitectura aprobada](arquitectura-aprobada.md), [reglas del negocio](reglas-del-negocio.md), [seguridad multiempresa](seguridad-multiempresa.md), [tecnologías pendientes](tecnologias-pendientes.md) y documentos de modo offline relacionados.

## Decisiones aprobadas

- Aplicaciones independientes: Next.js + TypeScript y Java + Spring Boot, comunicadas por API REST; backend como monolito modular.
- PostgreSQL central administrado mediante Supabase. Esta decisión no aprueba Supabase Auth, Storage ni otros productos.
- Multiempresa desde la primera versión; Spring Boot valida identidad, membresía, permisos y tenant. El ID enviado por el cliente no concede acceso.
- Web primero y futura evaluación de Tauri para Windows.
- El diseño offline será común para web y Windows mediante contrato versionado; no hay funcionalidad offline implementada.
- Las cajas de una empresa comparten inventario lógico. No habrá cupos exclusivos por caja y las ventas no se bloquean offline por falta de cupo.
- Cada venta tiene identidad propia, líneas, cantidades, precios aplicados, empresa, caja, sesión y usuario responsable.
- Ventas y operaciones offline se guardan localmente y siguen pendientes hasta confirmación del servidor. Reintentos no duplican ventas, pagos ni movimientos.
- Una venta real no se borra ni modifica silenciosamente ante discrepancias. Venta, pago y movimiento de inventario tienen estados diferenciables y las diferencias requieren conciliación trazable.
- Para Productos: código de barras normalizado único por empresa; el mismo código puede aparecer en empresas diferentes. El nombre similar advierte, pero no bloquea por sí solo; altas simultáneas deben protegerse en backend/persistencia.

## Pendientes imprescindibles antes de los módulos afectados

| Tema | Pregunta pendiente | Recomendación de análisis |
|---|---|---|
| Resolución de stock insuficiente por ventas offline | ¿Qué efectos se confirman si la venta real deja el stock central por debajo de cero? | Conservar el hecho de venta y mantener el movimiento de inventario en conciliación; definir efecto contable antes de cerrar la operación |
| Roles de conciliación | ¿Qué roles pueden resolver diferencias, autorizar devoluciones, anulaciones y ajustes? | Permisos separados por acción, tenant, monto/impacto y auditoría; propietario debe aprobar roles |
| Revocación con operaciones pendientes | ¿Se bloquean, quedan en cuarentena o requieren revisión por otro usuario autorizado? | No cambiar identidad ni borrar; aislar pendiente y definir proceso autorizado |
| Pago frente a venta/stock | ¿Puede quedar confirmada la venta mientras pago o stock esperan conciliación? | Mantener estados y confirmaciones independientes; definir tratamiento contable y comprobantes |
| Dispositivos por caja | ¿Puede una caja operar en varios dispositivos simultáneamente? | Si se permite, identificar cada dispositivo y sesión y asegurar historial/concurrencia |
| Nueva sesión con pendientes | ¿Puede abrirse otra sesión mientras existen pendientes de una anterior? | Mantener pendientes vinculados a sesión original; definir arqueo y cierre antes de habilitar |
| Retención y pérdida de dispositivo | ¿Cuánto se conservan datos y pendientes, y cómo se bloquea/recupera un dispositivo? | Política diferenciada por sensibilidad, retención, bloqueo y recuperación; no borrar pendientes automáticamente |
| Venta que no se sincroniza por error de negocio | ¿Qué procedimiento operativo permite resolverla sin falsear el historial? | Caso de revisión con actor autorizado, motivo y registros compensatorios cuando proceda |
| Resolución de edición simultánea | ¿Cómo se detectan y resuelven cambios concurrentes de producto y precio? | Versionado optimista y conflicto visible; conservar precio aplicado a la venta |

## Pendientes de plataforma e integración

| Tema | Pregunta pendiente | Efecto principal |
|---|---|---|
| Aislamiento PostgreSQL | ¿Fila, esquema o base separada? ¿Se adoptará RLS como defensa adicional? | Esquema y seguridad; el backend siempre autoriza |
| Identidad | ¿Autenticación, sesiones, recuperación, MFA y correo? | Autorización y operación offline |
| Roles | ¿Roles iniciales, permisos configurables y administración? | Operaciones y resolución de conflictos |
| Contrato API | ¿OpenAPI, versionado, formato de errores, paginación, límites e idempotencia? | Interoperabilidad web/Windows y mantenimiento |
| Sincronización | ¿Retención de claves idempotentes, tamaño de lote, política de reintento, orden y compatibilidad de clientes? | Recuperación y consistencia |
| Pruebas | ¿Herramientas, CI, cobertura y entorno PostgreSQL de integración? | Validación repetible |
| Datos locales | ¿Campos permitidos offline, cifrado, retención y borrado por plataforma? | Privacidad y recuperación |
| Supabase | ¿Región, configuración de conexiones, backups y recuperación? | Privacidad, disponibilidad y operación; proveedor PostgreSQL ya aprobado |
| Archivos | ¿Almacenamiento privado, proveedor, región, límites, cifrado, enlaces, retención y backups? | Facturas y datos personales |
| Despliegue | ¿Alojamiento frontend/backend, región, disponibilidad, costo y residencia? | Operación y cumplimiento |
| Versiones | Política de actualización y soporte de Java/Spring/Node/PostgreSQL | Mantenimiento y seguridad |
| OCR/IA | Proveedor, calidad, costo, región, retención y revisión humana | Privacidad y compras |
| Costos de inventario | Promedio ponderado, FIFO u otro; costos indirectos | Valoración y reportes |
| Unidades | Fracciones, precisión, redondeo y cambios de conversiones | Cantidad y precios |
| Lotes | Productos que los requieren, selección de salida y vencidos | Trazabilidad y caducidad |
| Compras | Proveedor, recepción parcial, moneda, pagos, descuentos e impuestos | Recepción y costos |
| Ventas/caja | Medios de pago, pagos mixtos, caja, turnos, cierres, devoluciones y hardware | Operación comercial |
| Crédito | Distribución de abonos, mora, excedentes, límites y garantías | Cuentas por cobrar |
| Fiscal Colombia | Obligaciones tributarias y facturación electrónica aplicables | Validar con asesoría competente |
| SaaS comercial | Planes, límites, suscripciones, cobro y suspensión | Administración posterior |
| Observabilidad | Auditoría, métricas, alertas, privacidad y retención | Operación y soporte |
| Recuperación | Frecuencia, retención, RPO/RTO, cifrado y restauración probada | Continuidad |
| Hardware | Impresoras/cajones, protocolos, lectores y simbologías | Compatibilidad y Tauri |
| Licencia/repositorio | Licencia, CI y estrategia de ramas | Colaboración |

## Reglas de Productos todavía pendientes

- Aprobar la combinación de marca, tamaño, presentación, unidad u otros atributos que identifica inequívocamente duplicados.
- Confirmar la interacción para resolver candidatos y la confirmación requerida cuando solo coincide el nombre.

## Discrepancias documentales observadas

- Este proyecto aprueba ahora Supabase como proveedor de PostgreSQL administrado, pero `docs/decisiones/tecnologias-pendientes.md` todavía dice que Supabase no está seleccionado. Ese documento no se modificó en esta autorización y debe armonizarse antes de usarlo como fuente vigente.
- `backend/pom.xml` configura `<java.version>25</java.version>`. La documentación que describe Java 21 está desactualizada frente a la configuración inspeccionada. No se cambió código ni configuración. Confirmar la versión objetivo antes de fijar requisitos de entorno.
- Las versiones de Java y Spring no deben confundirse: la propiedad de compilación Java del POM es 25; la versión del framework configurada es Spring Boot 4.1.2.

## No asumir

Supabase Auth/Storage, un método de costos, política de stock negativo, efectos contables de ventas en conciliación, roles específicos, cifrado local, retención, proveedor de archivos/OCR, alojamiento, obligaciones fiscales, hardware ni autorizaciones no descritas aquí no se consideran aprobados.

