import 'reflect-metadata';
import { AppDataSource } from '../data-source.js';

/**
 * Script para ejecutar migraciones pendientes
 */
async function runMigrations() {
  try {
    // Verificar si ya está inicializado
    if (!AppDataSource.isInitialized) {
      console.log('🔄 Inicializando conexión a la base de datos...');
      await AppDataSource.initialize();
    }

    console.log('📦 Ejecutando migraciones pendientes...');
    await AppDataSource.runMigrations();

    console.log('✅ Migraciones ejecutadas exitosamente');
    
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al ejecutar migraciones:', error);
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(1);
  }
}

runMigrations();

