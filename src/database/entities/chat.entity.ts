import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Session } from './session.entity.js';

/**
 * Entidad para representar un chat (conversación)
 */
@Entity('chats')
export class Chat {
  @PrimaryColumn('varchar')
  chatId: string;

  @Column('varchar')
  sessionId: string;

  @Column('text')
  messages: string; // JSON stringified array of ChatCompletionMessageParam

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Session, (session) => session.chats, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sessionId' })
  session: Session;
}

