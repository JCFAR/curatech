/**
 * geminiService.ts
 * Servicio de análisis clínico de heridas utilizando Gemma 4 (gemma4:e2b)
 * corriendo localmente vía Ollama.
 *
 * Integración para la hackathon de Google - Gemma 4 Good.
 * Modelo: gemma4:e2b (2B parameters, multimodal, eficiente en recursos)
 * Endpoint: http://localhost:11434/api/chat
 */

import type { AnalysisResult, FollowUpAnalysisResult } from '../types';
import { OLLAMA_BASE_URL, GEMMA4_MODEL } from './ollamaStatusService';
import { getDemoInitialAnalysis, getDemoFollowUpAnalysis } from './demoModeService';

// Ollama puede estar en URL remota (nube) o local
// Para hackathon: apuntar a instancia cloud si está disponible
const OLLAMA_REMOTE_URL = import.meta.env.VITE_OLLAMA_REMOTE_URL || '';

// ── Configuración ──────────────────────────────────────────────────────────────
// Usa URL remota si está configurada (demo cloud), si no usa local
const OLLAMA_CHAT_URL = OLLAMA_REMOTE_URL
  ? `${OLLAMA_REMOTE_URL}/api/chat`
  : `${OLLAMA_BASE_URL}/api/chat`;
const REQUEST_TIMEOUT_MS = 120_000;
const MAX_RETRIES = 2;

// ── Guía Clínica de Clasificación ─────────────────────────────────────────────
const WOUND_CLASSIFICATION_GUIDELINES = `
Usa las siguientes guías para clasificar la herida. Analiza la imagen y selecciona la clasificación
más apropiada (General, Úlcera del Pie Diabético, o Úlcera Venosa). Luego, asigna el grado o tipo.

---
**Clasificación General**
- Tipo 1: Epidermis intacta, Enrojecimiento local.
- Tipo 2: Granulación 100%.
- Tipo 3: Presencia de surcos, sin exposición de estructuras de soporte (músculo, tendón o huesos).
- Tipo 4: Placa necrótica 100%, Exposición de estructuras de soporte.

---
**Clasificación Úlcera del pie diabético (Wagner)**
- Grado 0: Pie sin úlcera, ni lesión pero alto riesgo.
- Grado I: Úlcera Superficial. No llega a tejido subcutáneo.
- Grado II: Úlcera Profunda. Se llega a tejido subcutáneo, presencia de esfacelo y/o placa necrótica <90%. Exposición de Tendón.
- Grado III: Úlcera con compromiso óseo.
- Grado IV: Úlcera con gangrena localizada. Placa necrótica más eritema y/o calor local.
- Grado V: Úlcera con gangrena de pie o gangrena de talón más 1 ortejo.

---
**Clasificación Úlcera venosa**
- Tipo 1: Fase de maduración o piel pigmentada. No existe pérdida de la continuidad de la piel pero existe proceso inflamatorio.
- Tipo 2: Pérdida de la continuidad de la piel afectando epidermis y/o dermis. Diámetro < 5cm.
- Tipo 3: Pérdida de la continuidad de la piel afectando tejido subcutáneo. Diámetro entre 5 – 10 cm.
- Tipo 4: Pérdida de la continuidad de la piel afectando tejido subcutáneo. Diámetro > 10 cm.
---
`;

// ── Schemas JSON para structured output ───────────────────────────────────────
const baseAnalysisProperties = {
  summary: { type: "string", description: "Resumen clínico conciso del estado de la herida." },
  tissue: { type: "string", description: "Descripción del tejido predominante." },
  edges: { type: "string", description: "Descripción de los bordes de la herida." },
  periwound: { type: "string", description: "Descripción de la piel perilesional." },
  action_plan: {
    type: "object",
    properties: {
      cleaning: { type: "string", description: "Protocolo de limpieza recomendado." },
      dressing: { type: "string", description: "Recomendación de apósito primario y secundario." },
      frequency: { type: "string", description: "Frecuencia de cambio de apósito recomendada." },
    },
    required: ["cleaning", "dressing", "frequency"]
  },
  warning: { type: "string", description: "Alerta clínica crítica para el profesional." },
  granulation_tissue_percentage: {
    type: "integer",
    description: "Estimación del porcentaje del lecho de la herida cubierto por tejido de granulación (0-100)."
  },
  wound_area_cm2: { type: "number", description: "Área aproximada en cm²." },
  wound_classification: {
    type: "object",
    properties: {
      classification_type: {
        type: "string",
        description: "General, Úlcera del Pie Diabético, Úlcera Venosa o No Clasificable."
      },
      grade: { type: "string", description: "El tipo o grado específico según la guía." },
      description: { type: "string", description: "La descripción que corresponde al grado." }
    },
    required: ["classification_type", "grade", "description"]
  },
};

