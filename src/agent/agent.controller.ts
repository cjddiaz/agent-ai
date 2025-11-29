import { Controller, Post, Body, Get, HttpCode, HttpStatus, Inject, Query, Param } from '@nestjs/common';
import { AgentService } from './agent.service.js';
import { SessionService } from './session.service.js';

/**
 * DTO para el mensaje del usuario
 */
export class ChatMessageDto {
  message: string;
  sessionId?: string;
  chatId?: string;
}

/**
 * DTO para crear una nueva sesión
 */
export class CreateSessionDto {
  sessionId?: string;
}

/**
 * DTO para crear un nuevo chat
 */
export class CreateChatDto {
  sessionId: string;
  chatId?: string;
}

/**
 * DTO para la respuesta del agente
 */
export class ChatResponseDto {
  response: string;
  sessionId: string;
  chatId: string;
}

/**
 * Controlador REST para el agente de IA
 */
@Controller('api/agent')
export class AgentController {
  constructor(
    @Inject(AgentService)
    private readonly agentService: AgentService,
    @Inject(SessionService)
    private readonly sessionService: SessionService
  ) {
    console.log('AgentController inicializado, agentService:', !!this.agentService);
    console.log('AgentController sessionService:', !!this.sessionService);
  }

  /**
   * Endpoint para crear una nueva sesión
   * POST /api/agent/session
   */
  @Post('session')
  @HttpCode(HttpStatus.CREATED)
  async createSession(@Body() createSessionDto: CreateSessionDto) {
    const sessionId = createSessionDto.sessionId || this.sessionService.generateId();
    await this.sessionService.getOrCreateSession(sessionId);
    return {
      sessionId,
      message: 'Sesión creada exitosamente',
    };
  }

  /**
   * Endpoint para crear un nuevo chat en una sesión
   * POST /api/agent/chat/new
   */
  @Post('chat/new')
  @HttpCode(HttpStatus.CREATED)
  async createChat(@Body() createChatDto: CreateChatDto) {
    const chatId = createChatDto.chatId || this.sessionService.generateId();
    const chat = await this.sessionService.getOrCreateChat(createChatDto.sessionId, chatId);
    return {
      sessionId: chat.sessionId,
      chatId: chat.chatId,
      createdAt: chat.createdAt,
      message: 'Chat creado exitosamente',
    };
  }

  /**
   * Endpoint para enviar un mensaje al agente
   * POST /api/agent/chat
   */
  @Post('chat')
  @HttpCode(HttpStatus.OK)
  async chat(@Body() chatMessageDto: ChatMessageDto): Promise<ChatResponseDto> {
    if (!this.agentService) {
      throw new Error('AgentService no está disponible');
    }

    // Generar IDs si no se proporcionan
    const sessionId = chatMessageDto.sessionId || this.sessionService.generateId();
    const chatId = chatMessageDto.chatId || this.sessionService.generateId();

    // Obtener o crear el chat
    const chat = await this.sessionService.getOrCreateChat(sessionId, chatId);
    
    // Procesar el mensaje
    const { response, updatedMessages } = await this.agentService.processMessage(
      chat.messages,
      chatMessageDto.message
    );

    // Actualizar los mensajes en el chat
    await this.sessionService.updateMessages(sessionId, chatId, updatedMessages);

    return {
      response,
      sessionId,
      chatId,
    };
  }

  /**
   * Endpoint para obtener el historial de mensajes de un chat
   * GET /api/agent/history?sessionId=xxx&chatId=yyy
   */
  @Get('history')
  async getHistory(@Query('sessionId') sessionId: string, @Query('chatId') chatId: string) {
    if (!sessionId || !chatId) {
      return {
        error: 'sessionId y chatId son requeridos',
      };
    }

    const messages = await this.sessionService.getChatMessages(sessionId, chatId);
    
    if (messages === null) {
      return {
        error: 'Chat no encontrado',
      };
    }

    return {
      sessionId,
      chatId,
      messages,
    };
  }

  /**
   * Endpoint para obtener todos los chats de una sesión
   * GET /api/agent/session/:sessionId/chats
   */
  @Get('session/:sessionId/chats')
  async getSessionChats(@Param('sessionId') sessionId: string) {
    const chats = await this.sessionService.getSessionChats(sessionId);
    return {
      sessionId,
      chats: chats.map(chat => ({
        chatId: chat.chatId,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
        messageCount: chat.messages.length - 1, // Excluir mensaje del sistema
      })),
    };
  }

  /**
   * Endpoint para reiniciar un chat
   * POST /api/agent/reset?sessionId=xxx&chatId=yyy
   */
  @Post('reset')
  @HttpCode(HttpStatus.OK)
  async resetConversation(@Query('sessionId') sessionId: string, @Query('chatId') chatId: string) {
    if (!sessionId || !chatId) {
      return {
        error: 'sessionId y chatId son requeridos',
      };
    }

    await this.sessionService.resetChat(sessionId, chatId);
    return {
      message: 'Conversación reiniciada exitosamente',
      sessionId,
      chatId,
    };
  }

  /**
   * Endpoint para eliminar un chat
   * DELETE /api/agent/chat?sessionId=xxx&chatId=yyy
   */
  @Post('chat/delete')
  @HttpCode(HttpStatus.OK)
  async deleteChat(@Query('sessionId') sessionId: string, @Query('chatId') chatId: string) {
    if (!sessionId || !chatId) {
      return {
        error: 'sessionId y chatId son requeridos',
      };
    }

    const deleted = await this.sessionService.deleteChat(sessionId, chatId);
    return {
      deleted,
      message: deleted ? 'Chat eliminado exitosamente' : 'Chat no encontrado',
      sessionId,
      chatId,
    };
  }
}

