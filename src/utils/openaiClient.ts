import OpenAI from 'openai';

/**
 * Crea y configura el cliente de OpenAI
 * @throws Error si OPENAI_API_KEY no está configurada
 */
export function createOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error(
      'OPENAI_API_KEY no está configurada. Por favor, crea un archivo .env con tu clave de API.'
    );
  }

  return new OpenAI({
    apiKey,
  });
}

