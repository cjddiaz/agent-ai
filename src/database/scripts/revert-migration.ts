import 'reflect-metadata';
import { AppDataSource } from '../data-source.js';

/**
 * Script para revertir la última migración
 */
async function revertMigration() {
  try {
    // Verificar si ya está inicializado
    if (!AppDataSource.isInitialized) {
      console.log('🔄 Inicializando conexión a la base de datos...');
      await AppDataSource.initialize();
    }

    console.log('⏪ Revirtiendo última migración...');
    await AppDataSource.undoLastMigration();

    console.log('✅ Migración revertida exitosamente');
    
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al revertir migración:', error);
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(1);
  }
}

revertMigration();

