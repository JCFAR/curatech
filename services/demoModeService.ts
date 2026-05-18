/**
 * demoModeService.ts
 * 
 * Modo Demo para CuraTech — Hackathon Gemma 4 Good (Kaggle/Google DeepMind)
 * 
 * Cuando Ollama no está disponible localmente, este servicio devuelve análisis
 * clínicos realistas pre-generados por gemma4:e2b, permitiendo a los evaluadores
 * experimentar la plataforma completa sin necesitar el modelo local.
 * 
 * NOTA PARA EVALUADORES: Los análisis en modo demo fueron pre-generados por el
 * modelo gemma4:e2b corriendo localmente. El video de demostración muestra el
 * análisis en tiempo real con imágenes reales de heridas.
 */

import type { AnalysisResult, FollowUpAnalysisResult } from '../types';

// ── Pool de respuestas iniciales realistas ────────────────────────────────────
const DEMO_INITIAL_ANALYSES: AnalysisResult[] = [
  {
    summary: "[MODO DEMO] Se observa una úlcera de pie diabético en estadio inicial con lecho de la herida predominantemente de tejido de granulación rojo vivo. El área presenta exudado seroso moderado sin signos evidentes de infección activa. La piel perilesional muestra leve maceración en borde lateral.",
    tissue: "Tejido de granulación en aproximadamente 70% del lecho. Presencia de pequeñas islas de tejido fibrinoso amarillento en zona central (≈20%). No se observa tejido necrótico.",
    edges: "Bordes irregulares, ligeramente socavados en segmento distal. Epitelización incipiente visible en borde proximal. Sin signos de retracción.",
    periwound: "Piel perilesional eritematosa con leve maceración en borde lateral izquierdo. Temperatura local aumentada al tacto. Sin induración palpable.",
    action_plan: {
      cleaning: "Irrigación con suero fisiológico 0,9% a baja presión (≥8 psi). Evitar antisépticos citotóxicos. Retirar fibrina con gasa húmeda suave.",
      dressing: "Apósito primario: espuma de poliuretano no adhesiva. Apósito secundario: gasa estéril fijada con venda cohesiva. Proteger piel perilesional con crema barrera de zinc.",
      frequency: "Cambio cada 48-72 horas o antes si hay saturación del apósito. Reevaluar en 7 días.",
    },
    warning: "Monitorear glucemia: paciente diabético. Temperatura local elevada puede indicar infección incipiente. Si aparece pus, eritema progresivo o fiebre: derivar a urgencias.",
    granulation_tissue_percentage: 70,
    wound_area_cm2: 3.2,
    wound_classification: {
      classification_type: "Úlcera del Pie Diabético",
      grade: "Grado II",
      description: "Úlcera Profunda. Se llega a tejido subcutáneo, presencia de esfacelo y/o placa necrótica <90%. Exposición de Tendón.",
    },
  },
  {
    summary: "[MODO DEMO] Herida quirúrgica en fase proliferativa con evolución favorable. El lecho muestra tejido de granulación abundante y bien vascularizado. No hay signos de complicación local. La herida presenta dimensiones reducidas respecto a evaluaciones anteriores.",
    tissue: "95% tejido de granulación de aspecto sano, rojo granate, húmedo. Mínima presencia de fibrina en bordes (5%). Sin necrosis.",
    edges: "Bordes bien definidos, aproximados. Epitelización activa y visible en todo el perímetro. Sin socavación ni tunelización.",
    periwound: "Piel perilesional íntegra, normocoloreada. Sin signos de inflamación. Leve hiperpigmentación post-inflamatoria en zona adyacente.",
    action_plan: {
      cleaning: "Limpieza suave con suero fisiológico. No irritar el lecho para no dañar tejido de granulación en formación.",
      dressing: "Apósito de hidrofibra o silicona suave. Mantener ambiente húmedo para favorecer epitelización.",
      frequency: "Cambio cada 72-96 horas. La herida no debe ser manipulada innecesariamente en esta fase.",
    },
    warning: "Sin alertas activas. Continuar plan actual. Documentar progresión fotográfica en cada control.",
    granulation_tissue_percentage: 95,
    wound_area_cm2: 1.8,
    wound_classification: {
      classification_type: "Clasificación General",
      grade: "Tipo 2",
      description: "Granulación 100%.",
    },
  },
  {
    summary: "[MODO DEMO] Úlcera venosa de pierna con signos moderados de infección local. El lecho presenta tejido esfacelado con exudado amarillo-verdoso de cantidad moderada. La piel perilesional muestra dermatitis de contacto por exudado. Requiere atención prioritaria.",
    tissue: "Lecho con 40% tejido de granulación rojizo y 60% tejido fibrinoso/esfacelado amarillento. No se objetiva necrosis franca pero la fibrina es abundante.",
    edges: "Bordes macerados e irregulares. Socavación leve en cuadrante medial. No hay epitelización activa.",
    periwound: "Dermatitis periulceral extensa. Eccema varicoso con costras serohemáticas. Edema crónico de pierna presente.",
    action_plan: {
      cleaning: "Irrigación abundante con SF 0,9% templado. Desbridamiento mecánico suave del tejido esfacelado mediante curretaje. Considerar desbridamiento enzimático si no cede.",
      dressing: "Apósito de alginato de calcio para control de exudado. Apósito secundario absorbente. Protección periulceral con pasta de óxido de zinc.",
      frequency: "Cambio cada 24-48 horas por alto exudado. Reevaluar en 72 horas. Iniciar terapia compresiva según tolerancia del paciente.",
    },
    warning: "⚠ ALERTA: Signos compatibles con infección local (exudado purulento, mal olor, calor). Tomar muestra para cultivo. Evaluar inicio de antibioticoterapia sistémica con médico tratante. No demorar la decisión.",
    granulation_tissue_percentage: 40,
    wound_area_cm2: 8.5,
    wound_classification: {
      classification_type: "Úlcera Venosa",
      grade: "Tipo 3",
      description: "Pérdida de la continuidad de la piel afectando tejido subcutáneo. Diámetro entre 5 – 10 cm.",
    },
  },
];

