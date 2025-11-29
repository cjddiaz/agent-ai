import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Session } from './entities/session.entity.js';
import { Chat } from './entities/chat.entity.js';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: process.env.DATABASE_PATH || 'database.sqlite',
      entities: [Session, Chat],
      synchronize: false, // Usamos migraciones, no synchronize
      logging: process.env.NODE_ENV === 'development',
    }),
    TypeOrmModule.forFeature([Session, Chat]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}

