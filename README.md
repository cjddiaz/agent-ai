# Tu primer Agente de IA - API REST con NestJS

Este repositorio contiene la versión migrada a Node.js/TypeScript del proyecto "Tu primer agente de IA" del canal Ringa Tech, ahora convertida en una API REST usando NestJS.

## 🚀 Características

- **API REST**: Endpoints HTTP para integrar con cualquier frontend
- **NestJS**: Framework robusto y escalable para aplicaciones Node.js
- **Múltiples proveedores de IA**: Soporte para OpenAI y NVIDIA API
- **TypeScript**: Código tipado para mayor seguridad y escalabilidad
- **Arquitectura modular**: Separación de responsabilidades para fácil mantenimiento
- **CORS habilitado**: Listo para integrar con frontends
- **Manejo de errores robusto**: Gestión adecuada de errores en todas las operaciones
- **Herramientas modulares**: Sistema de herramientas extensible y bien organizado
- **Mejores prácticas**: Código limpio siguiendo estándares de la industria

## 📋 Requisitos

- Node.js >= 18.0.0
- npm o yarn

## 🔧 Configuración

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   - Crea un archivo `.env` en la raíz del proyecto
   - Configura según el proveedor de IA que quieras usar:

   **Para usar OpenAI:**
   ```
   AI_PROVIDER=openai
   OPENAI_API_KEY=tu_api_key_de_openai
   OPENAI_MODEL=gpt-4o-mini
   PORT=3000
   ```

   **Para usar NVIDIA:**
   ```
   AI_PROVIDER=nvidia
   NVIDIA_API_KEY=tu_api_key_de_nvidia
   NVIDIA_MODEL=openai/gpt-oss-120b
   NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
   PORT=3000
   ```

   **Variables opcionales:**
   - `AI_MODEL`: Sobrescribe el modelo por defecto del proveedor seleccionado
   - `NVIDIA_BASE_URL`: URL base de la API de NVIDIA (por defecto: https://integrate.api.nvidia.com/v1)

## 🏃 Ejecución

### Modo desarrollo (con recarga automática):
```bash
npm run dev
# o
npm run start:dev
```

### Modo producción:
```bash
npm run build
npm run start:prod
# o
npm start
```

El servidor se ejecutará en `http://localhost:3000` (o el puerto especificado en la variable `PORT`).

## 📡 Endpoints de la API

### POST `/api/agent/chat`
Envía un mensaje al agente y recibe una respuesta.

**Request:**
```json
{
  "message": "Hola, ¿qué puedes hacer?"
}
```

**Response:**
```json
{
  "response": "Hola! Puedo ayudarte con..."
}
```

### GET `/api/agent/history`
Obtiene el historial completo de la conversación.

**Response:**
```json
{
  "messages": [
    {
      "role": "system",
      "content": "Eres un asistente útil..."
    },
    {
      "role": "user",
      "content": "Hola"
    },
    {
      "role": "assistant",
      "content": "Hola! ¿En qué puedo ayudarte?"
    }
  ]
}
```

### POST `/api/agent/reset`
Reinicia la conversación, eliminando el historial.

**Response:**
```json
{
  "message": "Conversación reiniciada exitosamente"
}
```

## 🌐 Ejemplo de uso con Frontend

### JavaScript/TypeScript (fetch):
```javascript
// Enviar mensaje
const response = await fetch('http://localhost:3000/api/agent/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    message: 'Hola, ¿qué puedes hacer?'
  })
});

const data = await response.json();
console.log(data.response);
```

### cURL:
```bash
curl -X POST http://localhost:3000/api/agent/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hola, ¿qué puedes hacer?"}'
```

## 📁 Estructura del Proyecto

```
├── src/
│   ├── agent/
│   │   ├── agent.controller.ts  # Controlador REST (endpoints)
│   │   ├── agent.service.ts     # Servicio del agente (lógica de negocio)
│   │   └── agent.module.ts      # Módulo NestJS del agente
│   ├── ai/
│   │   ├── interfaces/
│   │   │   └── ai-client.interface.ts  # Interfaz para clientes de IA
│   │   ├── clients/
│   │   │   ├── openai-client.ts       # Cliente para OpenAI API
│   │   │   └── nvidia-client.ts        # Cliente para NVIDIA API
│   │   └── ai-client.factory.ts        # Factory para crear clientes
│   ├── app.module.ts            # Módulo principal de NestJS
│   ├── main.ts                  # Punto de entrada (bootstrap de NestJS)
│   ├── tools/
│   │   ├── fileTools.ts         # Implementación de herramientas de archivos
│   │   └── toolDefinitions.ts  # Definiciones de herramientas para OpenAI
│   └── utils/
│       ├── openaiClient.ts      # Configuración del cliente OpenAI (legacy)
│       └── readline.ts          # Utilidades para entrada del usuario (legacy)
├── dist/                        # Código compilado (generado)
├── package.json
├── tsconfig.json
└── README.md
```

## 🔄 Cambiar entre Proveedores de IA

El proyecto soporta múltiples proveedores de IA. Para cambiar entre ellos, simplemente modifica las variables de entorno en tu archivo `.env`:

### Usar OpenAI (por defecto)
```env
AI_PROVIDER=openai
OPENAI_API_KEY=tu_api_key
OPENAI_MODEL=gpt-4o-mini
```

### Usar NVIDIA
```env
AI_PROVIDER=nvidia
NVIDIA_API_KEY=tu_api_key
NVIDIA_MODEL=openai/gpt-oss-120b
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
```

**Nota:** El proveedor se selecciona automáticamente según la variable `AI_PROVIDER`. Si no se especifica, se usa OpenAI por defecto.

## 🛠️ Herramientas Disponibles

El agente cuenta con las siguientes herramientas:

1. **list_files_in_dir**: Lista archivos en un directorio
2. **read_file**: Lee el contenido de un archivo
3. **edit_file**: Edita o crea archivos

## 📝 Scripts Disponibles

- `npm run build`: Compila TypeScript a JavaScript
- `npm start` o `npm run start:prod`: Ejecuta la versión compilada
- `npm run dev` o `npm run start:dev`: Ejecuta en modo desarrollo con recarga automática
- `npm run clean`: Limpia la carpeta dist

## 🔄 Migración desde Python

Esta versión Node.js mantiene la misma funcionalidad que la versión Python original, pero con:

- ✅ Mejor estructura de código
- ✅ Tipado estático con TypeScript
- ✅ Manejo de errores mejorado
- ✅ Código más mantenible y escalable
- ✅ Separación de responsabilidades

## 📚 Agradecimientos

El proyecto está basado libremente en la publicación de Thorsten Ball en [Ampcode.com](https://ampcode.com/how-to-build-an-agent)