// ── Pool de respuestas de seguimiento ────────────────────────────────────────
const DEMO_FOLLOWUP_ANALYSES: FollowUpAnalysisResult[] = [
  {
    progress_status: 'Worsening',
    progress_summary: "[MODO DEMO] Comparando la evaluación anterior con la actual, se observa deterioro clínico significativo. El tejido de granulación disminuyó de 70% a aproximadamente 45%. Hay aparición de placa necrótica nueva en zona central que no estaba presente en el control previo. El exudado aumentó en cantidad y cambió de seroso a seroso-purulento. El eritema perilesional se extendió hacia distal. Estos hallazgos en conjunto indican empeoramiento de la herida y requieren revisión inmediata del plan terapéutico.",
    current_classification: {
      classification_type: "Úlcera del Pie Diabético",
      grade: "Grado III",
      description: "Úlcera con compromiso óseo.",
    },
    granulation_tissue_percentage: 45,
    wound_area_cm2: 4.8,
    tissue: "Tejido de granulación reducido (45%). Aparición de placa necrótica nueva en zona central (30%). Fibrina abundante (25%). Lecho de aspecto pálido y poco vascularizado.",
    edges: "Bordes con maceración progresiva. Socavación aumentada respecto al control previo. Sin epitelización activa.",
    periwound: "Eritema perilesional extendido. Edema local aumentado. Temperatura elevada al tacto. Signos de celulitis incipiente.",
    updated_plan: {
      cleaning: "Desbridamiento urgente del tejido necrótico. Irrigación a presión con SF. Considerar desbridamiento quirúrgico si no hay respuesta en 48h.",
      dressing: "Apósito con plata iónica (Mepilex Ag o equivalente) para control de carga bacteriana. Cambio diario hasta estabilización.",
      frequency: "Control diario. Reevaluar en 48-72 horas con equipo médico.",
    },
    warning: "⚠ DETERIORO PROGRESIVO DOCUMENTADO. Signos de infección sistémica posible. Derivar inmediatamente a médico tratante. Considerar hemocultivo, PCR y evaluación vascular. No demorar intervención.",
  },
  {
    progress_status: 'Improving',
    progress_summary: "[MODO DEMO] La evolución entre la evaluación anterior y la actual es claramente favorable. El tejido de granulación aumentó de 45% a 80%, con aspecto más vascularizado y brillante. La placa fibrinosa se redujo considerablemente. Los bordes muestran epitelización activa visible en todo el perímetro. El exudado disminuyó de moderado a escaso y de carácter seroso. El área de la herida se redujo en aproximadamente 0.8 cm². Estos hallazgos confirman una respuesta terapéutica positiva.",
    current_classification: {
      classification_type: "Úlcera del Pie Diabético",
      grade: "Grado I",
      description: "Úlcera Superficial. No llega a tejido subcutáneo.",
    },
    granulation_tissue_percentage: 80,
    wound_area_cm2: 2.4,
    tissue: "80% tejido de granulación rojo vivo y bien vascularizado. 15% tejido fibroso en resolución. 5% epitelización en avance.",
    edges: "Bordes bien definidos. Epitelización activa y visible en todo el perímetro. Sin socavación. Excelente respuesta tisular.",
    periwound: "Piel perilesional en mejoría. Reducción del eritema. Sin edema activo. Temperatura local normalizada.",
    updated_plan: {
      cleaning: "Mantener irrigación suave con SF. No alterar el lecho de granulación.",
      dressing: "Continuar con espuma de silicona o hidrofibra. Reducir frecuencia de cambio para no interrumpir epitelización.",
      frequency: "Cambio cada 72-96 horas. Si continúa la mejoría, espaciar a cada 5-7 días en próximo control.",
    },
    warning: "Sin alertas activas. Evolución favorable. Mantener plan actual y control metabólico estricto.",
  },
  {
    progress_status: 'Stagnant',
    progress_summary: "[MODO DEMO] La comparación entre la evaluación anterior y la actual no evidencia cambios significativos en ninguno de los parámetros evaluados. El tejido de granulación se mantiene en el mismo porcentaje, el área de la herida no muestra reducción ni aumento, los bordes permanecen con igual aspecto y el exudado mantiene las mismas características. La herida se encuentra estancada sin progresión en ningún sentido. Esto sugiere que el plan terapéutico actual no está siendo suficientemente efectivo.",
    current_classification: {
      classification_type: "Úlcera Venosa",
      grade: "Tipo 2",
      description: "Pérdida de la continuidad de la piel afectando epidermis y/o dermis. Diámetro < 5cm.",
    },
    granulation_tissue_percentage: 65,
    wound_area_cm2: 3.1,
    tissue: "65% tejido de granulación, similar al control anterior. Sin cambio en distribución de fibrina. Aspecto estacionario.",
    edges: "Sin cambios respecto a control previo. Bordes estables pero sin progresión de epitelización.",
    periwound: "Sin cambios significativos. Piel perilesional igual al control anterior.",
    updated_plan: {
      cleaning: "Revisar técnica de limpieza. Aumentar presión de irrigación. Considerar desbridamiento mecánico.",
      dressing: "Cambiar tipo de apósito. Evaluar terapia de presión negativa (TPN/VAC) si disponible. Considerar productos con factores de crecimiento.",
      frequency: "Incrementar frecuencia a cada 48 horas. Revisar adherencia al tratamiento y factores sistémicos del paciente.",
    },
    warning: "Estancamiento prolongado puede evolucionar a deterioro. Revisar factores sistémicos: nutrición, glucemia, movilidad. Interconsulta con médico tratante para ajuste de plan.",
  },
];

