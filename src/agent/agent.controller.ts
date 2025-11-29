import { Controller, Post, Body, Get, HttpCode, HttpStatus, Inject } from '@nestjs/common';
import { AgentService } from './agent.service.js';

/**
 * DTO para el mensaje del usuario
 */
export class ChatMessageDto {
  message: string;
}

/**
 * DTO para la respuesta del agente
 */
export class ChatResponseDto {
  response: string;
}

/**
 * Controlador REST para el agente de IA
 */
@Controller('api/agent')
export class AgentController {
  constructor(
    @Inject(AgentService)
    private readonly agentService: AgentService
  ) {
    console.log('AgentController inicializado, agentService:', !!this.agentService);
    console.log('AgentController agentService type:', typeof this.agentService);
  }

  /**
   * Endpoint para enviar un mensaje al agente
   * POST /api/agent/chat
   */
  @Post('chat')
  @HttpCode(HttpStatus.OK)
  async chat(@Body() chatMessageDto: ChatMessageDto): Promise<ChatResponseDto> {
    console.log('chat endpoint llamado, agentService:', !!this.agentService);
    if (!this.agentService) {
      throw new Error('AgentService no está disponible');
    }
    const response = await this.agentService.processMessage(chatMessageDto.message);
    return { response };
  }

  /**
   * Endpoint para obtener el historial de mensajes
   * GET /api/agent/history
   */
  @Get('history')
  async getHistory() {
    return {
      messages: this.agentService.getMessages(),
    };
  }

  /**
   * Endpoint para reiniciar la conversación
   * POST /api/agent/reset
   */
  @Post('reset')
  @HttpCode(HttpStatus.OK)
  async resetConversation() {
    this.agentService.resetConversation();
    return { message: 'Conversación reiniciada exitosamente' };
  }
}

