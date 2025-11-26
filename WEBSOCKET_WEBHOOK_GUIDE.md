# Guía Completa: Flujo REST → Webhook → WebSocket → Cliente

## 📋 Resumen del Flujo

```
Cliente REST (Postman)
    ↓ POST/PUT
REST API (Usuario/Producto/Compra)
    ↓ Interceptor automático
Webhook (/webhook/notificaciones)
    ↓ Procesa y enriquece datos
WebSocket Gateway
    ↓ Emite evento 'notification'
Cliente WebSocket (Postman WS)
```

---

## 🔧 Instalación de Dependencias

Antes de comenzar, instala las dependencias necesarias:

```powershell
cd "C:\Users\HP\OneDrive\Documentos\SEXTO NIVEL\examen\examen"
npm install @nestjs/websockets @nestjs/platform-socket.io socket.io uuid
npm install --save-dev @types/socket.io
```

---

## 🚀 Paso 1: Iniciar el Servidor

```powershell
npm run start:dev
```

El servidor estará disponible en:
- REST API: `http://localhost:3001`
- WebSocket: `ws://localhost:3001`

---

## 📡 Paso 2: Conectar Cliente WebSocket en Postman

### Opción A: Usando Postman Desktop (Recomendado)

1. **Abrir una nueva pestaña WebSocket en Postman**:
   - Click en `New` → `WebSocket Request`

2. **Conectar al servidor**:
   ```
   ws://localhost:3001
   ```

3. **Click en `Connect`**

4. **Verificar conexión exitosa** - Deberías recibir:
   ```json
   {
     "message": "Conectado al servidor de notificaciones",
     "clientId": "abc123...",
     "timestamp": "2025-11-25T..."
   }
   ```

### Opción B: Cliente WebSocket Alternativo (wscat)

Si no tienes Postman Desktop, puedes usar wscat:

```powershell
npm install -g wscat
wscat -c ws://localhost:3001
```

---

## 🔥 Paso 3: Realizar Operaciones REST (Automáticamente disparan webhooks)

### 3.1 Crear Usuario (POST)

```http
POST http://localhost:3001/usuario
Content-Type: application/json

{
  "nombre": "Carlos Rodríguez",
  "email": "carlos@example.com",
  "direccion": "Calle Ficticia 123"
}
```

**Respuesta REST** (201):
```json
{
  "id": "uuid-generado",
  "nombre": "Carlos Rodríguez",
  "email": "carlos@example.com",
  "direccion": "Calle Ficticia 123"
}
```

**Notificación WebSocket recibida automáticamente**:
```json
{
  "id": "uuid-generado",
  "operation": "CREATE",
  "entityType": "USUARIO",
  "timestamp": "2025-11-25T23:45:00.000Z",
  "data": {
    "id": "uuid-generado",
    "nombre": "Carlos Rodríguez",
    "email": "carlos@example.com",
    "direccion": "Calle Ficticia 123",
    "emailDomain": "example.com"
  },
  "message": "Nuevo usuario creado exitosamente"
}
```

### 3.2 Crear Producto (POST)

```http
POST http://localhost:3001/producto
Content-Type: application/json

{
  "nombre": "Smartphone Samsung",
  "descripcion": "Galaxy S23 Ultra 256GB",
  "precio": 899.99,
  "categoria": "Tecnología"
}
```

**Notificación WebSocket**:
```json
{
  "id": "uuid-producto",
  "operation": "CREATE",
  "entityType": "PRODUCTO",
  "timestamp": "2025-11-25T23:46:00.000Z",
  "data": {
    "id": "uuid-producto",
    "nombre": "Smartphone Samsung",
    "descripcion": "Galaxy S23 Ultra 256GB",
    "precio": 899.99,
    "categoria": "Tecnología",
    "priceRange": "premium"
  },
  "message": "Nuevo producto creado exitosamente"
}
```

### 3.3 Realizar Compra (POST)

```http
POST http://localhost:3001/compra/realizar
Content-Type: application/json

{
  "usuarioId": "{{usuarioId}}",
  "productoId": "{{productoId}}",
  "cantidad": 2
}
```

