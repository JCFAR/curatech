/**
 * AIStatusBadge.tsx
 * Badge visual que muestra el estado de conexión con Gemma 4 (gemma4:e2b).
 * Cuando Ollama no está disponible, muestra "Modo Demo" informando a los
 * evaluadores de la hackathon que los análisis son pre-generados.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { checkOllamaStatus, GEMMA4_MODEL, type OllamaStatusResult } from '../services/ollamaStatusService';

const REFRESH_INTERVAL_MS = 30_000;

const AIStatusBadge: React.FC = () => {
  const [status, setStatus] = useState<OllamaStatusResult>({
    status: 'checking',
    modelName: GEMMA4_MODEL,
    message: 'Verificando modelo IA...',
  });

  const checkStatus = useCallback(async () => {
    const result = await checkOllamaStatus();
    setStatus(result);
  }, []);

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [checkStatus]);

  const statusConfig = {
    checking: {
      dot: 'bg-yellow-400 animate-pulse',
      text: 'text-yellow-700',
      bg: 'bg-yellow-50 border-yellow-300',
      label: 'Verificando IA...',
      tooltip: status.message,
    },
    online: {
      dot: 'bg-green-500',
      text: 'text-green-700',
      bg: 'bg-green-50 border-green-300',
      label: 'Gemma 4 • Local',
      tooltip: `✅ ${GEMMA4_MODEL} corriendo localmente vía Ollama`,
    },
    offline: {
      dot: 'bg-blue-500 animate-pulse',
      text: 'text-blue-700',
      bg: 'bg-blue-50 border-blue-300',
      label: 'Gemma 4 • Demo',
      tooltip: '🎯 Modo Demo activo: análisis pre-generados por gemma4:e2b. Instala Ollama para análisis en tiempo real.',
    },
    model_missing: {
      dot: 'bg-orange-500',
      text: 'text-orange-700',
      bg: 'bg-orange-50 border-orange-300',
      label: 'Instalar modelo',
      tooltip: `Ejecuta: ollama pull ${GEMMA4_MODEL}`,
    },
  }[status.status];

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold cursor-pointer select-none transition-all ${statusConfig.bg} ${statusConfig.text}`}
      title={statusConfig.tooltip}
      onClick={checkStatus}
    >
      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${statusConfig.dot}`} />
      <span className="whitespace-nowrap">{statusConfig.label}</span>
    </div>
  );
};

export default AIStatusBadge;
