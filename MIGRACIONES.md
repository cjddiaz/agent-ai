# Guía de Migraciones de Base de Datos

Este proyecto usa TypeORM con SQLite y un sistema de migraciones para gestionar los cambios en la base de datos.

## 📋 Requisitos

Asegúrate de tener instaladas las dependencias:

```bash
npm install
```

## 🚀 Comandos Disponibles

### Ejecutar Migraciones Pendientes

Para aplicar todas las migraciones pendientes a la base de datos:

```bash
npm run migration:run
```

Este comando:
- Conecta a la base de datos SQLite
- Ejecuta todas las migraciones que aún no se han aplicado
- Registra las migraciones ejecutadas en la tabla `migrations`

### Revertir Última Migración

Para deshacer la última migración aplicada:

```bash
npm run migration:revert
```

⚠️ **Advertencia**: Esto eliminará los cambios de la última migración. Úsalo con precaución.

### Generar Nueva Migración

Para crear un nuevo archivo de migración:

```bash
npm run migration:generate -- NombreDeLaMigracion
```

Ejemplo:
```bash
npm run migration:generate -- AddUserTable
```

Esto creará un archivo en `src/database/migrations/` con un template básico. Debes implementar los métodos `up()` y `down()` manualmente.

## 📁 Estructura de Migraciones

Las migraciones se encuentran en:
```
src/database/migrations/
```

Cada migración debe:
- Tener un nombre único con timestamp: `{timestamp}-{NombreMigracion}.ts`
- Implementar la interfaz `MigrationInterface`
- Tener métodos `up()` (aplicar cambios) y `down()` (revertir cambios)

## 📝 Ejemplo de Migración

```typescript
import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class AddUserTable1234567890000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            isPrimary: true,
          },
          {
            name: 'name',
            type: 'varchar',
          },
        ],
      }),
      true
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('users');
  }
}
```

## 🔧 Configuración

La base de datos se configura en:
- `src/database/data-source.ts` - Configuración para migraciones
- `src/database/database.module.ts` - Configuración para NestJS

Por defecto, la base de datos se crea en `database.sqlite` en la raíz del proyecto. Puedes cambiar esto con la variable de entorno `DATABASE_PATH`:

```env
DATABASE_PATH=./data/mi-base-de-datos.sqlite
```

## ⚠️ Importante

- **NUNCA** modifiques una migración que ya se haya ejecutado en producción
- **SIEMPRE** crea una nueva migración para cambios adicionales
- **SIEMPRE** prueba las migraciones en desarrollo antes de aplicarlas en producción
- El campo `synchronize: false` en la configuración asegura que solo las migraciones modifiquen la base de datos

## 🐛 Solución de Problemas

### Error: "Migration already executed"

Si una migración ya fue ejecutada, no puedes ejecutarla de nuevo. Si necesitas cambiarla:
1. Revierte la migración: `npm run migration:revert`
2. Modifica la migración
3. Ejecuta de nuevo: `npm run migration:run`

### Error: "Cannot find module 'better-sqlite3'"

Asegúrate de haber instalado las dependencias:
```bash
npm install
```

### La base de datos no se crea

Verifica que:
- Las migraciones se hayan ejecutado: `npm run migration:run`
- El directorio tenga permisos de escritura
- La ruta en `DATABASE_PATH` sea correcta

