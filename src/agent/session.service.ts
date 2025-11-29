import { Injectable, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';
import { Session } from '../database/entities/session.entity.js';
import { Chat as ChatEntity } from '../database/entities/chat.entity.js';

/**
 * Interfaz para representar un chat (compatibilidad con código existente)
 */
export interface Chat {
  chatId: string;
  sessionId: string;
  messages: ChatCompletionMessageParam[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Servicio para gestionar sesiones y chats usando SQLite
 * Permite múltiples usuarios y múltiples conversaciones por usuario
 */
@Injectable()
export class SessionService {
  constructor(
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
    @InjectRepository(ChatEntity)
    private readonly chatRepository: Repository<ChatEntity>
  ) {}

  /**
   * Crea o obtiene una sesión
   * @param sessionId Identificador de la sesión
   * @returns La sesión existente o una nueva
   */
  async getOrCreateSession(sessionId: string): Promise<Session> {
    let session = await this.sessionRepository.findOne({
      where: { sessionId },
    });

    if (!session) {
      session = this.sessionRepository.create({ sessionId });
      session = await this.sessionRepository.save(session);
    }

    return session;
  }

  /**
   * Crea o obtiene un chat existente
   * @param sessionId Identificador de la sesión (usuario)
   * @param chatId Identificador del chat (conversación)
   * @returns El chat existente o uno nuevo
   */
  async getOrCreateChat(sessionId: string, chatId: string): Promise<Chat> {
    // Asegurar que la sesión existe
    await this.getOrCreateSession(sessionId);

    // Buscar el chat
    let chatEntity = await this.chatRepository.findOne({
      where: { chatId, sessionId },
    });

    if (chatEntity) {
      // Actualizar updatedAt
      chatEntity.updatedAt = new Date();
      await this.chatRepository.save(chatEntity);
      
      return this.entityToChat(chatEntity);
    }

    // Crear nuevo chat
    const defaultMessages: ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: 'Eres un asistente útil que habla español y eres muy conciso con tus respuestas',
      },
    ];

    chatEntity = this.chatRepository.create({
      chatId,
      sessionId,
      messages: JSON.stringify(defaultMessages),
    });

    chatEntity = await this.chatRepository.save(chatEntity);
    return this.entityToChat(chatEntity);
  }

  /**
   * Obtiene un chat existente
   * @param sessionId Identificador de la sesión
   * @param chatId Identificador del chat
   * @returns El chat o null si no existe
   */
  async getChat(sessionId: string, chatId: string): Promise<Chat | null> {
    const chatEntity = await this.chatRepository.findOne({
      where: { chatId, sessionId },
    });

    return chatEntity ? this.entityToChat(chatEntity) : null;
  }

  /**
   * Obtiene todos los chats de una sesión
   * @param sessionId Identificador de la sesión
   * @returns Array de chats
   */
  async getSessionChats(sessionId: string): Promise<Chat[]> {
    const chatEntities = await this.chatRepository.find({
      where: { sessionId },
      order: { updatedAt: 'DESC' },
    });

    return chatEntities.map((entity) => this.entityToChat(entity));
  }

  /**
   * Obtiene los mensajes de un chat
   * @param sessionId Identificador de la sesión
   * @param chatId Identificador del chat
   * @returns Array de mensajes o null si el chat no existe
   */
  async getChatMessages(sessionId: string, chatId: string): Promise<ChatCompletionMessageParam[] | null> {
    const chat = await this.getChat(sessionId, chatId);
    return chat ? chat.messages : null;
  }

  /**
   * Agrega un mensaje a un chat
   * @param sessionId Identificador de la sesión
   * @param chatId Identificador del chat
   * @param message Mensaje a agregar
   */
  async addMessage(sessionId: string, chatId: string, message: ChatCompletionMessageParam): Promise<void> {
    const chat = await this.getOrCreateChat(sessionId, chatId);
    chat.messages.push(message);
    await this.updateMessages(sessionId, chatId, chat.messages);
  }

  /**
   * Actualiza los mensajes de un chat
   * @param sessionId Identificador de la sesión
   * @param chatId Identificador del chat
   * @param messages Nuevos mensajes
   */
  async updateMessages(sessionId: string, chatId: string, messages: ChatCompletionMessageParam[]): Promise<void> {
    const chatEntity = await this.chatRepository.findOne({
      where: { chatId, sessionId },
    });

    if (chatEntity) {
      chatEntity.messages = JSON.stringify(messages);
      chatEntity.updatedAt = new Date();
      await this.chatRepository.save(chatEntity);
    } else {
      // Si no existe, crearlo
      await this.getOrCreateChat(sessionId, chatId);
      await this.updateMessages(sessionId, chatId, messages);
    }
  }

  /**
   * Reinicia un chat (limpia los mensajes excepto el sistema)
   * @param sessionId Identificador de la sesión
   * @param chatId Identificador del chat
   */
  async resetChat(sessionId: string, chatId: string): Promise<void> {
    const defaultMessages: ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: 'Eres un asistente útil que habla español y eres muy conciso con tus respuestas',
      },
    ];
    await this.updateMessages(sessionId, chatId, defaultMessages);
  }

  /**
   * Elimina un chat
   * @param sessionId Identificador de la sesión
   * @param chatId Identificador del chat
   * @returns true si se eliminó, false si no existía
   */
  async deleteChat(sessionId: string, chatId: string): Promise<boolean> {
    const result = await this.chatRepository.delete({ chatId, sessionId });
    return (result.affected ?? 0) > 0;
  }

  /**
   * Elimina todos los chats de una sesión
   * @param sessionId Identificador de la sesión
   * @returns Número de chats eliminados
   */
  async deleteSession(sessionId: string): Promise<number> {
    const result = await this.chatRepository.delete({ sessionId });
    const chatCount = result.affected ?? 0;
    
    // También eliminar la sesión
    await this.sessionRepository.delete({ sessionId });
    
    return chatCount;
  }

  /**
   * Genera un ID único para sesión o chat
   * @returns ID único
   */
  generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  /**
   * Convierte una entidad Chat a la interfaz Chat
   * @param entity Entidad de la base de datos
   * @returns Objeto Chat
   */
  private entityToChat(entity: ChatEntity): Chat {
    let messages: ChatCompletionMessageParam[];
    try {
      messages = JSON.parse(entity.messages) as ChatCompletionMessageParam[];
    } catch (error) {
      // Si hay error al parsear, usar mensaje por defecto
      messages = [
        {
          role: 'system',
          content: 'Eres un asistente útil que habla español y eres muy conciso con tus respuestas',
        },
      ];
    }

    return {
      chatId: entity.chatId,
      sessionId: entity.sessionId,
      messages,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}

