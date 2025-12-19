# Documentación de la API - Repuestos

Resumen: API REST para gestionar repuestos usando NestJS + Mongoose (MongoDB).

Requisitos locales:

- Tener Node.js instalado.
- Instalar MongoDB en la máquina (instrucciones abajo).

Instalación de MongoDB (Windows):

1. Descargar el instalador desde https://www.mongodb.com/try/download/community
2. Ejecutar el MSI y seguir los pasos (instalar como servicio es recomendable).
3. Iniciar el servicio (si no se inicia automáticamente):

```powershell
# Para iniciar el servicio en PowerShell (como administrador):
Start-Service MongoDB

# Verificar estado:
Get-Service MongoDB
```

Configuración del proyecto y dependencias:

```powershell
# En la raíz del proyecto
pnpm install
# o si usa npm:
npm install
```

Arrancar la aplicación (modo desarrollo):

```powershell
pnpm run start:dev
# o con npm:
npm run start:dev
```

La aplicación se conecta por defecto a MongoDB en:

```
mongodb://localhost:27017/repuestos_db
```

## Endpoints

Base: `http://localhost:3000/repuestos`

- POST /repuestos
  - Descripción: Crear un nuevo repuesto.
  - Body (JSON):

```json
{
  "nombre": "Radiador",
  "marca": "MarcaX",
  "modelo": "ModelA",
  "anio": 2018,
  "precio": 120.5,
  "foto": "http://.../imagen.jpg"
}
```

- Respuesta: documento JSON creado (incluye `_id`).

- GET /repuestos
  - Descripción: Obtener todos los repuestos.
  - Respuesta: arreglo de documentos JSON.

- GET /repuestos/:id
  - Descripción: Obtener un repuesto por su id (`_id` de MongoDB).
  - Parámetro: `id` en la ruta.
  - Respuesta: documento JSON del repuesto.

- PUT /repuestos/:id
  - Descripción: Actualizar campos de un repuesto (parcialmente).
  - Body (JSON): los campos a actualizar. Ejemplo:

```json
{
  "precio": 140.0,
  "foto": "http://.../nueva.jpg"
}
```

- Respuesta: documento JSON actualizado.

- DELETE /repuestos/:id
  - Descripción: Eliminar un repuesto por su id.
  - Respuesta: 200 OK (vacío) o error si no existe.

Notas sobre formatos y comportamiento:

- Los ids son los `_id` generados por MongoDB; utilice ese valor en rutas `/:id`.
- El DTO `CreateRepuestoDto` espera `nombre` como campo requerido. Los demás son opcionales.
- Errores: si se solicita un id no existente, la API responde con 404 y mensaje `Repuesto with ID <id> not found`.

Archivos relevantes en el proyecto:

- [src/app.module.ts](src/app.module.ts#L1-L50)
- [src/repuestos/repuestos.module.ts](src/repuestos/repuestos.module.ts#L1-L50)
- [src/repuestos/repuestos.controller.ts](src/repuestos/repuestos.controller.ts#L1-L120)
- [src/repuestos/repuestos.service.ts](src/repuestos/repuestos.service.ts#L1-L200)
- [src/repuestos/schemas/repuesto.schema.ts](src/repuestos/schemas/repuesto.schema.ts#L1-L200)

Pruebas rápidas con curl (PowerShell compatible):

```powershell
# Crear
curl -Method POST -Uri http://localhost:3000/repuestos -ContentType application/json -Body '{"nombre":"Bateria","marca":"B-Brand","precio":75}'

# Listar
curl http://localhost:3000/repuestos

# Obtener por id
curl http://localhost:3000/repuestos/<ID>

# Actualizar
curl -Method PUT -Uri http://localhost:3000/repuestos/<ID> -ContentType application/json -Body '{"precio":80}'

# Eliminar
curl -Method DELETE http://localhost:3000/repuestos/<ID>
```
