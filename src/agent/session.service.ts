import { Injectable } from '@nestjs/common';
import type { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

/**
 * Interfaz para representar un chat
 */
export interface Chat {
  chatId: string;
  sessionId: string;
  messages: ChatCompletionMessageParam[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Servicio para gestionar sesiones y chats
 * Permite múltiples usuarios y múltiples conversaciones por usuario
 */
@Injectable()
export class SessionService {
  // Almacenamiento en memoria: sessionId -> Map<chatId, Chat>
  private sessions: Map<string, Map<string, Chat>> = new Map();

  /**
   * Crea o obtiene un chat existente
   * @param sessionId Identificador de la sesión (usuario)
   * @param chatId Identificador del chat (conversación)
   * @returns El chat existente o uno nuevo
   */
  getOrCreateChat(sessionId: string, chatId: string): Chat {
    // Obtener o crear la sesión
    if (!this.sessions.has(sessionId)) {
      this.sessions.set(sessionId, new Map());
    }

    const sessionChats = this.sessions.get(sessionId)!;

    // Si el chat existe, devolverlo
    if (sessionChats.has(chatId)) {
      const chat = sessionChats.get(chatId)!;
      chat.updatedAt = new Date();
      return chat;
    }

    // Crear nuevo chat
    const newChat: Chat = {
      chatId,
      sessionId,
      messages: [
        {
          role: 'system',
          content: 'Eres un asistente útil que habla español y eres muy conciso con tus respuestas',
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    sessionChats.set(chatId, newChat);
    return newChat;
  }

  /**
   * Obtiene un chat existente
   * @param sessionId Identificador de la sesión
   * @param chatId Identificador del chat
   * @returns El chat o null si no existe
   */
  getChat(sessionId: string, chatId: string): Chat | null {
    const sessionChats = this.sessions.get(sessionId);
    if (!sessionChats) {
      return null;
    }
    return sessionChats.get(chatId) || null;
  }

  /**
   * Obtiene todos los chats de una sesión
   * @param sessionId Identificador de la sesión
   * @returns Array de chats
   */
  getSessionChats(sessionId: string): Chat[] {
    const sessionChats = this.sessions.get(sessionId);
    if (!sessionChats) {
      return [];
    }
    return Array.from(sessionChats.values());
  }

  /**
   * Obtiene los mensajes de un chat
   * @param sessionId Identificador de la sesión
   * @param chatId Identificador del chat
   * @returns Array de mensajes o null si el chat no existe
   */
  getChatMessages(sessionId: string, chatId: string): ChatCompletionMessageParam[] | null {
    const chat = this.getChat(sessionId, chatId);
    return chat ? chat.messages : null;
  }

  /**
   * Agrega un mensaje a un chat
   * @param sessionId Identificador de la sesión
   * @param chatId Identificador del chat
   * @param message Mensaje a agregar
   */
  addMessage(sessionId: string, chatId: string, message: ChatCompletionMessageParam): void {
    const chat = this.getOrCreateChat(sessionId, chatId);
    chat.messages.push(message);
    chat.updatedAt = new Date();
  }

  /**
   * Actualiza los mensajes de un chat
   * @param sessionId Identificador de la sesión
   * @param chatId Identificador del chat
   * @param messages Nuevos mensajes
   */
  updateMessages(sessionId: string, chatId: string, messages: ChatCompletionMessageParam[]): void {
    const chat = this.getOrCreateChat(sessionId, chatId);
    chat.messages = messages;
    chat.updatedAt = new Date();
  }

  /**
   * Reinicia un chat (limpia los mensajes excepto el sistema)
   * @param sessionId Identificador de la sesión
   * @param chatId Identificador del chat
   */
  resetChat(sessionId: string, chatId: string): void {
    const chat = this.getOrCreateChat(sessionId, chatId);
    chat.messages = [
      {
        role: 'system',
        content: 'Eres un asistente útil que habla español y eres muy conciso con tus respuestas',
      },
    ];
    chat.updatedAt = new Date();
  }

  /**
   * Elimina un chat
   * @param sessionId Identificador de la sesión
   * @param chatId Identificador del chat
   * @returns true si se eliminó, false si no existía
   */
  deleteChat(sessionId: string, chatId: string): boolean {
    const sessionChats = this.sessions.get(sessionId);
    if (!sessionChats) {
      return false;
    }
    return sessionChats.delete(chatId);
  }

  /**
   * Elimina todos los chats de una sesión
   * @param sessionId Identificador de la sesión
   * @returns Número de chats eliminados
   */
  deleteSession(sessionId: string): number {
    const sessionChats = this.sessions.get(sessionId);
    if (!sessionChats) {
      return 0;
    }
    const count = sessionChats.size;
    this.sessions.delete(sessionId);
    return count;
  }

  /**
   * Genera un ID único para sesión o chat
   * @returns ID único
   */
  generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }
}

