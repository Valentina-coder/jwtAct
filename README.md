### Objetivo
Guía paso a paso (lista de instrucciones) para recrear y ejecutar este proyecto NestJS completo con todas sus funcionalidades y tests, más un documento listo para copiar/pegar.

---

### 1) Prerrequisitos
- Node.js 18+ (recomendado LTS) y npm 9+.
- MySQL en tu máquina. El proyecto está pensado para XAMPP usando el puerto 3307, pero puedes usar 3306 u otro.
- Opcional: Postman o cURL para probar la API; navegador para Swagger.

---

### 2) Clonar el proyecto y entrar al directorio
```bash
# Clona tu repo (ajusta la URL si es diferente)
git clone <URL_DEL_REPOSITORIO>
cd api_productos
```

---

### 3) Instalar dependencias
```bash
npm install
```
Esto instalará NestJS, TypeORM, class-validator, Jest, etc.

---

### 4) Configurar variables de entorno (.env)
1. Crea un archivo `.env` en la raíz del proyecto (si no existe) con contenido como:
```ini
# Tipo de base de datos
DB_TYPE=mysql

# Host y puerto de MySQL
DB_HOST=127.0.0.1
DB_PORT=3307  # usa 3306 si tu MySQL corre en el puerto por defecto

# Credenciales
DB_USERNAME=root
DB_PASSWORD=

# Base de datos a usar
DB_NAME=test

# (Opcional) URL de conexión
DATABASE_URL=mysql://root:@127.0.0.1:3307/api_productos

# Entorno de ejecución
NODE_ENV=development
```
2. Ajusta `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` según tu instalación local.
3. Si usas XAMPP por defecto: usuario `root` sin contraseña, puerto 3306 o 3307, y puedes crear una DB `test` o el nombre que prefieras.

El proyecto usa `ConfigModule.forRoot({ isGlobal: true })` y `TypeOrmModule.forRoot({ ... })`, por lo que estas variables en `.env` son leídas automáticamente.

---

### 5) Crear la base de datos en MySQL
Crea la base de datos indicada en `DB_NAME` (por defecto `test`). Por ejemplo, desde consola:
```sql
CREATE DATABASE IF NOT EXISTS test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Nota: TypeORM está configurado con `synchronize: true` en desarrollo, por lo que las tablas se crearán/actualizarán automáticamente a partir de las entidades.

---

### 6) Conocer la arquitectura (resumen)
- Bootstrap: `src/main.ts` define prefijo global `api/v1`, validación global con `ValidationPipe`, y Swagger en `/docs`.
- Módulos:
    - `AppModule` configura `ConfigModule` y `TypeOrmModule` (MySQL) y registra `ProductosModule`.
    - `ProductosModule` expone `ProductosController` y `ProductosService`, con la entidad `Producto`.
- Entidad principal: `src/productos/entities/producto.entity.ts` con columnas típicas (nombre, descripcion, precio, stock, categoria, activo, createdAt, updatedAt, deletedAt [soft delete]).
- DTOs: `CreateProductoDto` y `UpdateProductoDto` con validaciones `class-validator`.
- Tests: unitarios y e2e con Jest/Supertest.

---

### 7) Ejecutar la aplicación
- Desarrollo (watch):
```bash
npm run start:dev
```
- Desarrollo simple:
```bash
npm run start
```
- Producción (compilado a dist):
```bash
npm run build
npm run start:prod
```
- Puerto por defecto: `3000` (configurable con variable de entorno `PORT`).
- URLs importantes:
    - App: `http://localhost:3000`
    - Prefijo global: `http://localhost:3000/api/v1`
    - Swagger UI: `http://localhost:3000/docs`

Verás en consola algo como:
```
Aplicación corriendo en: http://localhost:3000
Swagger UI:           http://localhost:3000/docs
```

---

### 8) Endpoints disponibles (Productos)
Base: `http://localhost:3000/api/v1/productos`

