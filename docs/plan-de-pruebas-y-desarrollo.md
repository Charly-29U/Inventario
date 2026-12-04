# Plan de desarrollo, pruebas y entorno local

## Estado

El proyecto contiene un esqueleto técnico, una página de estado del frontend y un endpoint de salud. No hay módulos comerciales, autenticación/aislamiento funcional ni modo offline implementados. Las decisiones de arquitectura offline están documentadas como diseño y requieren implementación y validación por etapas.

La configuración inspeccionada de `backend/pom.xml` fija Java 25 y Spring Boot 4.1.2. Algunas referencias previas a Java 21 están desactualizadas; confirmar versión objetivo antes de normalizar requisitos. No cambiar versiones sin autorización.

## Secuencia recomendada

Cada etapa requiere criterios aceptados, pruebas aprobadas y revisión antes de abrir la siguiente.

1. **Fundación técnica y seguridad:** entorno, contrato REST, autenticación, membresías, tenant, autorización de backend y estrategia de persistencia/migraciones. Elegir aislamiento antes del esquema comercial. PostgreSQL administrado por Supabase está aprobado; configuración concreta y credenciales quedan fuera del cliente.
2. **Productos (primer módulo funcional):** crear, buscar, editar, validar y evitar duplicados según [reglas del negocio](decisiones/reglas-del-negocio.md). Revisar criterios de aceptación siguientes.
3. **Unidades y presentaciones:** definir precisión, fracciones, conversiones y persistencia histórica antes de operaciones de inventario y venta.
4. **Inventario básico:** movimientos trazables, entradas, salidas, ajustes, consulta de saldos y mínimos; validar concurrencia y prohibición por defecto de stock negativo.
5. **Compras y recepción manual:** proveedor según reglas aprobadas, líneas, costos, recepción parcial y documentos; una compra no aumenta stock hasta recepción.
6. **Lotes y vencimientos:** decidir productos sujetos a lote, selección de salida y tratamiento de vencidos.
7. **Precios y márgenes:** definir costo, descuentos, impuestos y cálculo reproducible antes de aplicarlos a ventas.
8. **Ventas y caja online:** caja/sesiones, ventas, líneas, pagos, devoluciones, cierres y conciliación con idempotencia y pruebas concurrentes.
9. **Clientes y crédito:** cuentas por cobrar, fiados, abonos, historial y garantías según reglas aprobadas.
10. **Fundación offline:** contrato versionado, almacenamiento local, cola, estados, reintentos, idempotencia y pruebas de recuperación, sin asumir que los módulos previos operan ya offline.
11. **Offline por módulo:** habilitar operaciones aprobadas de Productos, compras, inventario, ventas/pagos y otros módulos de forma gradual; cada etapa conserva revisión y criterios propios. Ventas offline no se bloquean por cupos; discrepancias siguen el procedimiento aprobado.
12. **Documentos, OCR e IA:** captura segura y extracción asistida con revisión humana.
13. **Informes, auditoría y administración SaaS:** definir métricas, exportaciones y operación comercial sin aplazar aislamiento multiempresa.
14. **Evaluación Tauri/Windows:** SQLite, empaquetado, actualización, seguridad y periféricos; ejecutar la batería común de conformidad del protocolo.

## Criterios de aceptación de Productos

El módulo se valida solo cuando permita crear, buscar por nombre/código, editar y validar campos, formatos y límites; impida códigos normalizados duplicados dentro de una empresa y permita el mismo código en empresas distintas; y muestre coincidencias de nombre sin bloquear nombres iguales por sí solos. Las reglas oficiales están en [reglas del negocio](decisiones/reglas-del-negocio.md).

Casos automatizados requeridos:

1. Código repetido en la misma empresa, incluidos espacios normalizables: no se crea duplicado y se ofrece el existente.
2. Código igual entre empresas distintas: se permite sin exponer datos cruzados.
3. Nombres iguales con atributos distintos: se muestran como coincidencia y se permite guardar según regla aprobada.
4. Diferencias de mayúsculas/minúsculas o espacios en nombre: encontrar candidatos solo dentro del tenant.
5. Altas concurrentes con mismo código: queda un producto; el otro intento recibe conflicto recuperable.
6. Escaneo de código existente/desconocido: abre existente o inicia alta y el guardado vuelve a validar.
7. IDs o asociaciones de otra empresa no revelan ni modifican el producto.
8. Campos obligatorios, formatos y límites inválidos se rechazan al crear y editar.

## Estrategia de pruebas por etapa

- **Frontend:** pruebas unitarias de presentación y recorridos de interfaz de flujos críticos.
- **Backend:** pruebas unitarias de dominio, integración con PostgreSQL y pruebas REST/seguridad.
- **Persistencia:** migraciones revisables, aplicables desde cero y desde la versión previa en bases de prueba; restricciones e invariantes verificadas.
- **Contrato:** casos versionados de solicitud/respuesta compartidos entre TypeScript y Java.
- **Integración:** errores, autorización por rol, aislamiento, concurrencia e idempotencia.
- **Aceptación:** escenarios de negocio piloto sobre cantidades, costos, pagos, cierres y trazabilidad.
- **Modo offline:** seguir [plan de pruebas offline](plan-de-pruebas-offline.md); no avanzar de capacidades de lectura a escritura sin criterios propios.

Los criterios, herramientas, umbrales y datos de prueba se acuerdan antes de cada etapa. El plan de pruebas offline no significa que esas pruebas estén ejecutadas ni que exista la funcionalidad.

## Migraciones y datos

La ubicación prevista es `backend/src/main/resources/db/migration/` con Flyway ya seleccionado en el esqueleto. No existe aún un esquema de negocio; convenciones, semillas y estrategia de reversión siguen pendientes. Cada migración futura debe revisarse y probarse en los ciclos acordados.

## Configuración local

La guía existente está en [desarrollo local](desarrollo-local.md). `development/docker-compose.yml` contiene PostgreSQL de desarrollo; esta configuración local no cambia la decisión de usar Supabase como proveedor administrado central. No guardar secretos reales en el repositorio.

## Criterio para avanzar

Una etapa se valida cuando pasan sus escenarios de aceptación y pruebas acordados, se revisan datos y migraciones aplicables, los riesgos conocidos se resuelven o aceptan explícitamente, y las decisiones que afectan a la etapa siguiente quedan documentadas. La autorización para continuar corresponde al usuario.