**Notificación WebSocket**:
```json
{
  "id": "uuid-compra",
  "operation": "CREATE",
  "entityType": "COMPRA",
  "timestamp": "2025-11-25T23:47:00.000Z",
  "data": {
    "compra": {
      "id": "uuid-compra",
      "cantidad": 2,
      "total": 1799.98,
      "fecha": "2025-11-25T23:47:00.000Z"
    },
    "mensaje": "Compra realizada exitosamente",
    "resumen": {
      "productoNombre": "Smartphone Samsung",
      "cantidad": 2,
      "precioUnitario": 899.99,
      "totalPagado": 1799.98
    },
    "processed": true,
    "notificationTime": "2025-11-25T23:47:00.100Z",
    "formattedTotal": "$1799.98"
  },
  "message": "Nuevo compra creado exitosamente"
}
```

### 3.4 Actualizar Usuario (PUT)

```http
PUT http://localhost:3001/usuario/{{usuarioId}}
Content-Type: application/json

{
  "nombre": "Carlos Alberto Rodríguez",
  "direccion": "Avenida Principal 456"
}
```

**Notificación WebSocket**:
```json
{
  "id": "uuid-usuario",
  "operation": "UPDATE",
  "entityType": "USUARIO",
  "timestamp": "2025-11-25T23:48:00.000Z",
  "data": {
    "id": "uuid-usuario",
    "nombre": "Carlos Alberto Rodríguez",
    "email": "carlos@example.com",
    "direccion": "Avenida Principal 456",
    "emailDomain": "example.com"
  },
  "message": "Usuario actualizado exitosamente"
}
```

---

## 🎯 Paso 4: Probar Webhook Manualmente (Opcional)

También puedes enviar notificaciones directamente al webhook sin pasar por el REST:

```http
POST http://localhost:3001/webhook/notificaciones
Content-Type: application/json

{
  "id": "test-manual-001",
  "operation": "CREATE",
  "entityType": "PRODUCTO",
  "data": {
    "nombre": "Producto de Prueba",
    "precio": 49.99
  },
  "metadata": {
    "source": "manual-test",
    "timestamp": "2025-11-25T23:50:00.000Z"
  }
}
```

**Respuesta Webhook**:
```json
{
  "success": true,
  "message": "Notificación procesada y enviada vía WebSocket",
  "payload": {
    "id": "test-manual-001",
    "operation": "CREATE",
    "entityType": "PRODUCTO",
    "timestamp": "2025-11-25T23:50:00.500Z",
    "data": {
      "nombre": "Producto de Prueba",
      "precio": 49.99,
      "priceRange": "económico"
    },
    "message": "Nuevo producto creado exitosamente"
  }
}
```

---

## 📊 Paso 5: Verificar Estadísticas

```http
GET http://localhost:3001/webhook/stats
```

**Respuesta**:
```json
{
  "connectedClients": 2,
  "timestamp": "2025-11-25T23:51:00.000Z"
}
```

---

## 🔍 Eventos WebSocket Disponibles

### Evento: `connection`
Recibido al conectarse al servidor.

```json
{
  "message": "Conectado al servidor de notificaciones",
  "clientId": "socket-id",
  "timestamp": "2025-11-25T..."
}
```

### Evento: `notification`
Recibido cuando ocurre una operación POST/PUT en cualquier entidad.

```json
{
  "id": "uuid",
  "operation": "CREATE | UPDATE | DELETE",
  "entityType": "USUARIO | PRODUCTO | COMPRA",
  "timestamp": "ISO Date",
  "data": { ... },
  "message": "Descripción de la operación"
}
```

---

## 🧪 Flujo de Prueba Completo

### 1. Preparación

```powershell
# Terminal 1: Iniciar servidor
npm run start:dev
```

### 2. Conectar WebSocket (Postman)

- Abrir pestaña WebSocket
- Conectar a: `ws://localhost:3001`
- Mantener abierta para recibir notificaciones

### 3. Secuencia de Pruebas REST

#### a) Crear Usuario
```http
POST /usuario
{
  "nombre": "Test User",
  "email": "test@example.com",
  "direccion": "Test Street 123"
}
```
→ ✅ Verificar notificación en WebSocket con `operation: "CREATE"` y `entityType: "USUARIO"`

#### b) Crear Producto
```http
POST /producto
{
  "nombre": "Test Product",
  "descripcion": "Description",
  "precio": 150.00,
  "categoria": "Test"
}
```
→ ✅ Verificar notificación con `priceRange: "medio"`

#### c) Actualizar Usuario
```http
PUT /usuario/{id}
{
  "nombre": "Updated Name"
}
```
→ ✅ Verificar notificación con `operation: "UPDATE"`

