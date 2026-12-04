# Plan del SaaS de inventario

## Alcance de esta etapa

El esqueleto técnico de frontend y backend está inicializado para desarrollo local. Solo contiene una página de estado, un endpoint de salud, configuración de PostgreSQL/Flyway y pruebas de infraestructura; los módulos de negocio todavía no están implementados.

## Arquitectura prevista

- **Frontend independiente:** Next.js con TypeScript. La interfaz consumirá una API REST del backend; la autorización no depende de la interfaz.
- **Backend independiente:** Java con Spring Boot, organizado como monolito modular. Será responsable de reglas de negocio, autorización y acceso a datos.
- **Base de datos:** PostgreSQL, con cambios futuros gestionados mediante migraciones versionadas.
- **Archivos:** almacenamiento de fotografías de facturas y documentos por decidir. Se debe evitar asumir almacenamiento local o un proveedor específico antes de evaluar operación, privacidad, costos y copias de seguridad.
- **Web primero:** Tauri queda como evaluación posterior; no condiciona la primera entrega web.

La arquitectura aprobada es frontend y backend independientes, API REST y monolito modular en el backend. El SaaS es multiempresa desde la primera versión; cada negocio tendrá datos y usuarios autorizados propios. El backend debe verificar permisos y aislamiento en cada operación. El proveedor de alojamiento, autenticación, archivos y mecanismo de aislamiento en PostgreSQL siguen pendientes.

## Áreas funcionales previstas

1. Negocio, usuarios, autenticación, roles y permisos.
2. Catálogo de productos, códigos de barras, unidades y presentaciones. La prevención de duplicados por empresa es obligatoria: unicidad del código normalizado, revisión de coincidencias de nombre y validación en backend con protección de persistencia ante concurrencia.
3. Inventario: entradas, salidas, ajustes, existencias mínimas y vencimientos.
4. Compras: captura manual y adjuntos de factura; OCR e IA en una etapa posterior.
5. Precios de compra y venta, costos y márgenes.
6. Ventas y caja; integración posterior con impresoras y cajones compatibles.
7. Clientes, cuentas por cobrar, fiados, abonos, pagos y garantías cuando aplique.
8. Informes y estadísticas.
9. SaaS multiempresa y aislamiento desde la primera versión; suscripciones y administración comercial quedan para una etapa posterior.

La lista describe alcance previsto, no funcionalidades existentes.

## Estructura actual del esqueleto

```text
Inventario/
├── .gitignore
├── README.md
├── docs/
│   ├── decisiones/
│   ├── arquitectura-y-plan.md
│   ├── desarrollo-local.md
│   └── plan-de-pruebas-y-desarrollo.md
├── development/docker-compose.yml
├── frontend/
│   ├── public/
│   ├── src/app/                   # Página de estado solamente
│   ├── src/components/            # Preparada para futuros componentes
│   ├── src/lib/                   # Preparada para utilidades futuras
│   ├── tests/                     # Reservada para futuras pruebas de interfaz
│   ├── .env.example
│   └── package.json
└── backend/
    ├── src/main/java/com/inventario/
    │   ├── config/                # CORS local
    │   └── health/                # GET /api/health
    ├── src/main/resources/
    │   └── db/migration/          # Vacía; Flyway preparado
    ├── src/test/java/com/inventario/
    ├── .env.example
    └── pom.xml
```

El esqueleto contiene únicamente infraestructura técnica y comprobación de salud. No hay autenticación, entidades/tablas de negocio, módulo Productos ni lógica de inventario, compras, ventas o clientes. Los detalles de ejecución están en `docs/desarrollo-local.md`.
## Dependencias y límites

- Productos y unidades son base para compras, ventas e inventario. Las búsquedas de duplicados de productos se limitan a la empresa autorizada; el código de barras es único dentro de cada empresa y puede repetirse entre empresas.
- Cada movimiento de inventario debe poder relacionarse con su origen (compra, venta, ajuste u otro) y conservar trazabilidad; el modelo concreto queda pendiente.
- Compras alimentan costos y existencias; ventas consumen existencias y alimentan caja y saldos de clientes.
- Cuentas por cobrar dependen de clientes y ventas; abonos requieren historial auditable.
- Vencimientos dependen del seguimiento de lotes o partidas, cuya granularidad debe decidirse.
- OCR depende de la captura y almacenamiento de documentos, además de una política de validación humana y manejo de errores.
- Informes dependen de datos y definiciones consistentes en los módulos anteriores.
- Multiempresa está aprobado desde la primera versión. El mecanismo de aislamiento (fila, esquema o base), autenticación y proveedor siguen pendientes y deben definirse antes del diseño de persistencia.

## Inicialización técnica y ejecución local

El frontend y backend se inicializaron con las versiones provisionales descritas en [tecnologías pendientes](decisiones/tecnologias-pendientes.md). Para comandos actualizados de ejecución y verificación, consultar [desarrollo local](desarrollo-local.md).

- Frontend generado con create-next-app, TypeScript, App Router y carpeta `src/`.
- Backend generado con Spring Initializr, Java 25, Maven, Spring Web MVC, JDBC, PostgreSQL, validación y Flyway.
- Base de datos local preparada mediante `development/docker-compose.yml`; ejecutar PostgreSQL está documentado en `docs/desarrollo-local.md`.

Las decisiones aprobadas y pendientes se detallan en [arquitectura aprobada](decisiones/arquitectura-aprobada.md), [reglas del negocio](decisiones/reglas-del-negocio.md), [seguridad multiempresa](decisiones/seguridad-multiempresa.md) y [tecnologías pendientes](decisiones/tecnologias-pendientes.md). Este esqueleto no implementa autenticación ni aislamiento funcional multiempresa. Definirlos antes de crear tablas de negocio. Productos continúa como primer módulo funcional y espera autorización para comenzar.




