import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { config } from 'dotenv';
import { AppModule } from './app.module.js';

// Cargar variables de entorno
config();

/**
 * Función principal para iniciar la aplicación NestJS
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // Habilitar CORS para permitir peticiones desde el frontend
  app.enableCors({
    origin: true, // En producción, especifica los orígenes permitidos
    credentials: true,
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`🚀 Servidor API ejecutándose en http://localhost:${port}`);
  console.log(`📡 Endpoints disponibles:`);
  console.log(`   POST http://localhost:${port}/api/agent/chat`);
  console.log(`   GET  http://localhost:${port}/api/agent/history`);
  console.log(`   POST http://localhost:${port}/api/agent/reset`);
}

// Ejecutar la aplicación
bootstrap().catch((error) => {
  console.error('Error al iniciar la aplicación:', error);
  process.exit(1);
});

