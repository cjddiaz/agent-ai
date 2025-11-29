import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Chat } from './chat.entity.js';

/**
 * Entidad para representar una sesión de usuario
 */
@Entity('sessions')
export class Session {
  @PrimaryColumn('varchar')
  sessionId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Chat, (chat) => chat.session, { cascade: true })
  chats: Chat[];
}