Campos del producto (DTO):
- `nombre`: string, requerido, max 100.
- `descripcion`: string, opcional.
- `precio`: number, requerido, >= 0.
- `stock`: number, opcional, >= 0.
- `categoria`: string, opcional, max 50.
- `activo`: boolean, opcional.

Importante: La validación global está activa con `transform: true`, pero como los DTOs no usan `@Type(() => Number)`, envía números como números en JSON (no como strings) para evitar errores de validación de `IsNumber`.

- Crear producto (POST `/api/v1/productos`)
```bash
curl -X POST http://localhost:3000/api/v1/productos \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Teclado mecánico",
    "descripcion": "Switches azules",
    "precio": 65.99,
    "stock": 10,
    "categoria": "perifericos",
    "activo": true
  }'
```
Respuesta 201 (ejemplo):
```json
{
  "id": 1,
  "nombre": "Teclado mecánico",
  "descripcion": "Switches azules",
  "precio": 65.99,
  "stock": 10,
  "categoria": "perifericos",
  "activo": true,
  "createdAt": "2025-10-27T00:30:00.000Z",
  "updatedAt": "2025-10-27T00:30:00.000Z",
  "deletedAt": null
}
```

- Listar todos (GET `/api/v1/productos`)
```bash
curl http://localhost:3000/api/v1/productos
```

- Obtener por id (GET `/api/v1/productos/:id`)
```bash
curl http://localhost:3000/api/v1/productos/1
```
Si no existe, devuelve 404 y mensaje `Producto con ID <id> no encontrado`.

- Actualizar parcial (PATCH `/api/v1/productos/:id`)
```bash
curl -X PATCH http://localhost:3000/api/v1/productos/1 \
  -H "Content-Type: application/json" \
  -d '{ "precio": 59.99, "stock": 15 }'
```

- Borrar (soft delete) (DELETE `/api/v1/productos/:id`)
```bash
curl -X DELETE http://localhost:3000/api/v1/productos/1 -i
```
Respuesta esperada: `204 No Content`.

Sugerencia: También puedes probar todos los endpoints desde Swagger UI (`/docs`) con schemas generados automáticamente por Nest/Swagger.

---

### 9) Tests: ejecutar y comprender
Scripts disponibles en `package.json`:
- Unit tests:
```bash
npm run test
```
- Unit tests en watch:
```bash
npm run test:watch
```
- Cobertura:
```bash
npm run test:cov
```
- E2E tests:
```bash
npm run test:e2e
```

Detalles:
- Config Jest unit: en `package.json` (rootDir `src`, `testRegex: .*\.spec\.ts$`).
- Config Jest e2e: `test/jest-e2e.json` (testRegex `.e2e-spec.ts$`).
- E2E incluido: `test/app.e2e-spec.ts` solo prueba el endpoint raíz `GET /api/v1` que responde "Hello World!" usando `AppController` y `AppService` (no levanta DB en e2e). No hay e2e sobre productos; puedes agregarlos si lo deseas.

---

### 10) Datos técnicos clave del código
- `src/app.module.ts`:
    - `ConfigModule.forRoot({ isGlobal: true })`.
    - `TypeOrmModule.forRoot({ type: 'mysql', host, port, username, password, database, autoLoadEntities: true, synchronize: true })`.
    - Importa `ProductosModule`.
- `src/main.ts`:
    - Prefijo global `api/v1`.
    - `ValidationPipe` global con `whitelist`, `forbidNonWhitelisted`, `transform`.
    - Swagger en ruta `/docs` con título "API Productos".
- `src/productos/entities/producto.entity.ts`:
    - Tabla `productos` con columnas `id`, `nombre`, `descripcion`, `precio (decimal)`, `stock`, `categoria`, `activo`, timestamps y `deletedAt` para soft delete.
- `src/productos/productos.service.ts`:
    - CRUD usando `Repository<Producto>`: `create`, `findAll`, `findOne`, `update`, `remove` (softDelete).
