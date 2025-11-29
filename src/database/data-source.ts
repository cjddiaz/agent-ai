import 'reflect-metadata';
import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';
import { Session } from './entities/session.entity.js';
import { Chat } from './entities/chat.entity.js';

// Cargar variables de entorno
config();

const dataSourceOptions: DataSourceOptions = {
  type: 'better-sqlite3',
  database: process.env.DATABASE_PATH || 'database.sqlite',
  entities: [Session, Chat],
  migrations: [
    'src/database/migrations/*.ts',
    'dist/database/migrations/*.js'
  ],
  migrationsTableName: 'migrations',
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
};

export const AppDataSource = new DataSource(dataSourceOptions);