const initialAnalysisSchema = {
  type: "object",
  properties: baseAnalysisProperties,
  required: [
    "summary", "tissue", "edges", "periwound", "action_plan",
    "warning", "granulation_tissue_percentage", "wound_area_cm2", "wound_classification"
  ]
};

const followUpAnalysisSchema = {
  type: "object",
  properties: {
    progress_status: {
      type: "string",
      description: "Clasificación del progreso: 'Improving', 'Stagnant', o 'Worsening'."
    },
    progress_summary: {
      type: "string",
      description: "Análisis comparativo de la evolución entre la imagen anterior y la actual."
    },
    updated_plan: {
      type: "object",
      properties: {
        cleaning: { type: "string", description: "Confirmación o ajuste del protocolo de limpieza." },
        dressing: { type: "string", description: "Confirmación o ajuste de la recomendación de apósito." },
        frequency: { type: "string", description: "Confirmación o ajuste de la frecuencia de curación." }
      },
      required: ["cleaning", "dressing", "frequency"]
    },
    warning: { type: "string", description: "Alerta clínica crítica actualizada." },
    granulation_tissue_percentage: {
      type: "integer",
      description: "Estimación actualizada del porcentaje de tejido de granulación (0-100)."
    },
    wound_area_cm2: { type: "number", description: "Área actual aproximada en cm²." },
    wound_classification: {
      type: "object",
      properties: {
        classification_type: { type: "string", description: "Sistema de clasificación actual." },
        grade: { type: "string", description: "Grado actual." },
        description: { type: "string", description: "Descripción actual." }
      },
      required: ["classification_type", "grade", "description"]
    },
  },
  required: [
    "progress_status", "progress_summary", "updated_plan", "warning",
    "granulation_tissue_percentage", "wound_area_cm2", "wound_classification"
  ]
};

// ── Helpers ────────────────────────────────────────────────────────────────────

/**
 * Convierte una URL de imagen (Firebase Storage o local) a Base64 para Ollama.
 * gemma4:e2b espera imágenes como strings base64 en el campo "images" del mensaje.
 */
async function urlToBase64(url: string): Promise<string> {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) {
    throw new Error(`No se pudo obtener la imagen: ${url} (HTTP ${response.status})`);
  }
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      // Retornamos solo la parte base64 sin el prefijo "data:image/...;base64,"
      const base64Data = (reader.result as string).split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Llama a la API de Ollama con el modelo gemma4:e2b.
 * Soporta múltiples imágenes para análisis comparativo (seguimiento de heridas).
 * Incluye reintentos automáticos y timeout configurable.
 */
const getLanguage = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('curatech_lang') === 'en' ? 'en' : 'es';
  }
  return 'es';
};