- `src/productos/productos.controller.ts`:
    - Rutas REST: POST, GET (lista), GET/:id, PATCH/:id, DELETE/:id. Respuestas: 201 para create, 204 para delete.

---

### 11) Cómo recrear el proyecto desde cero (si quisieras re-generarlo con Nest CLI)
Si quisieras iniciar un proyecto nuevo con la misma estructura, puedes:
```bash
# 1. Crear app Nest
npm i -g @nestjs/cli
nest new api_productos
cd api_productos

# 2. Instalar dependencias adicionales
npm i @nestjs/config @nestjs/typeorm typeorm mysql2 @nestjs/swagger swagger-ui-express class-validator class-transformer
npm i -D @nestjs/testing supertest ts-jest @types/supertest

# 3. Crear módulo de productos
nest g resource productos --no-spec  # o con spec si quieres tests

# 4. Añadir entity Producto y DTOs siguiendo el código del repo actual
# 5. Configurar TypeORM y ConfigModule en AppModule
# 6. Añadir ValidationPipe global y Swagger en main.ts
# 7. Crear .env y configurar DB
# 8. Ejecutar y probar como en los pasos anteriores
```

---

### 12) Problemas comunes y solución
- No conecta a MySQL:
    - Verifica host/puerto/credenciales en `.env`.
    - Asegúrate de que el servicio MySQL esté iniciado.
    - En XAMPP, revisa si el puerto es 3306 o 3307.
- Error de autenticación (`ER_NOT_SUPPORTED_AUTH_MODE`):
    - Ajusta el método de autenticación del usuario MySQL o actualiza MySQL/driver.
- Validación de tipos (400 Bad Request):
    - Envía números como números (no strings) para `precio` y `stock`.
    - No envíes propiedades no definidas en los DTOs (por `whitelist`/`forbidNonWhitelisted`).
- `synchronize: true` en producción:
    - Usa `synchronize: false` en producción y migra con TypeORM migrations (no configuradas en este proyecto por ahora).

---

### 13) Checklist rápido (TL;DR)
1. `npm install`
2. Crear `.env` con tu configuración MySQL
3. Crear DB `test` (o la que definas en `DB_NAME`)
4. `npm run start:dev`
5. Probar en `http://localhost:3000/docs` y con cURL
6. Correr tests: `npm run test` y `npm run test:e2e`

---

### 14) Documento listo para copiar (README sugerido)

```markdown
### API Productos — Guía de instalación y uso

#### Prerrequisitos
- Node 18+ y npm 9+
- MySQL (XAMPP u otro)

#### Instalación
```bash
npm install
```

#### Configuración de entorno
Crea `.env`:
```ini
DB_TYPE=mysql
DB_HOST=127.0.0.1
DB_PORT=3307
DB_USERNAME=root
DB_PASSWORD=
DB_NAME=test
NODE_ENV=development
```
Crea la base de datos:
```sql
CREATE DATABASE IF NOT EXISTS test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### Ejecutar
```bash
npm run start:dev
```
- Base: `http://localhost:3000`
- API: `http://localhost:3000/api/v1`
- Swagger: `http://localhost:3000/docs`

#### Endpoints principales
- POST `/api/v1/productos`
- GET `/api/v1/productos`
- GET `/api/v1/productos/:id`
- PATCH `/api/v1/productos/:id`
- DELETE `/api/v1/productos/:id`

Ejemplo creación:
```bash
curl -X POST http://localhost:3000/api/v1/productos \
  -H "Content-Type: application/json" \
  -d '{ "nombre":"Ejemplo", "precio": 10.5 }'
```

#### Tests
```bash
npm run test       # unit
npm run test:e2e   # e2e
npm run test:cov   # cobertura
```

#### Notas
- `synchronize: true` solo en desarrollo.
- Envía números como números en JSON.
```
