import 'reflect-metadata';
import { AppDataSource } from '../data-source.js';
import { execSync } from 'child_process';
import { readdirSync } from 'fs';
import { join } from 'path';

/**
 * Script para generar una nueva migración basada en los cambios de las entidades
 * 
 * Uso: npm run migration:generate -- NombreDeLaMigracion
 */
async function generateMigration() {
  const migrationName = process.argv[2];

  if (!migrationName) {
    console.error('❌ Error: Debes proporcionar un nombre para la migración');
    console.log('Uso: npm run migration:generate -- NombreDeLaMigracion');
    process.exit(1);
  }

  try {
    // Verificar si ya está inicializado
    if (!AppDataSource.isInitialized) {
      console.log('🔄 Inicializando conexión a la base de datos...');
      await AppDataSource.initialize();
    }

    // Obtener el número de migración siguiente
    const migrationsDir = join(process.cwd(), 'src/database/migrations');
    const existingMigrations = readdirSync(migrationsDir)
      .filter(file => file.endsWith('.ts') && file.includes('-'))
      .map(file => {
        const match = file.match(/^(\d+)-/);
        return match ? parseInt(match[1]) : 0;
      })
      .sort((a, b) => b - a);

    const nextNumber = existingMigrations.length > 0 
      ? existingMigrations[0] + 1 
      : Date.now();

    const timestamp = nextNumber.toString();
    const fileName = `${timestamp}-${migrationName}.ts`;
    const filePath = join(migrationsDir, fileName);

    console.log(`📝 Generando migración: ${fileName}...`);

    // TypeORM no tiene un comando directo para generar migraciones desde código
    // En su lugar, creamos un template básico
    const template = `import { MigrationInterface, QueryRunner } from 'typeorm';

export class ${migrationName}${timestamp} implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // TODO: Implementar cambios de la migración
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // TODO: Implementar reversión de la migración
  }
}
`;

    const fs = await import('fs/promises');
    await fs.writeFile(filePath, template);

    console.log(`✅ Migración creada en: ${filePath}`);
    console.log('⚠️  Recuerda implementar los métodos up() y down()');
    
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al generar migración:', error);
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(1);
  }
}

generateMigration();

