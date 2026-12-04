# Tecnologías y decisiones de entorno pendientes

La arquitectura general aprobada está en [arquitectura-aprobada.md](arquitectura-aprobada.md). Este documento conserva las decisiones que siguen abiertas; las selecciones provisionales usadas para inicializar el esqueleto aparecen al final.

| Área | Base aprobada / opciones a evaluar | Decisión pendiente y criterio |
|---|---|---|
| Frontend | Next.js + TypeScript; Node.js necesario para desarrollo/build | Versiones compatibles y política LTS al iniciar; estrategia de renderizado, autenticación del cliente y actualización segura |
| Backend | Java + Spring Boot | Versión de Java/Spring compatibles; soporte de seguridad, ciclo de soporte y dependencias |
| Build backend | Maven 3.9.9 elegido para el esqueleto | Definir política de actualización y soporte para futuras entregas |
| API | REST aprobado | OpenAPI, versionado, errores, paginación, idempotencia, autenticación y generación/validación de contrato |
| Base de datos | PostgreSQL aprobado | Versión soportada, alojamiento y estrategia de tenant (fila/esquema/base), índices, cifrado y conexiones |
| Pruebas frontend | Opciones: runner unitario como Vitest/Jest y herramienta de navegador como Playwright | Selección según Next.js, flujos y velocidad de CI; no elegidas |
| Pruebas backend | Opciones: JUnit, Spring Test y herramientas de prueba de API/contrato | Versiones y estrategia de pruebas con PostgreSQL real o contenedor; no elegidas |
| Migraciones | Flyway elegido para el esqueleto | Convenciones, reversión y datos semilla siguen pendientes; no se creó ninguna migración |
| Variables y secretos | Variables locales fuera del control de versiones; almacén seguro en despliegue | Formato local, provisión, rotación, acceso y gestión por entorno. No crear `.env` con secretos |
| Archivos | Almacenamiento de objetos privado administrado o alternativa evaluada | Proveedor, región, límites, cifrado, enlaces temporales, retención, borrado y backups. Supabase no está elegido |
| OCR e IA | Servicio gestionado o procesamiento propio | Proveedor, costo, calidad, región, uso/retención de documentos, revisión humana y fallas; ningún servicio seleccionado |
| Impresoras/cajones | Impresión del navegador, integración local o eventual puente vía Tauri | Modelos soportados, sistema operativo, protocolo, pruebas y fallback. No se promete compatibilidad aún |
| Lectores de barras | Muchos lectores USB operan como teclado; evaluar modelos y configuración | Simbologías, sufijos/teclas, campos de captura y comportamiento en navegadores/dispositivos objetivo |
| Entorno local | Aplicación web y backend separados; contenedores son una opción | Servicios, versiones, persistencia local, datos ficticios y comandos reproducibles. No hay compose creado |
| Despliegue | Proveedores por evaluar para frontend, backend y PostgreSQL | Región, disponibilidad, privacidad, costo, escalado y recuperación; ningún hosting elegido |
| Copias y recuperación | Backups automatizados y pruebas de restauración como requisito operativo | RPO/RTO, frecuencia, retención, cifrado, aislamiento de copias y procedimiento probado |
| Observabilidad | Logs estructurados, métricas y alertas como opciones | Herramientas, datos personales que se excluyen, retención y alertas de seguridad/servicio |
| Tauri | Evaluación posterior para distribución Windows | Conveniencia, actualizaciones, firma, instalador y acceso a periféricos después de validar web |

## Criterios generales

Priorizar versiones con soporte vigente, compatibilidad entre Spring/Java/Node/PostgreSQL, reproducibilidad de builds, pruebas automatizables y costos operativos claros. Verificar las versiones disponibles al momento de aprobar la implementación; esta tabla no fija versiones específicas.

## Fuera de aprobación

No se ha seleccionado Supabase ni otro proveedor para PostgreSQL, autenticación o archivos. No se han elegido framework de pruebas, herramienta de migraciones, proveedor OCR/IA, hosting, estrategia de contenedores ni dispositivos concretos.

## Selecciones provisionales del esqueleto técnico

- Next.js 16.4.3, TypeScript y React; Node.js 24.13.0 / npm 11.6.2 disponibles localmente.
- Java 25.0.2, Spring Boot 4.1.2 y Maven 3.9.9 disponibles localmente.
- PostgreSQL 17 en Docker Compose; Docker 29.6.2 y Compose 5.3.1 disponibles localmente.
- Flyway para migraciones futuras; no hay migraciones ni tablas de negocio.
- Proveedor de autenticación, hosting, almacenamiento de archivos y OCR/IA continúan sin seleccionar.

Las selecciones de versiones son una base provisional para esta fase. Antes de producción se debe revisar soporte vigente, parches y compatibilidad.

