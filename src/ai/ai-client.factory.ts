import { Injectable } from '@nestjs/common';
import type { AIClient } from './interfaces/ai-client.interface.js';
import { OpenAIClient } from './clients/openai-client.js';
import { NvidiaClient } from './clients/nvidia-client.js';

/**
 * Tipo de proveedor de IA
 */
export type AIProvider = 'openai' | 'nvidia';

/**
 * Factory para crear clientes de IA según la configuración
 */
@Injectable()
export class AIClientFactory {
  /**
   * Crea un cliente de IA según las variables de entorno
   */
  createClient(): AIClient {
    const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase() as AIProvider;

    switch (provider) {
      case 'nvidia': {
        const apiKey = process.env.NVIDIA_API_KEY;
        if (!apiKey) {
          throw new Error(
            'NVIDIA_API_KEY no está configurada. Por favor, configura NVIDIA_API_KEY en tu archivo .env'
          );
        }
        const baseUrl = process.env.NVIDIA_BASE_URL;
        console.log('Usando NVIDIA API como proveedor de IA');
        return new NvidiaClient(apiKey, baseUrl);
      }

      case 'openai':
      default: {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) {
          throw new Error(
            'OPENAI_API_KEY no está configurada. Por favor, configura OPENAI_API_KEY en tu archivo .env'
          );
        }
        console.log('Usando OpenAI API como proveedor de IA');
        return new OpenAIClient(apiKey);
      }
    }
  }

  /**
   * Obtiene el modelo por defecto según el proveedor
   */
  getDefaultModel(): string {
    const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase() as AIProvider;
    const model = process.env.AI_MODEL;

    if (model) {
      return model;
    }

    switch (provider) {
      case 'nvidia':
        return process.env.NVIDIA_MODEL || 'openai/gpt-oss-120b';
      case 'openai':
      default:
        return process.env.OPENAI_MODEL || 'gpt-4o-mini';
    }
  }
}

