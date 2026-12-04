# Arquitectura del modo offline

**Estado:** diseño documental. No hay almacenamiento local offline, Service Worker, Tauri, SQLite ni sincronización implementados.

## Decisiones aprobadas

- La web se construye con Next.js y TypeScript; el backend independiente usa Java y Spring Boot con API REST.
- PostgreSQL administrado mediante Supabase es la base central aprobada. Esta decisión no elige Supabase Auth, Storage u otros servicios.
- Spring Boot es la autoridad para autenticar, autorizar, validar reglas y persistir el estado central. El cliente no se conecta directamente a PostgreSQL.
- La futura aplicación Windows se evaluará con Tauri. Web y Windows compartirán el contrato y protocolo de sincronización.
- Las cajas pueden registrar ventas offline sin cupos exclusivos de stock. Una venta offline no está confirmada por el servidor hasta que el cliente persista el acuse correspondiente.
- Diferencias entre ventas y existencias centrales requieren identificación y resolución trazable; no se borran ni alteran silenciosamente ventas realizadas.

## Arquitectura web propuesta

- **IndexedDB:** persistencia local de datos seleccionados, ventas locales y cola de operaciones. La venta, sus líneas y la operación pendiente se escriben coherentemente. La interfaz solo confirma que una venta quedó guardada localmente después de la confirmación de la transacción de almacenamiento.
- **Service Worker:** caché limitada a recursos de aplicación seleccionados para permitir apertura tras una carga previa. No garantiza que todas las rutas, datos ni acciones estén disponibles offline.
- **Sincronizador:** intenta procesar la cola al abrir o reanudar la aplicación, al recuperar conectividad y mientras el navegador permita la ejecución. Debe recuperarse al reiniciar la página aunque no haya soporte de sincronización de fondo.
- **Separación local:** datos y colas se particionan por empresa y contexto de usuario. El identificador local no concede autorización.

La ejecución en segundo plano, suspensión de pestañas, cuotas y políticas de almacenamiento dependen del navegador y del sistema operativo. El sistema debe manejar almacenamiento agotado o evicto y comunicar cuando no pudo persistir una venta.

## Arquitectura Windows propuesta

En una fase futura, Tauri podría usar SQLite para datos locales y cola duradera. El adaptador local será distinto del de IndexedDB, pero respetará los mismos estados, reglas de dependencia y contrato. Deben definirse aparte el cifrado, respaldo, migración local y recuperación ante pérdida de dispositivo.

## Backend y datos centrales

Los clientes web y Windows envían operaciones autenticadas a Spring Boot. El backend vuelve a verificar identidad, membresía, permisos, pertenencia de entidades y reglas vigentes. PostgreSQL mediante Supabase es la persistencia central; no se exponen credenciales administrativas al cliente. RLS puede evaluarse como defensa adicional, pero no sustituye la autorización del backend.

## Compartir reglas entre TypeScript y Java

La lógica cliente mejora la experiencia, pero no es fuente definitiva. El contrato de API y sus versiones describen operaciones, campos, estados y resultados. Una batería común de casos de conformidad verifica que web, futuro cliente Windows y backend interpreten igual el protocolo. El servidor conserva la decisión final.

## Alcance por tipo de trabajo

- Lecturas: solo datos descargados previamente, marcados como potencialmente desactualizados.
- Borradores: pueden prepararse localmente; no son transacciones centrales.
- Ventas: pueden registrarse localmente sin cupos por caja y quedan pendientes. La confirmación comercial, el pago y el movimiento de inventario tienen estados diferenciables.
- Productos, precios, compras, recepción, clientes y proveedores: cada escritura offline requiere las reglas, permisos, conflictos y efectos específicos del módulo antes de habilitarla.
- Informes: solo se pueden ofrecer como aproximaciones locales si se indica qué datos incluyen y su antigüedad.
- Usuarios, roles y permisos: el cliente no puede otorgar o ampliar permisos sin validación central.

## Dependencias y límites

La identidad/membresía y el aislamiento multiempresa preceden a cualquier cola de operaciones comerciales. Productos y unidades soportan ventas y compras; inventario y recepción dan el contexto de existencias; ventas dependen de catálogo, precios, unidades y reglas de caja. La capacidad offline no elimina estas dependencias.

Consultar [protocolo de sincronización](protocolo-sincronizacion.md), [cajas y consistencia](cajas-ventas-consistencia.md), [conciliación](conciliacion-inventario.md) y [seguridad multiempresa](seguridad-multiempresa.md).

