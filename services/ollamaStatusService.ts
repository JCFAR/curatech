/**
 * ollamaStatusService.ts
 * Servicio para verificar la disponibilidad del modelo Gemma 4 local vía Ollama.
 * Usado por CuraTech para la integración con la hackathon de Google - Gemma 4.
 */

export const OLLAMA_BASE_URL = "http://localhost:11434";
export const GEMMA4_MODEL = "gemma4:e2b";

export type OllamaStatus = 'checking' | 'online' | 'offline' | 'model_missing';

export interface OllamaStatusResult {
  status: OllamaStatus;
  modelName: string;
  message: string;
}

/**
 * Verifica si Ollama está corriendo y si el modelo gemma4:e2b está disponible.
 */
export async function checkOllamaStatus(): Promise<OllamaStatusResult> {
  try {
    // 1. Verificar que el servidor Ollama está activo
    const tagsResponse = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      signal: AbortSignal.timeout(5000), // timeout de 5 segundos
    });

    if (!tagsResponse.ok) {
      return {
        status: 'offline',
        modelName: GEMMA4_MODEL,
        message: 'Servidor Ollama no responde',
      };
    }

    const tagsData = await tagsResponse.json();
    const models: { name: string }[] = tagsData.models || [];

    // 2. Verificar que el modelo gemma4:e2b está instalado
    const modelInstalled = models.some(
      (m) => m.name === GEMMA4_MODEL || m.name.startsWith('gemma4:e2b')
    );

    if (!modelInstalled) {
      return {
        status: 'model_missing',
        modelName: GEMMA4_MODEL,
        message: `Modelo ${GEMMA4_MODEL} no encontrado. Ejecuta: ollama pull ${GEMMA4_MODEL}`,
      };
    }

    return {
      status: 'online',
      modelName: GEMMA4_MODEL,
      message: `${GEMMA4_MODEL} listo`,
    };
  } catch (error) {
    return {
      status: 'offline',
      modelName: GEMMA4_MODEL,
      message: 'Ollama no está ejecutándose. Inicia Ollama para usar IA local.',
    };
  }
}
