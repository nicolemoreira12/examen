# Guía de Pruebas con Postman - API REST Examen

## Configuración Base
- **Base URL**: `http://localhost:3001` (o el puerto que configuraste)
- **Content-Type**: `application/json`

---

## 1. USUARIO - Endpoints CRUD

### POST /usuario - Crear Usuario
```http
POST http://localhost:3001/usuario
Content-Type: application/json

{
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "direccion": "Av. Principal 123"
}
```

**Validaciones**:
- `nombre`: string, requerido, mínimo 3 caracteres
- `email`: email válido, requerido, único
- `direccion`: string, requerido

**Respuesta exitosa (201)**:
```json
{
  "id": "uuid-generado",
  "nombre": "Juan Pérez",
  "email": "juan@example.com",
  "direccion": "Av. Principal 123"
}
```

### GET /usuario - Listar Usuarios
```http
GET http://localhost:3001/usuario
```

**Respuesta exitosa (200)**: Array de usuarios con sus compras relacionadas

### GET /usuario/:id - Obtener Usuario por ID
```http
GET http://localhost:3001/usuario/{uuid}
```

**Respuesta exitosa (200)**: Usuario con compras y productos relacionados

**Error (404)**: Si el usuario no existe

### PUT /usuario/:id - Actualizar Usuario
```http
PUT http://localhost:3001/usuario/{uuid}
Content-Type: application/json

{
  "nombre": "Juan Carlos Pérez",
  "direccion": "Av. Secundaria 456"
}
```

**Nota**: Todos los campos son opcionales en update

### DELETE /usuario/:id - Eliminar Usuario
```http
DELETE http://localhost:3001/usuario/{uuid}
```

**Respuesta exitosa (204)**: Sin contenido

---

## 2. PRODUCTO - Endpoints CRUD

### POST /producto - Crear Producto
```http
POST http://localhost:3001/producto
Content-Type: application/json

{
  "nombre": "Laptop HP",
  "descripcion": "Laptop HP Core i7, 16GB RAM, 512GB SSD",
  "precio": 1200.50,
  "categoria": "Tecnología"
}
```

**Validaciones**:
- `nombre`: string, requerido, mínimo 3 caracteres
- `descripcion`: string, requerido
- `precio`: número positivo, requerido
- `categoria`: string, requerido

### GET /producto - Listar Productos
```http
GET http://localhost:3001/producto
```

**Con filtro por categoría**:
```http
GET http://localhost:3001/producto?categoria=Tecnología
```

### GET /producto/:id - Obtener Producto por ID
```http
GET http://localhost:3001/producto/{uuid}
```

### PUT /producto/:id - Actualizar Producto
```http
PUT http://localhost:3001/producto/{uuid}
Content-Type: application/json

{
  "precio": 1100.00,
  "descripcion": "Laptop HP Core i7, 16GB RAM, 512GB SSD - OFERTA"
}
```

### DELETE /producto/:id - Eliminar Producto
```http
DELETE http://localhost:3001/producto/{uuid}
```

---

## 3. COMPRA - Endpoints CRUD + Especializados

### POST /compra - Crear Compra (básico)
```http
POST http://localhost:3001/compra
Content-Type: application/json

{
  "usuarioId": "{uuid-usuario}",
  "productoId": "{uuid-producto}",
  "cantidad": 2
}
```

**Validaciones**:
- `usuarioId`: UUID válido, requerido
- `productoId`: UUID válido, requerido
- `cantidad`: entero >= 1, requerido

**Nota**: El total se calcula automáticamente (precio × cantidad)

### GET /compra - Listar Compras
```http
GET http://localhost:3001/compra
```

### GET /compra/:id - Obtener Compra por ID
```http
GET http://localhost:3001/compra/{uuid}
```

### PUT /compra/:id - Actualizar Compra
```http
PUT http://localhost:3001/compra/{uuid}
Content-Type: application/json

{
  "cantidad": 3
}
```

**Nota**: El total se recalcula automáticamente

### DELETE /compra/:id - Eliminar Compra
```http
DELETE http://localhost:3001/compra/{uuid}
```

---

## 4. ENDPOINTS ESPECIALIZADOS (Lógica de Dominio)

### POST /compra/realizar - Realizar Compra con Resumen
**Endpoint especializado que calcula el total y devuelve un resumen detallado**

```http
POST http://localhost:3001/compra/realizar
Content-Type: application/json

{
  "usuarioId": "{uuid-usuario}",
  "productoId": "{uuid-producto}",
  "cantidad": 2
}
```

**Respuesta exitosa (201)**:
```json
{
  "compra": {
    "id": "uuid-compra",
    "usuario": {...},
    "producto": {...},
    "cantidad": 2,
    "total": 2401.00,
    "fecha": "2025-11-25T23:45:00.000Z"
  },
  "mensaje": "Compra realizada exitosamente",
  "resumen": {
    "productoNombre": "Laptop HP",
    "cantidad": 2,
    "precioUnitario": 1200.50,
    "totalPagado": 2401.00
  }
}
```