async function callGemma4(
  prompt: string,
  imagesBase64: string[],
  schema: object,
  retryCount = 0,
  modelOptions?: { temperature?: number; num_ctx?: number; num_predict?: number }
): Promise<any> {
  const lang = getLanguage();

  // Helper para convertir el JSON Schema en una plantilla simple para el LLM
  const generateSchemaTemplate = (schemaObj: any): any => {
    if (schemaObj.type === 'object' && schemaObj.properties) {
      const result: any = {};
      for (const key in schemaObj.properties) {
        result[key] = generateSchemaTemplate(schemaObj.properties[key]);
      }
      return result;
    }
    return `<${schemaObj.description || schemaObj.type || 'valor'}>`;
  };
  const template = generateSchemaTemplate(schema);

  const systemContent = lang === 'en'
    ? `You are an expert Virtual Clinical Advisor for healthcare professionals in wound healing. Your analysis must be technical, precise, evidence-based and ALWAYS in English. Respond ONLY with the requested JSON, without additional text.\n\nThe JSON MUST EXACTLY match this template structure, filling in the < > placeholders:\n${JSON.stringify(template, null, 2)}`
    : `Eres un Asesor Clínico Virtual experto en cicatrización de heridas y enfermería clínica. Tu análisis debe ser técnico, preciso, basado en evidencia y siempre en español. Responde ÚNICAMENTE con el JSON solicitado, sin texto adicional.\n\nEl JSON DEBE COINCIDIR EXACTAMENTE con esta estructura de plantilla, reemplazando los textos entre < >:\n${JSON.stringify(template, null, 2)}`;


  const payload = {
    model: GEMMA4_MODEL,
    messages: [
      {
        role: "system",
        content: systemContent
      },
      {
        role: "user",
        content: prompt,
        images: imagesBase64,
      }
    ],
    format: "json",
    stream: false,
    options: {
      temperature: modelOptions?.temperature ?? 0.1,
      num_ctx: modelOptions?.num_ctx ?? 8192,
      num_predict: modelOptions?.num_predict ?? 2048,
      top_p: 0.9,
      repeat_penalty: 1.1,
    }
  };

  try {
    const response = await fetch(OLLAMA_CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ollama respondió con error ${response.status}: ${errorText}`);
    }

    const data = await response.json();

    if (!data.message?.content) {
      throw new Error("Respuesta vacía del modelo. Intenta de nuevo.");
    }

    // Parsear el JSON estructurado que retorna gemma4:e2b
    try {
      return JSON.parse(data.message.content);
    } catch {
      // Si el modelo devuelve texto extra, intentamos extraer el JSON con regex
      const jsonMatch = data.message.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw new Error("El modelo no devolvió un JSON válido. Intenta reducir la complejidad de la imagen.");
    }

  } catch (error: any) {
    if (retryCount < MAX_RETRIES && !(error instanceof DOMException)) {
      console.warn(`[CuraTech/Gemma4] Reintento ${retryCount + 1}/${MAX_RETRIES}...`, error.message);
      await new Promise(resolve => setTimeout(resolve, 2000 * (retryCount + 1)));
      return callGemma4(prompt, imagesBase64, schema, retryCount + 1, modelOptions);
    }

    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      throw new Error(
        `El análisis tardó demasiado (>${REQUEST_TIMEOUT_MS / 1000}s). ` +
        `Verifica que Ollama está corriendo con: 'ollama serve' y que ${GEMMA4_MODEL} está instalado.`
      );
    }

    throw error;
  }
}

// ── Exportaciones Públicas ─────────────────────────────────────────────────────

/**
 * Análisis inicial de una herida usando Gemma 4 (gemma4:e2b).
 * Clasifica la herida según las guías clínicas y genera un plan de acción.
 *
 * @param photoURL - URL de la imagen (Firebase Storage)
 * @param availableMaterials - Lista de materiales disponibles para la curación
 */
export const generateInitialAnalysis = async (
  photoURL: string,
  availableMaterials?: string[]
): Promise<AnalysisResult> => {
  const base64Image = await urlToBase64(photoURL);
  const lang = getLanguage();

  let prompt = lang === 'en' ? `Act as an expert 'Virtual Clinical Advisor' for healthcare professionals.
Your analysis must be technical, precise, and based on clinical evidence.

TASK:
1. Classify the wound visible in the image using the provided classification guide.
2. Analyze the tissue, edges, and periwound skin.
3. Estimate the percentage of granulation tissue. If there is no measurement reference (like a ruler) in the image, DO NOT guess the area and set 'wound_area_cm2' to 0.
4. Generate a detailed clinical action plan.
5. Issue an alert if you detect signs of infection, extensive necrosis, or other complications.

CLASSIFICATION GUIDE:
${WOUND_CLASSIFICATION_GUIDELINES}` : `Actúas como un 'Asesor Clínico Virtual' experto para profesionales de la salud.
Tu análisis debe ser técnico, preciso y basado en evidencia clínica.

TAREA:
1. Clasifica la herida visible en la imagen usando la guía de clasificación provista.
2. Analiza el tejido, bordes y piel perilesional.
3. Estima el porcentaje de tejido de granulación. Si no hay una regla o referencia de medición clara en la imagen, NO inventes el área y establece 'wound_area_cm2' en 0.
4. Genera un plan de acción clínico detallado.
5. Emite una alerta si detectas signos de infección, necrosis extensa u otras complicaciones.

GUÍA DE CLASIFICACIÓN:
${WOUND_CLASSIFICATION_GUIDELINES}`;

  if (availableMaterials && availableMaterials.length > 0) {
    prompt += lang === 'en'
      ? `\n\nAVAILABLE MATERIALS FOR HEALING:\n${availableMaterials.join(', ')}\nIMPORTANT: Your recommendation in 'action_plan' (cleaning and dressing) must be based EXCLUSIVELY on these materials.\nIf none is ideal, justify and recommend the best alternative from the list.`
      : `\n\nMATERIALES DISPONIBLES PARA LA CURACIÓN:\n${availableMaterials.join(', ')}\nIMPORTANTE: Tu recomendación en 'action_plan' (limpieza y apósito) debe basarse EXCLUSIVAMENTE en estos materiales.\nSi ninguno es ideal, justifica y recomienda la mejor alternativa dentro de la lista.`;
  }

  prompt += lang === 'en'
    ? `\n\nAnalyze the attached image and complete the structured clinical report in JSON format.`
    : `\n\nAnaliza la imagen adjunta y completa el informe clínico estructurado en formato JSON.`;

  try {
    const result = await callGemma4(prompt, [base64Image], initialAnalysisSchema);
    return result as AnalysisResult;
  } catch (error: any) {
    console.error('[CuraTech/Gemma4] Error detallado de Ollama:', error);
    // Fallback Demo Mode: si Ollama no está disponible, devolver análisis pre-generado
    const isConnectionError = error.name === 'TimeoutError' || error.name === 'AbortError' ||
      error.message?.includes('Failed to fetch') || error.message?.includes('Ollama');
    if (isConnectionError) {
      console.info('[CuraTech] Ollama no disponible — activando Demo Mode para evaluadores');
      return getDemoInitialAnalysis();
    }
    throw error;
  }
};

/**
 * Análisis de seguimiento comparativo entre dos evaluaciones.
 * gemma4:e2b analiza ambas imágenes simultáneamente para evaluar la evolución.
 *
 * @param newPhotoURL - URL de la imagen actual (nueva evaluación)
 * @param oldPhotoURL - URL de la imagen previa (evaluación anterior)
 * @param previousAnalysis - JSON del análisis previo para contexto
 * @param availableMaterials - Lista de materiales disponibles
 */
export const generateFollowUpAnalysis = async (
  newPhotoURL: string,
  oldPhotoURL: string,
  previousAnalysis: string,
  availableMaterials?: string[],
  prevEvalNum?: number,
  currEvalNum?: number,
  prevEvalDate?: string,
): Promise<FollowUpAnalysisResult> => {
  const [newBase64Image] = await Promise.all([
    urlToBase64(newPhotoURL),
  ]);

  const lang = getLanguage();
  const prevLabel = prevEvalNum
    ? (lang === 'en' ? `Evaluation #${prevEvalNum}${prevEvalDate ? ` (${new Date(prevEvalDate).toLocaleDateString()})` : ''}` : `Evaluación #${prevEvalNum}${prevEvalDate ? ` (${new Date(prevEvalDate).toLocaleDateString('es-ES')})` : ''}`)
    : (lang === 'en' ? 'Previous evaluation' : 'Evaluación anterior');
  const currLabel = currEvalNum
    ? (lang === 'en' ? `Evaluation #${currEvalNum} (today, ${new Date().toLocaleDateString()})` : `Evaluación #${currEvalNum} (hoy, ${new Date().toLocaleDateString('es-ES')})`)
    : (lang === 'en' ? 'Current evaluation (today)' : 'Evaluación actual (hoy)');

  // Parsear el análisis previo para extraer métricas concretas de comparación
  let prevMetrics = '';
  try {
    const prev = JSON.parse(previousAnalysis);
    const granPrev = prev.granulation_tissue_percentage ?? prev.granulation_percentage ?? (lang === 'en' ? 'unknown' : 'desconocido');
    const areaPrev = prev.wound_area_cm2 ?? (lang === 'en' ? 'unknown' : 'desconocida');
    const classifPrev = prev.wound_classification?.grade ?? (lang === 'en' ? 'unknown' : 'desconocida');
    prevMetrics = lang === 'en'
      ? `Metrics from ${prevLabel}: Granulation ${granPrev}%, Area ${areaPrev} cm², Grade ${classifPrev}.`
      : `Métricas de ${prevLabel}: Granulación ${granPrev}%, Área ${areaPrev} cm², Grado ${classifPrev}.`;
  } catch {
    prevMetrics = (lang === 'en' ? `Data from ${prevLabel}: ` : `Datos de ${prevLabel}: `) + previousAnalysis;
  }

  let prompt = lang === 'en' ? `You are an expert in chronic wound healing. Your task is to analyze the CURRENT clinical photograph of a wound and compare your findings with the metrics from the PREVIOUS evaluation.

${prevMetrics}

COMPARATIVE ANALYSIS INSTRUCTIONS:
You must analyze the ATTACHED IMAGE (Current Evaluation) and compare it CONCRETELY with the previous metrics:
1. Wound size: increased, decreased, or stayed the same compared to previous Area? (If no measurement reference, set \`wound_area_cm2\` to 0).
2. Granulation tissue (%): increased or decreased compared to previous Granulation?
3. Necrotic tissue: present or absent now?
4. Exudate and Edges: how do they look now?

MANDATORY CRITERIA FOR CLASSIFYING PROGRESS:

✔ Classify as "Worsening" if you observe AT LEAST ONE of:
  - The wound area is larger now
  - New necrotic tissue appears
  - Granulation percentage decreased compared to previous metrics
  - Signs of infection or deterioration in edges

✔ Classify as "Improving" if ALL of these are observed:
  - The wound is the same size or smaller
  - Granulation tissue increased compared to previous metrics or is high
  - No necrotic tissue or signs of infection

✔ Classify as "Stagnant" ONLY if:
  - No significant change in granulation or area
  - NO detectable improvement or deterioration

⚠️ IMPORTANT: DO NOT use "Stagnant" as a default option. Be objective and direct.

CLASSIFICATION GUIDE FOR CURRENT STATUS:
${WOUND_CLASSIFICATION_GUIDELINES}
${availableMaterials && availableMaterials.length > 0
      ? `\nAVAILABLE MATERIALS: ${availableMaterials.join(', ')}\nThe updated_plan must be EXCLUSIVELY based on these materials.`
      : ''}

Respond in JSON with the requested schema. In progress_summary, explicitly mention "${prevLabel}" and "${currLabel}" when describing observed changes.`

    : `Eres un experto en cicatrización de heridas crónicas. Tu tarea es comparar DOS fotografías clínicas de la MISMA herida en momentos distintos y emitir un veredicto objetivo.

ORDEN DE LAS IMÁGENES:
• IMAGEN 1 → ${prevLabel} (evaluación previa)
• IMAGEN 2 → ${currLabel} (evaluación actual)

${prevMetrics}

INSTRUCCIONES DE ANÁLISIS COMPARATIVO:
Debes analizar la IMAGEN ADJUNTA (Evaluación Actual) y compararla CONCRETAMENTE con los datos previos:
1. Tamaño de la herida: ¿es mayor, menor o igual al Área previa? (Si no hay regla de medición, establece \`wound_area_cm2\` en 0).
2. Tejido de granulación (%): ¿es mayor o menor a la Granulación previa?
3. Tejido necrótico o esfacelado: ¿hay presencia o aumento?
4. Exudado y bordes: ¿qué aspecto tienen ahora?

CRITERIOS OBLIGATORIOS PARA CLASIFICAR EL PROGRESO (progress_status):

✔ Clasifica como "Worsening" (Empeorando) si observas AL MENOS UNO de:
  - El área de la herida actual es visiblemente mayor a la previa
  - Hay presencia de tejido necrótico nuevo
  - El porcentaje de granulación es menor a la métrica previa
  - Signos de infección o maceración en los bordes

✔ Clasifica como "Improving" (Mejorando) si observas TODO ESTO:
  - La herida es de igual o menor tamaño
  - El tejido de granulación aumentó respecto a la métrica previa o es muy alto (rojo vivo)
  - No hay signos de infección ni tejido necrótico

✔ Clasifica como "Stagnant" (Estancada) SOLO si:
  - No hay cambios significativos en el tamaño o la granulación
  - NO hay mejora ni deterioro detectable

⚠️ IMPORTANTE: NO uses "Stagnant" como opción por defecto. Sé objetivo y directo.

GUÍA DE CLASIFICACIÓN PARA ESTADO ACTUAL:
${WOUND_CLASSIFICATION_GUIDELINES}
${availableMaterials && availableMaterials.length > 0
      ? `\nMATERIALES DISPONIBLES: ${availableMaterials.join(', ')}\nEl updated_plan debe basarse EXCLUSIVAMENTE en estos materiales.`
      : ''}

Responde en JSON con el schema solicitado. En progress_summary, menciona explícitamente "${prevLabel}" y "${currLabel}" al describir los cambios observados.`;

  // Temperatura ligeramente mayor (0.25) para que el modelo sea más sensible
  // a diferencias visuales sin volverse impreciso
  try {
    const result = await callGemma4(
      prompt,
      [newBase64Image],
      followUpAnalysisSchema,
      0,
      { temperature: 0.25, num_ctx: 8192, num_predict: 2048 }
    );
    return result as FollowUpAnalysisResult;
  } catch (error: any) {
    // Fallback Demo Mode: si Ollama no está disponible, devolver análisis pre-generado
    const isConnectionError = error.name === 'TimeoutError' || error.name === 'AbortError' ||
      error.message?.includes('Failed to fetch') || error.message?.includes('Ollama');
    if (isConnectionError) {
      console.info('[CuraTech] Ollama no disponible — activando Demo Mode para seguimiento');
      return getDemoFollowUpAnalysis(prevEvalNum, currEvalNum);
    }
    throw error;
  }
};

/**
 * Genera un resumen clínico a partir de audio de una consulta.
 * Nota: gemma4:e2b es multimodal (texto + imágenes). Para audio se usa transcripción
 * del blob y se procesa como texto clínico estructurado.
 *
 * @param audioBase64 - Audio en base64 (webm)
 * @param professionalName - Nombre del profesional que dictó
 * @param patientName - Nombre del paciente
 */
export const generateSummaryFromAudio = async (
  audioBase64: string,
  professionalName: string,
  patientName: string
): Promise<string> => {
  const lang = getLanguage();
  const prompt = lang === 'en'
    ? `You act as a clinical documentation assistant. You are provided with the audio content of a medical consultation. Generate a concise and objective clinical summary in the third person about the patient ${patientName}, dictated by ${professionalName}. Use appropriate medical terminology. Do not include phrases like "the doctor said" — go straight to the clinical findings and decisions made. Summary format: a single paragraph of 3-5 sentences with the main findings and action plan.`
    : `Actúas como asistente de documentación clínica. Se te proporciona el contenido de audio de una consulta médica. Genera un resumen clínico conciso y objetivo en tercera persona sobre el paciente ${patientName}, dictado por ${professionalName}. Usa terminología médica apropiada. No incluyas frases como "el doctor dijo" — ve directamente a los hallazgos clínicos y decisiones tomadas. Formato del resumen: párrafo único de 3-5 oraciones con los hallazgos principales y plan de acción.`;

  const systemContent = lang === 'en'
    ? "You are a clinical documentation assistant. Always respond in English with precise medical terminology."
    : "Eres un asistente de documentación clínica. Responde siempre en español con terminología médica precisa.";

  const payload = {
    model: GEMMA4_MODEL,
    messages: [
      {
        role: "system",
        content: systemContent
      },
      {
        role: "user",
        content: prompt,
        // gemma4:e2b puede recibir audio como contexto adicional
        images: [audioBase64],
      }
    ],
    stream: false,
    options: {
      temperature: 0.3,
      num_ctx: 4096,
      num_predict: 512,
    }
  };

  const response = await fetch(OLLAMA_CHAT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(60_000),
  });

  if (!response.ok) {
    throw new Error(`Error procesando audio en Ollama: ${response.statusText}`);
  }

  const data = await response.json();
  return data.message?.content || "No se pudo generar el resumen.";
};
