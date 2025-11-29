import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateSessionsAndChats1764442817000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Crear tabla de sesiones
    await queryRunner.createTable(
      new Table({
        name: 'sessions',
        columns: [
          {
            name: 'sessionId',
            type: 'varchar',
            isPrimary: true,
          },
          {
            name: 'createdAt',
            type: 'datetime',
            default: "CURRENT_TIMESTAMP",
          },
          {
            name: 'updatedAt',
            type: 'datetime',
            default: "CURRENT_TIMESTAMP",
          },
        ],
      }),
      true
    );

    // Crear tabla de chats
    await queryRunner.createTable(
      new Table({
        name: 'chats',
        columns: [
          {
            name: 'chatId',
            type: 'varchar',
            isPrimary: true,
          },
          {
            name: 'sessionId',
            type: 'varchar',
          },
          {
            name: 'messages',
            type: 'text',
          },
          {
            name: 'createdAt',
            type: 'datetime',
            default: "CURRENT_TIMESTAMP",
          },
          {
            name: 'updatedAt',
            type: 'datetime',
            default: "CURRENT_TIMESTAMP",
          },
        ],
      }),
      true
    );

    // Crear foreign key
    await queryRunner.createForeignKey(
      'chats',
      new TableForeignKey({
        columnNames: ['sessionId'],
        referencedColumnNames: ['sessionId'],
        referencedTableName: 'sessions',
        onDelete: 'CASCADE',
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Eliminar foreign key
    const table = await queryRunner.getTable('chats');
    const foreignKey = table?.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('sessionId') !== -1
    );
    if (foreignKey) {
      await queryRunner.dropForeignKey('chats', foreignKey);
    }

    // Eliminar tablas
    await queryRunner.dropTable('chats');
    await queryRunner.dropTable('sessions');
  }
}