#### d) Realizar Compra
```http
POST /compra/realizar
{
  "usuarioId": "{userId}",
  "productoId": "{productId}",
  "cantidad": 3
}
```
→ ✅ Verificar notificación con datos enriquecidos (`formattedTotal`, `processed: true`)

### 4. Verificar Datos Enriquecidos

Cada tipo de entidad recibe enriquecimiento específico:

- **USUARIO**: Agrega `emailDomain`
- **PRODUCTO**: Agrega `priceRange` (económico/medio/premium/luxury)
- **COMPRA**: Agrega `formattedTotal`, `processed`, `notificationTime`

---

## 🐛 Troubleshooting

### WebSocket no conecta

```powershell
# Verificar que el servidor esté corriendo
netstat -ano | findstr :3001

# Verificar logs del servidor
# Deberías ver: "WebSocket Gateway initialized"
```

### No recibo notificaciones

1. Verificar que el interceptor esté registrado (revisa logs al iniciar)
2. Verificar que estés haciendo POST o PUT (GET no dispara webhooks)
3. Verificar que la URL no sea `/webhook/notificaciones` (evita loops)

### Error de CORS en WebSocket

El gateway ya tiene CORS habilitado con `origin: '*'`. Para producción, especifica dominios:

```typescript
@WebSocketGateway({
  cors: {
    origin: ['http://localhost:4200', 'https://tudominio.com'],
  },
})
```

---

## 📝 Resumen de Endpoints

| Tipo | Endpoint | Propósito |
|------|----------|-----------|
| REST | POST /usuario | Crea usuario → dispara webhook automático |
| REST | PUT /usuario/:id | Actualiza usuario → dispara webhook automático |
| REST | POST /producto | Crea producto → dispara webhook automático |
| REST | PUT /producto/:id | Actualiza producto → dispara webhook automático |
| REST | POST /compra/realizar | Crea compra → dispara webhook automático |
| Webhook | POST /webhook/notificaciones | Recibe evento, procesa y emite a WS |
| Webhook | GET /webhook/stats | Obtiene estadísticas de conexiones |
| WebSocket | ws://localhost:3001 | Conexión para recibir notificaciones |

---

## ✅ Checklist de Verificación

- [ ] Dependencias instaladas (`@nestjs/websockets`, `socket.io`, `uuid`)
- [ ] Servidor corriendo en puerto 3001
- [ ] Cliente WebSocket conectado y muestra mensaje de bienvenida
- [ ] POST a `/usuario` genera notificación en WebSocket
- [ ] PUT a `/usuario/:id` genera notificación en WebSocket
- [ ] POST a `/producto` genera notificación con `priceRange`
- [ ] POST a `/compra/realizar` genera notificación con datos enriquecidos
- [ ] Endpoint `/webhook/notificaciones` funciona manualmente
- [ ] Endpoint `/webhook/stats` muestra clientes conectados
- [ ] Múltiples clientes WebSocket reciben las mismas notificaciones

---

## 🎓 Conceptos Clave

1. **Desacoplamiento**: REST no llama directamente a WebSocket
2. **Interceptor Global**: Captura automáticamente POST/PUT
3. **Webhook como Intermediario**: Aplica lógica de negocio antes de emitir
4. **Enriquecimiento de Datos**: Cada entidad recibe metadata específica
5. **Broadcast**: Todos los clientes conectados reciben las notificaciones

---

## 🔗 Arquitectura Implementada

```
┌─────────────────┐
│  Cliente REST   │ (Postman HTTP)
│   (POST/PUT)    │
└────────┬────────┘
         │
         ↓
┌─────────────────────────────────┐
│    Interceptor Global           │
│  (WebhookInterceptor)           │
│  - Captura POST/PUT             │
│  - Excluye /webhook/*           │
└────────┬────────────────────────┘
         │
         ↓
┌─────────────────────────────────┐
│  Webhook Controller             │
│  POST /webhook/notificaciones   │
└────────┬────────────────────────┘
         │
         ↓
┌─────────────────────────────────┐
│  Webhook Service                │
│  - Enriquece datos              │
│  - Aplica lógica de negocio     │
└────────┬────────────────────────┘
         │
         ↓
┌─────────────────────────────────┐
│  WebSocket Gateway              │
│  - Emite 'notification'         │
│  - Broadcast a todos            │
└────────┬────────────────────────┘
         │
         ↓
┌─────────────────┐
│ Cliente WebSocket│ (Postman WS)
│  Recibe eventos  │
└──────────────────┘
```
