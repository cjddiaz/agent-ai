# Guía de Instalación Rápida

## Pasos para ejecutar el proyecto

1. **Instalar Node.js** (si no lo tienes):
   ```bash
   # En Ubuntu/Debian:
   sudo apt update
   sudo apt install nodejs npm
   
   # Verificar versión (debe ser >= 18.0.0):
   node --version
   ```

2. **Instalar dependencias:**
   ```bash
   cd node
   npm install
   ```

3. **Configurar variables de entorno:**
   ```bash
   # Crear archivo .env
   echo "OPENAI_API_KEY=tu_api_key_aqui" > .env
   ```

4. **Ejecutar el proyecto:**
   ```bash
   # Modo desarrollo:
   npm run dev
   
   # O modo producción:
   npm run build
   npm start
   ```

## Solución de problemas

Si ves errores de TypeScript sobre módulos no encontrados:
- Asegúrate de haber ejecutado `npm install`
- Verifica que `@types/node` esté instalado: `npm list @types/node`

### Otros problemas comunes

1. **Errores de dependencia**:
   - Asegúrate de que todas las dependencias en `package.json` estén actualizadas.
   - Ejecuta `npm audit` para encontrar vulnerabilidades.

2. **Problemas de conexión a la API**:
   - Verifica que tu clave de API sea válida y esté correctamente configurada en el archivo `.env`.
   - Asegúrate de que no haya problemas de red o cortafuegos que bloqueen la conexión.

3. **Errores al ejecutar el proyecto**:
   - Revisa los logs de error en la consola para más detalles.
   - Intenta eliminar la carpeta `node_modules` y reinstalar las dependencias: `rm -rf node_modules && npm install`.


Si ves errores de TypeScript sobre módulos no encontrados:
- Asegúrate de haber ejecutado `npm install`
- Verifica que `@types/node` esté instalado: `npm list @types/node`