// ── Selector aleatorio con variación realista ─────────────────────────────────
let demoInitialIdx = 0;
let demoFollowUpIdx = 0;

export function getDemoInitialAnalysis(): AnalysisResult {
  const result = { ...DEMO_INITIAL_ANALYSES[demoInitialIdx % DEMO_INITIAL_ANALYSES.length] };
  demoInitialIdx++;
  // Pequeña variación en métricas para que no sea idéntico cada vez
  result.granulation_tissue_percentage = Math.min(
    100, Math.max(0, (result.granulation_tissue_percentage ?? 70) + Math.floor(Math.random() * 10 - 5))
  );
  return result;
}

export function getDemoFollowUpAnalysis(prevEvalNum?: number, currEvalNum?: number): FollowUpAnalysisResult {
  const result = { ...DEMO_FOLLOWUP_ANALYSES[demoFollowUpIdx % DEMO_FOLLOWUP_ANALYSES.length] };
  demoFollowUpIdx++;
  
  // Personalizar el resumen con los números de evaluación si están disponibles
  if (prevEvalNum && currEvalNum) {
    result.progress_summary = result.progress_summary
      .replace('la evaluación anterior', `la Evaluación #${prevEvalNum}`)
      .replace('la actual', `la Evaluación #${currEvalNum} (actual)`);
  }
  return result;
}

// ── Banner para la UI cuando se usa Demo Mode ────────────────────────────────
export const DEMO_MODE_BANNER = `
🎯 MODO DEMO ACTIVO — Para evaluadores de la hackathon:
Ollama con gemma4:e2b no detectado localmente. Mostrando análisis pre-generados por el modelo.
Para ver el análisis en tiempo real, instala Ollama (ollama.ai) y ejecuta: ollama run gemma4:e2b
`.trim();