### GET /compra/usuario/:usuarioId - Historial de Compras por Usuario
```http
GET http://localhost:3001/compra/usuario/{uuid-usuario}
```

**Respuesta**: Lista de compras del usuario ordenadas por fecha (más recientes primero)

### GET /compra/usuario/:usuarioId/total-gastado - Total Gastado por Usuario
**Endpoint especializado que calcula estadísticas de compras**

```http
GET http://localhost:3001/compra/usuario/{uuid-usuario}/total-gastado
```

**Respuesta exitosa (200)**:
```json
{
  "usuarioId": "uuid-usuario",
  "nombreUsuario": "Juan Pérez",
  "totalGastado": 5430.75,
  "numeroCompras": 4
}
```

---

## Flujo de Prueba Completo en Postman

### 1. Crear Usuario
```json
POST /usuario
{
  "nombre": "María González",
  "email": "maria@example.com",
  "direccion": "Calle Principal 789"
}
```
→ Guardar el `id` devuelto como `{{usuarioId}}`

### 2. Crear Productos
```json
POST /producto
{
  "nombre": "Mouse Gamer",
  "descripcion": "Mouse inalámbrico RGB",
  "precio": 45.99,
  "categoria": "Tecnología"
}
```
→ Guardar el `id` como `{{productoId1}}`

```json
POST /producto
{
  "nombre": "Teclado Mecánico",
  "descripcion": "Teclado mecánico retroiluminado",
  "precio": 89.99,
  "categoria": "Tecnología"
}
```
→ Guardar el `id` como `{{productoId2}}`

### 3. Realizar Compras
```json
POST /compra/realizar
{
  "usuarioId": "{{usuarioId}}",
  "productoId": "{{productoId1}}",
  "cantidad": 2
}
```

```json
POST /compra/realizar
{
  "usuarioId": "{{usuarioId}}",
  "productoId": "{{productoId2}}",
  "cantidad": 1
}
```

### 4. Consultar Historial y Total
```http
GET /compra/usuario/{{usuarioId}}
GET /compra/usuario/{{usuarioId}}/total-gastado
```

### 5. Filtrar Productos por Categoría
```http
GET /producto?categoria=Tecnología
```

### 6. Actualizar y Eliminar
```json
PUT /usuario/{{usuarioId}}
{
  "direccion": "Nueva Dirección 456"
}

PUT /producto/{{productoId1}}
{
  "precio": 39.99
}

DELETE /compra/{compraId}
```

---

## Manejo de Errores

### 400 Bad Request - Validación fallida
```json
{
  "statusCode": 400,
  "message": [
    "El nombre debe tener al menos 3 caracteres",
    "El email debe ser un email válido"
  ],
  "error": "Bad Request"
}
```

### 404 Not Found - Recurso no encontrado
```json
{
  "statusCode": 404,
  "message": "Usuario con ID abc-123 no encontrado",
  "error": "Not Found"
}
```

### 409 Conflict - Email duplicado
```json
{
  "statusCode": 409,
  "message": "El email ya está registrado",
  "error": "Conflict"
}
```

---

## Variables de Entorno en Postman

Crea las siguientes variables en Postman para facilitar las pruebas:

- `baseUrl`: `http://localhost:3001`
- `usuarioId`: (se actualiza después de crear usuario)
- `productoId1`: (se actualiza después de crear producto 1)
- `productoId2`: (se actualiza después de crear producto 2)
- `compraId`: (se actualiza después de crear compra)

---

## Resumen de Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| **USUARIO** |
| POST | `/usuario` | Crear usuario |
| GET | `/usuario` | Listar usuarios |
| GET | `/usuario/:id` | Obtener usuario |
| PUT | `/usuario/:id` | Actualizar usuario |
| DELETE | `/usuario/:id` | Eliminar usuario |
| **PRODUCTO** |
| POST | `/producto` | Crear producto |
| GET | `/producto` | Listar productos |
| GET | `/producto?categoria=X` | Filtrar por categoría |
| GET | `/producto/:id` | Obtener producto |
| PUT | `/producto/:id` | Actualizar producto |
| DELETE | `/producto/:id` | Eliminar producto |
| **COMPRA** |
| POST | `/compra` | Crear compra |
| GET | `/compra` | Listar compras |
| GET | `/compra/:id` | Obtener compra |
| PUT | `/compra/:id` | Actualizar compra |
| DELETE | `/compra/:id` | Eliminar compra |
| **ESPECIALIZADOS** |
| POST | `/compra/realizar` | Realizar compra con resumen |
| GET | `/compra/usuario/:id` | Historial por usuario |
| GET | `/compra/usuario/:id/total-gastado` | Estadísticas usuario |
