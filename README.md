# Inventario SaaS

Esqueleto técnico local para un SaaS multiempresa de inventario. La aplicación web usa Next.js y TypeScript; el backend independiente usa Java 25 y Spring Boot 4.1.2, se comunica mediante REST y está preparado para PostgreSQL y Flyway.

Esta fase solo incluye la página de estado del frontend, `GET /api/health`, configuración local de PostgreSQL y una prueba automatizada del endpoint. No hay módulos de negocio, autenticación, tablas de negocio ni controles efectivos de aislamiento multiempresa.

## Requisitos locales

- Node.js 24.13.0 y npm 11.6.2 (Next.js requiere Node.js 20.9 o posterior).
- Java 25 y Maven 3.9.9.
- Docker con Docker Compose 5.3.1 para PostgreSQL local.

## Preparación y ejecución

Docker CLI está instalado, pero Docker Engine no estaba activo durante la validación. Inicia Docker Desktop antes del comando Compose. Consulta [la guía de desarrollo local](docs/desarrollo-local.md) para los comandos, pruebas y alternativas pendientes de autorización.

Resumen de inicio, desde la raíz del proyecto:

1. Iniciar PostgreSQL: `docker compose -f development/docker-compose.yml up -d`
2. Iniciar backend: `mvn -f backend/pom.xml spring-boot:run`
3. Iniciar frontend en otra terminal: `npm --prefix frontend run dev`
4. Verificar backend: `Invoke-RestMethod http://localhost:8080/api/health`

## Seguridad y alcance

Las credenciales de Compose son ficticias y exclusivamente locales. No reutilizarlas fuera del entorno de desarrollo. La API de estado no autentica usuarios ni autoriza acceso a datos. Antes de crear tablas de negocio hay que decidir el mecanismo de autenticación y el aislamiento multiempresa de PostgreSQL. El backend deberá aplicar autorización; no se debe confiar en un `tenant_id` enviado libremente por el cliente.

Productos será el primer módulo funcional y requiere autorización expresa para iniciar su implementación.

