# Arquitectura aprobada

**Estado:** decisiones aprobadas para orientar la primera versión. No implica que exista implementación.

## Decisiones aprobadas

- Frontend independiente con Next.js y TypeScript.
- Backend independiente con Java y Spring Boot.
- Comunicación entre frontend y backend mediante API REST.
- PostgreSQL como base de datos relacional central, administrada mediante Supabase. La aprobación se limita al proveedor PostgreSQL; no selecciona Supabase Auth, Storage ni otros productos.
- Backend organizado como monolito modular, con límites claros entre dominios. Los módulos se despliegan inicialmente como una aplicación backend.
- Producto web primero, con entorno de desarrollo local.
- SaaS multiempresa desde la primera versión. Cada negocio tendrá sus propios datos y usuarios autorizados.
- La autorización y el aislamiento se hacen cumplir en el backend. La interfaz no es una barrera de seguridad.
- Un usuario no podrá acceder a datos de otro negocio salvo autorización explícita y limitada.
- Tauri se evaluará más adelante para distribuir una aplicación Windows.
- Se diseñará funcionamiento offline para web y, en una etapa futura, Windows. Los clientes compartirán un contrato versionado de sincronización; esta decisión de diseño no implica implementación.
- Las cajas de una empresa comparten el inventario lógico y pueden registrar ventas offline sin cupos de inventario por caja.
- Cada venta se identifica de forma independiente y se asocia a empresa, caja, sesión de caja y usuario responsable. La venta local permanece pendiente hasta su procesamiento y acuse del servidor.
- Una diferencia entre ventas offline y existencias centrales no borra ni modifica silenciosamente ventas. Los estados de venta, pago y movimiento de inventario se distinguen y las diferencias requieren conciliación trazable.

## Límites de esta aprobación

Supabase está aprobado como proveedor de PostgreSQL administrado. No quedan seleccionados proveedor de alojamiento de frontend/backend, autenticación, almacenamiento de archivos ni otros servicios Supabase. La arquitectura offline no selecciona todavía políticas de retención o cifrado local, ni política contable para diferencias de ventas.

REST queda aprobado como estilo de API. El contrato detallado (OpenAPI, versionado, formato de errores, paginación y autenticación) sigue pendiente.

## Dominios y dependencias

1. **Empresas e identidad:** empresas, membresías de usuarios, autenticación, roles y permisos. Es base de autorización para todos los dominios.
2. **Catálogo:** productos, categorías, presentaciones y códigos de barras. Cada dato pertenece a una empresa.
3. **Unidades:** unidades de medida y conversiones; da soporte a presentaciones, compras, recepción, inventario y ventas.
4. **Proveedores y compras:** datos de proveedor y documentos/órdenes de compra. Una compra documentada no altera existencias hasta la recepción.
5. **Recepción e inventario:** recepción completa o parcial y libro trazable de movimientos. Depende del catálogo, unidades y compras; alimenta existencias y costos.
6. **Lotes y vencimientos:** lotes, fechas y alertas para productos que requieran seguimiento. Depende de la recepción y de la política por producto.
7. **Ventas, devoluciones y caja:** venta, pagos, devoluciones y movimientos de caja. Depende de productos, unidades y existencias; puede generar deuda del cliente.
8. **Clientes y crédito:** clientes, fiados, cuentas por cobrar, abonos e historial. Depende de ventas y pagos; cada abono conserva su propio registro.
9. **Garantías o prendas:** registro opcional por negocio y cliente. Depende de clientes y de reglas de custodia y privacidad.
10. **Documentos, OCR e IA:** fotografías de facturas y extracción asistida. Depende de compras y almacenamiento seguro. La extracción debe ser revisable antes de afectar datos u operaciones.
11. **Impresión y lectores:** recibos e interoperabilidad con lectores de códigos. Los lectores USB tipo teclado pueden funcionar desde la interfaz; impresoras/cajones requieren validar el mecanismo de comunicación por navegador o componente local.
12. **Informes, auditoría y configuración:** reportes dependen de definiciones consistentes en los módulos fuente; auditoría debe cubrir operaciones sensibles; configuración pertenece a cada negocio con permisos.
13. **Suscripciones y administración SaaS:** administración comercial posterior. El aislamiento multiempresa sí es requisito de primera versión, aunque planes, cobros y administración de suscripciones queden para etapa posterior.

## Implicaciones de diseño

- Todos los registros de negocio deben quedar asociados al tenant/empresa y las relaciones entre registros deben validar que pertenezcan al mismo tenant.
- El backend debe derivar o verificar el contexto de empresa desde la identidad y membresía autenticadas; un identificador enviado por el cliente nunca basta para autorizar.
- Los cambios de inventario, dinero, deuda y auditoría deben ser consistentes y trazables.
- Una operación offline es provisional hasta recibir y persistir el resultado del backend. La idempotencia debe evitar duplicar ventas, pagos o movimientos tras reintentos.
- La confirmación de la venta, la aplicación del pago y la aplicación del movimiento de inventario se representan separadamente cuando sus resultados difieren.
- La operación offline no queda limitada por cupos asignados a una caja. Si las ventas consolidadas exceden las existencias centrales, se conserva el hecho de venta y se registra el efecto de inventario en el estado que determine la política aprobada; no se crea stock ficticio ni se altera el historial silenciosamente.
- El orden de módulos debe respetar dependencias: identidad/tenant y autorización, catálogo/unidades, movimientos/recepción, compras, lotes, precios, ventas/caja, crédito, documentos/OCR e informes.

## Documentos relacionados

- [Reglas del negocio](reglas-del-negocio.md)
- [Seguridad multiempresa](seguridad-multiempresa.md)
- [Tecnologías pendientes](tecnologias-pendientes.md)
- [Plan principal](../arquitectura-y-plan.md)
- [Arquitectura offline](arquitectura-offline.md)
- [Protocolo de sincronización](protocolo-sincronizacion.md)
- [Cajas, ventas y consistencia](cajas-ventas-consistencia.md)
- [Conciliación de inventario](conciliacion-inventario.md)
- [Plan de pruebas offline](../plan-de-pruebas-offline.md)
