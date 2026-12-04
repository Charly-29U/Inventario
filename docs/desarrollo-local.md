# Desarrollo local

## Requisitos verificados al preparar el esqueleto

- Node.js 24.13.0 / npm 11.6.2.
- Java 25.0.2 / Maven 3.9.9.
- Docker 29.6.2 / Compose 5.3.1.
- Next.js 16.4.3, TypeScript y React definidos en `frontend/package.json`.
- Spring Boot 4.1.2 y Java 25 definidos en `backend/pom.xml`.

Next.js documenta Node.js 20.9 como mínimo. Spring Boot 4.1.2 admite Java 17 a 27 y Maven 3.6.3 o superior. Node.js, npm, Java, Maven y Docker/Compose CLI estaban disponibles; Docker Engine no estaba activo y PostgreSQL local no estaba instalado.

## Disponibilidad de PostgreSQL

`docker compose config` valida la configuración. Docker CLI está instalado, pero Docker Engine no estaba activo durante esta fase. Tampoco se encontraron `psql`, `pg_ctl` ni un servicio PostgreSQL local; por ello no se pudo iniciar una base ni probar una conexión real.

La opción prevista sigue siendo iniciar Docker Desktop y después usar Compose.

Alternativa local, pendiente de autorización y no ejecutada:

1. Usar o instalar PostgreSQL con el procedimiento que autorice el usuario e iniciar el servicio en Windows.
2. En pgAdmin, crear una base local `inventario` y un usuario de desarrollo con permiso sobre esa base; usar una contraseña solo local.
3. Definir `DATABASE_URL=jdbc:postgresql://localhost:5432/inventario`, `DATABASE_USERNAME` y `DATABASE_PASSWORD` en la terminal (ver ejemplo de Backend).
4. Iniciar el backend con `mvn -f backend/pom.xml spring-boot:run`; Flyway conectará a esa instancia.

No se instaló ni configuró PostgreSQL local. No se cambia a esa alternativa sin autorización expresa.

## Configuración local

### PostgreSQL

Desde la raíz del proyecto:

```powershell
docker compose -f development/docker-compose.yml config
docker compose -f development/docker-compose.yml up -d
docker compose -f development/docker-compose.yml ps
```

Compose crea una base local `inventario` y un volumen persistente `inventario-postgres-data`. La contraseña del Compose es ficticia para desarrollo local. No guardar credenciales reales en documentos ni repositorio.

### Backend

La configuración por defecto coincide con Compose. Para cambiarla, definir variables de entorno antes de ejecutar Maven:

```powershell
$env:DATABASE_URL = 'jdbc:postgresql://localhost:5432/inventario'
$env:DATABASE_USERNAME = 'inventario_dev'
$env:DATABASE_PASSWORD = 'inventario_dev'
$env:FRONTEND_ORIGIN = 'http://localhost:3000'
mvn -f backend/pom.xml spring-boot:run
```

El backend escucha en `http://localhost:8080`. CORS permite únicamente el origen configurado en `FRONTEND_ORIGIN`, cuyo valor por defecto es `http://localhost:3000`.

`backend/.env.example` enumera valores ficticios; Spring Boot no carga automáticamente ese archivo. Configurar las variables en el entorno de la terminal o en un gestor local apropiado.

### Frontend

En una terminal aparte, desde la raíz:

```powershell
Copy-Item frontend/.env.example frontend/.env.local
npm --prefix frontend run dev
```

Abrir `http://localhost:3000`. `NEXT_PUBLIC_API_URL` apunta al backend y solo configura el enlace de comprobación de la página inicial; todavía no hay integración con operaciones funcionales.

## Comprobaciones

```powershell
docker compose -f development/docker-compose.yml config
mvn -f backend/pom.xml test
mvn -f backend/pom.xml package
npm --prefix frontend run lint
npm --prefix frontend run build
Invoke-RestMethod http://localhost:8080/api/health
```

La ruta de estado devuelve HTTP 200 y JSON con `status: ok`. La prueba del endpoint ejecuta la aplicación Spring completa con Flyway desactivado solo para el test; no valida acceso a la base de datos. La validación de PostgreSQL y el arranque con Flyway requieren Docker Engine activo y siguen pendientes.

Detener PostgreSQL al terminar (conserva el volumen de datos local):

```powershell
docker compose -f development/docker-compose.yml down
```

## Límites de esta fase

No se crean tablas de negocio ni migraciones SQL. Flyway está en el classpath y lee `backend/src/main/resources/db/migration/`, que permanece vacío. No hay autenticación, usuarios, productos, tenant context ni permisos implementados. No utilizar este esqueleto para exponer datos reales.


## Resultado de las comprobaciones de esta fase

Revisión realizada el 27 de octubre de 2026:

- `docker compose ... config`: válido.
- `docker compose up`: no ejecutado; Docker Engine no estaba disponible.
- `mvn -f backend/pom.xml test`: 2 pruebas pasaron. El test usa `spring.flyway.enabled=false` para no depender de PostgreSQL; por tanto, no prueba la conexión a la base.
- `mvn -f backend/pom.xml package -DskipTests`: BUILD SUCCESS.
- `npm run lint`: pasó desde `frontend/` (exit code 0).
- `npm run build`: pasó (exit code 0), compiló TypeScript y generó las rutas estáticas.
- La configuración/conexión real de PostgreSQL, la ejecución de Flyway y el arranque normal con la base habilitada quedan sin verificar hasta que Docker Engine esté activo.



