import React from 'react';
import { Page, Text, View, Document, StyleSheet, Image } from '@react-pdf/renderer';
import { Patient, Wound, CurationRecord } from '../types';

// ── Estilos ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  page: {
    padding: 45,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#1a1a2e',
    backgroundColor: '#ffffff',
  },

  // Encabezado
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottom: '2pt solid #1a2a6c',
    paddingBottom: 12,
    marginBottom: 18,
  },
  brand: { fontSize: 24, fontWeight: 'bold', color: '#1a2a6c', letterSpacing: 1 },
  brandSub: { fontSize: 8, color: '#666', marginTop: 2 },
  headerRight: { alignItems: 'flex-end' },
  docTitle: { fontSize: 13, fontWeight: 'bold', color: '#1a2a6c' },
  docNumber: { fontSize: 8, color: '#888', marginTop: 2 },
  docDate: { fontSize: 8, color: '#888', marginTop: 1 },

  // Sección de datos (2 columnas)
  twoCol: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 },
  col: {
    width: '48%',
    backgroundColor: '#f4f6fb',
    padding: 12,
    borderRadius: 4,
    borderLeft: '3pt solid #1a2a6c',
  },
  colTitle: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#1a2a6c',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 7,
    borderBottom: '0.5pt solid #c0cce0',
    paddingBottom: 3,
  },
  row: { flexDirection: 'row', marginBottom: 3 },
  label: { width: '38%', fontSize: 8, fontWeight: 'bold', color: '#555' },
  value: { width: '62%', fontSize: 8, color: '#222' },

  // Separador de sección
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#1a2a6c',
    backgroundColor: '#eef1f8',
    padding: '5 10',
    borderRadius: 3,
    marginBottom: 8,
    marginTop: 14,
  },

  // Párrafos de texto clínico
  paragraph: { fontSize: 9, lineHeight: 1.6, color: '#333', marginBottom: 6 },
  italic: { fontSize: 8, fontStyle: 'italic', color: '#666', lineHeight: 1.5 },

  // Tabla de evolución
  table: { marginBottom: 10 },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#1a2a6c',
    padding: '5 8',
    borderRadius: 3,
    marginBottom: 2,
  },
  tableHeaderCell: { fontSize: 8, fontWeight: 'bold', color: '#fff' },
  tableRow: {
    flexDirection: 'row',
    padding: '5 8',
    borderBottom: '0.5pt solid #e2e8f0',
    alignItems: 'center',
  },
  tableRowAlt: {
    flexDirection: 'row',
    padding: '5 8',
    backgroundColor: '#f8faff',
    borderBottom: '0.5pt solid #e2e8f0',
    alignItems: 'center',
  },
  tableCell: { fontSize: 8, color: '#333' },

  // Badge de estado
  badgeWorsening: {
    backgroundColor: '#fee2e2', color: '#b91c1c',
    padding: '2 6', borderRadius: 10, fontSize: 7, fontWeight: 'bold',
  },
  badgeImproving: {
    backgroundColor: '#dcfce7', color: '#15803d',
    padding: '2 6', borderRadius: 10, fontSize: 7, fontWeight: 'bold',
  },
  badgeStagnant: {
    backgroundColor: '#fef9c3', color: '#854d0e',
    padding: '2 6', borderRadius: 10, fontSize: 7, fontWeight: 'bold',
  },
  badgeInitial: {
    backgroundColor: '#e0e7ff', color: '#3730a3',
    padding: '2 6', borderRadius: 10, fontSize: 7, fontWeight: 'bold',
  },

  // Imágenes comparativas
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  photoItem: { width: '23%' },
  photoImg: { width: '100%', height: 80, objectFit: 'cover', borderRadius: 3 },
  photoLabel: { fontSize: 7, color: '#888', textAlign: 'center', marginTop: 2 },

  // Cuadro plan terapéutico
  planBox: {
    backgroundColor: '#f0f7ff',
    borderLeft: '3pt solid #3b82f6',
    padding: 12,
    borderRadius: 4,
    marginBottom: 8,
  },
  planRow: { flexDirection: 'row', marginBottom: 4 },
  planLabel: { width: '22%', fontSize: 8, fontWeight: 'bold', color: '#1e40af' },
  planValue: { width: '78%', fontSize: 8, color: '#1e3a5f' },

  // Alerta
  alert: {
    backgroundColor: '#fef2f2',
    borderLeft: '3pt solid #ef4444',
    padding: 10,
    borderRadius: 4,
    marginBottom: 10,
  },
  alertTitle: { fontSize: 9, fontWeight: 'bold', color: '#991b1b', marginBottom: 3 },
  alertText: { fontSize: 8, color: '#7f1d1d', lineHeight: 1.4 },

  // Conclusión
  conclusionBox: {
    backgroundColor: '#f8fafc',
    border: '1pt solid #cbd5e1',
    padding: 12,
    borderRadius: 4,
    marginTop: 6,
  },

  // Firma
  signatureBlock: {
    marginTop: 20,
    paddingTop: 12,
    borderTop: '1pt solid #e0e0e0',
    alignItems: 'center',
  },
  signatureImg: { width: 180, height: 55, objectFit: 'contain', marginTop: 6 },

  // Disclaimer
  disclaimer: {
    marginTop: 18,
    padding: 10,
    backgroundColor: '#fffbeb',
    border: '0.5pt solid #fcd34d',
    borderRadius: 4,
  },
  disclaimerTitle: { fontSize: 8, fontWeight: 'bold', color: '#92400e', marginBottom: 3 },
  disclaimerText: { fontSize: 7, color: '#b45309', lineHeight: 1.4 },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 18,
    left: 45,
    right: 45,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTop: '0.5pt solid #e0e0e0',
    paddingTop: 4,
  },
  footerText: { fontSize: 7, color: '#aaa' },
});

// ── Helpers ──────────────────────────────────────────────────────────────────
const calculateAge = (dob?: string) => {
  if (!dob) return 'No registrada';
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (today.getMonth() - birth.getMonth() < 0 ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age--;
  return `${age} años`;
};

const fmt = (d: string) => new Date(d).toLocaleDateString('es-ES');
const fmtLong = (d: string) => new Date(d).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });

const getLastAnalysis = (records: CurationRecord[]) => {
  for (let i = records.length - 1; i >= 0; i--) {
    if (records[i].analysis) return records[i].analysis!;
  }
  return null;
};

const getFirstAnalysis = (records: CurationRecord[]) => {
  for (let i = 0; i < records.length; i++) {
    if (records[i].analysis) return records[i].analysis!;
  }
  return null;
};

const getAllWarnings = (records: CurationRecord[]) =>
  records
    .filter(r => r.analysis?.warning && r.analysis.warning.trim() !== '')
    .map(r => ({ date: r.date, warning: r.analysis!.warning! }));

const statusBadge = (status?: string) => {
  if (!status) return styles.badgeInitial;
  if (status === 'Worsening') return styles.badgeWorsening;
  if (status === 'Improving') return styles.badgeImproving;
  return styles.badgeStagnant;
};

const statusLabel = (status?: string, isFirst?: boolean) => {
  if (isFirst) return 'Evaluación inicial';
  if (status === 'Worsening') return 'Empeorando';
  if (status === 'Improving') return 'Mejorando';
  if (status === 'Stagnant') return 'Estancada';
  return 'Sin datos';
};

// ── Generador de conclusión clínica ─────────────────────────────────────────
const buildConclusion = (records: CurationRecord[], wound: Wound): string => {
  const total = records.length;
  if (total === 0) return 'Sin atenciones registradas.';

  const first = getFirstAnalysis(records);
  const last = getLastAnalysis(records);
  const lastRecord = records[records.length - 1];

  const evolution = lastRecord.isFollowUp && last
    ? (last.progress_status === 'Improving'
      ? 'con tendencia favorable en su evolución clínica'
      : last.progress_status === 'Worsening'
        ? 'con deterioro progresivo que requiere reevaluación del plan terapéutico'
        : 'con evolución estancada, sin cambios significativos en el período observado')
    : 'en evaluación inicial, sin datos comparativos disponibles';

  const classification = last?.wound_classification
    ? `${last.wound_classification.classification_type} — ${last.wound_classification.grade}`
    : 'sin clasificación registrada';

  const gran = last?.granulation_tissue_percentage ?? first?.granulation_tissue_percentage;
  const area = last?.wound_area_cm2 ?? first?.wound_area_cm2;

  const warnings = getAllWarnings(records);
  const warnText = warnings.length > 0
    ? ` Durante el seguimiento se registraron ${warnings.length} alerta(s) clínica(s) que requieren atención.`
    : '';

  return `El paciente presenta una lesión (${wound.name}) registrada el ${fmtLong(wound.startDate)}, ` +
    `con un total de ${total} evaluación(es) documentada(s) en el período hasta el ${fmtLong(lastRecord.date)}. ` +
    `La herida se clasifica como ${classification}${gran !== undefined ? `, con un ${gran}% de tejido de granulación` : ''}` +
    `${area !== undefined ? ` y un área aproximada de ${area} cm²` : ''}. ` +
    `La evolución es ${evolution}.${warnText} ` +
    `El plan terapéutico vigente ha sido documentado y se recomienda continuar con el seguimiento periódico según indicación clínica.`;
};

// ── Componente Principal ─────────────────────────────────────────────────────
interface WoundReportPDFProps {
  patient: Patient;
  wound: Wound;
}

const WoundReportPDF: React.FC<WoundReportPDFProps> = ({ patient, wound }) => {
  const records = wound.records ?? [];
  const lastAnalysis = getLastAnalysis(records);
  const firstAnalysis = getFirstAnalysis(records);
  const lastRecord = records[records.length - 1];
  const firstRecord = records[0];
  const warnings = getAllWarnings(records);
  const docNum = `CT-${patient.id?.slice(0, 6).toUpperCase()}-${wound.id?.slice(0, 4).toUpperCase()}-${new Date().getFullYear()}`;

  return (
    <Document>
      <Page size="A4" style={styles.page}>

        {/* ── ENCABEZADO ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>CuraTech</Text>
            <Text style={styles.brandSub}>Inteligencia Clínica en Cuidado de Heridas</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.docTitle}>INFORME MÉDICO CLÍNICO</Text>
            <Text style={styles.docNumber}>N° {docNum}</Text>
            <Text style={styles.docDate}>Emitido: {new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}</Text>
          </View>
        </View>

        {/* ── I. ANTECEDENTES DEL PACIENTE Y LESIÓN ── */}
        <Text style={styles.sectionTitle}>I.  Identificación del Paciente y de la Lesión</Text>
        <View style={styles.twoCol}>
          <View style={styles.col}>
            <Text style={styles.colTitle}>Datos del Paciente</Text>
            <View style={styles.row}><Text style={styles.label}>Nombre:</Text><Text style={styles.value}>{patient.name}</Text></View>
            <View style={styles.row}><Text style={styles.label}>Edad:</Text><Text style={styles.value}>{calculateAge(patient.dateOfBirth)}</Text></View>
            <View style={styles.row}><Text style={styles.label}>Dx. Principal:</Text><Text style={styles.value}>{patient.primaryDiagnosis || 'No registrado'}</Text></View>
            <View style={styles.row}><Text style={styles.label}>Alergias:</Text><Text style={styles.value}>{patient.allergies || 'No registradas'}</Text></View>
            <View style={styles.row}><Text style={styles.label}>Profesional:</Text><Text style={styles.value}>{patient.userName || 'No registrado'}</Text></View>
          </View>
          <View style={styles.col}>
            <Text style={styles.colTitle}>Datos de la Lesión</Text>
            <View style={styles.row}><Text style={styles.label}>Lesión:</Text><Text style={styles.value}>{wound.name}</Text></View>
            <View style={styles.row}><Text style={styles.label}>F. Inicio:</Text><Text style={styles.value}>{fmtLong(wound.startDate)}</Text></View>
            <View style={styles.row}><Text style={styles.label}>N° Evaluaciones:</Text><Text style={styles.value}>{records.length}</Text></View>
            {firstRecord && <View style={styles.row}><Text style={styles.label}>Primera Atención:</Text><Text style={styles.value}>{fmt(firstRecord.date)}</Text></View>}
            {lastRecord && <View style={styles.row}><Text style={styles.label}>Última Atención:</Text><Text style={styles.value}>{fmt(lastRecord.date)}</Text></View>}
          </View>
        </View>

        {/* ── II. DIAGNÓSTICO Y ESTADO ACTUAL ── */}
        <Text style={styles.sectionTitle}>II.  Diagnóstico y Estado Actual de la Herida</Text>
        {lastAnalysis ? (
          <>
            {lastAnalysis.wound_classification && (
              <View style={styles.row}>
                <Text style={styles.label}>Clasificación:</Text>
                <Text style={styles.value}>
                  {lastAnalysis.wound_classification.classification_type} — Grado {lastAnalysis.wound_classification.grade}: {lastAnalysis.wound_classification.description}
                </Text>
              </View>
            )}
            <View style={[styles.twoCol, { marginTop: 8 }]}>
              <View style={styles.col}>
                <Text style={styles.colTitle}>Tejido y Lecho</Text>
                <Text style={styles.italic}>{lastAnalysis.tissue || 'Sin datos'}</Text>
              </View>
              <View style={styles.col}>
                <Text style={styles.colTitle}>Bordes y Piel Perilesional</Text>
                <Text style={styles.italic}>{lastAnalysis.edges || 'Sin datos'}{lastAnalysis.periwound ? `\n${lastAnalysis.periwound}` : ''}</Text>
              </View>
            </View>
            <View style={[styles.twoCol, { marginTop: 4 }]}>
              <View style={[styles.col, { alignItems: 'center' }]}>
                <Text style={styles.colTitle}>Tejido de Granulación</Text>
                <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#1a2a6c' }}>
                  {lastAnalysis.granulation_tissue_percentage ?? '—'}%
                </Text>
              </View>
              <View style={[styles.col, { alignItems: 'center' }]}>
                <Text style={styles.colTitle}>Área Aproximada</Text>
                <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#1a2a6c' }}>
                  {lastAnalysis.wound_area_cm2 ?? '—'} cm²
                </Text>
              </View>
            </View>
            <Text style={[styles.paragraph, { marginTop: 8 }]}>{lastAnalysis.summary || lastAnalysis.progress_summary}</Text>
          </>
        ) : (
          <Text style={styles.italic}>No hay datos de análisis disponibles.</Text>
        )}

        {/* ── III. EVOLUCIÓN CLÍNICA ── */}
        <Text style={styles.sectionTitle}>III.  Evolución Clínica (Resumen por Evaluación)</Text>

        {/* Tabla de evolución */}
        {records.length > 0 ? (
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, { width: '8%' }]}>N°</Text>
              <Text style={[styles.tableHeaderCell, { width: '22%' }]}>Fecha</Text>
              <Text style={[styles.tableHeaderCell, { width: '20%' }]}>Clasificación</Text>
              <Text style={[styles.tableHeaderCell, { width: '15%' }]}>Granulación</Text>
              <Text style={[styles.tableHeaderCell, { width: '15%' }]}>Área cm²</Text>
              <Text style={[styles.tableHeaderCell, { width: '20%' }]}>Estado</Text>
            </View>
            {records.map((r, idx) => (
              <View key={r.id} style={idx % 2 === 0 ? styles.tableRow : styles.tableRowAlt}>
                <Text style={[styles.tableCell, { width: '8%' }]}>{idx + 1}</Text>
                <Text style={[styles.tableCell, { width: '22%' }]}>{fmt(r.date)}</Text>
                <Text style={[styles.tableCell, { width: '20%' }]}>
                  {r.analysis?.wound_classification?.grade ?? '—'}
                </Text>
                <Text style={[styles.tableCell, { width: '15%' }]}>
                  {r.analysis?.granulation_tissue_percentage != null ? `${r.analysis.granulation_tissue_percentage}%` : '—'}
                </Text>
                <Text style={[styles.tableCell, { width: '15%' }]}>
                  {r.analysis?.wound_area_cm2 != null ? `${r.analysis.wound_area_cm2}` : '—'}
                </Text>
                <View style={{ width: '20%' }}>
                  <Text style={statusBadge(r.analysis?.progress_status)}>
                    {statusLabel(r.analysis?.progress_status, !r.isFollowUp)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.italic}>No hay evaluaciones registradas.</Text>
        )}

        {/* Notas clínicas relevantes */}
        {records.some(r => r.clinicalNote) && (
          <>
            <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#1a2a6c', marginTop: 8, marginBottom: 4 }}>
              Notas Clínicas del Profesional:
            </Text>
            {records.filter(r => r.clinicalNote).map((r, idx) => (
              <View key={idx} style={{ marginBottom: 5 }}>
                <Text style={[styles.italic, { color: '#555' }]}>
                  [{fmt(r.date)}] {r.clinicalNote}
                </Text>
              </View>
            ))}
          </>
        )}

        {/* Galería fotográfica */}
        {records.some(r => r.photoURL) && (
          <>
            <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#1a2a6c', marginTop: 10, marginBottom: 4 }}>
              Registro Fotográfico:
            </Text>
            <View style={styles.photoGrid}>
              {records.filter(r => r.photoURL).map((r, idx) => (
                <View key={idx} style={styles.photoItem}>
                  <Image
                    style={styles.photoImg}
                    src={r.photoURL!}
                  />
                  <Text style={styles.photoLabel}>Eval. #{idx + 1}{'\n'}{fmt(r.date)}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* ── IV. PLAN TERAPÉUTICO VIGENTE ── */}
        <Text style={styles.sectionTitle}>IV.  Plan Terapéutico Vigente</Text>
        {lastAnalysis ? (
          <View style={styles.planBox}>
            <View style={styles.planRow}>
              <Text style={styles.planLabel}>Limpieza:</Text>
              <Text style={styles.planValue}>
                {lastAnalysis.action_plan?.cleaning || lastAnalysis.updated_plan?.cleaning || 'No especificado'}
              </Text>
            </View>
            <View style={styles.planRow}>
              <Text style={styles.planLabel}>Apósito:</Text>
              <Text style={styles.planValue}>
                {lastAnalysis.action_plan?.dressing || lastAnalysis.updated_plan?.dressing || 'No especificado'}
              </Text>
            </View>
            <View style={styles.planRow}>
              <Text style={styles.planLabel}>Frecuencia:</Text>
              <Text style={styles.planValue}>
                {lastAnalysis.action_plan?.frequency || lastAnalysis.updated_plan?.frequency || 'No especificada'}
              </Text>
            </View>
          </View>
        ) : (
          <Text style={styles.italic}>Sin plan terapéutico registrado.</Text>
        )}

        {/* ── V. ALERTAS CLÍNICAS ── */}
        {warnings.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>V.  Alertas Clínicas Registradas</Text>
            {warnings.map((w, idx) => (
              <View key={idx} style={styles.alert}>
                <Text style={styles.alertTitle}>Alerta del {fmt(w.date)}</Text>
                <Text style={styles.alertText}>{w.warning}</Text>
              </View>
            ))}
          </>
        )}

        {/* ── VI. CONCLUSIÓN Y RECOMENDACIONES ── */}
        <Text style={styles.sectionTitle}>{warnings.length > 0 ? 'VI.' : 'V.'}  Conclusión Clínica y Recomendaciones</Text>
        <View style={styles.conclusionBox}>
          <Text style={styles.paragraph}>{buildConclusion(records, wound)}</Text>
          {lastAnalysis?.progress_status === 'Worsening' && (
            <Text style={[styles.italic, { color: '#b91c1c', marginTop: 4 }]}>
              ⚠ Se recomienda evaluación médica urgente dado el deterioro documentado en la última atención.
            </Text>
          )}
        </View>

        {/* Firma de consentimiento */}
        {patient.consentSignature && (
          <View style={styles.signatureBlock} wrap={false}>
            <Text style={{ fontSize: 9, color: '#555' }}>Firma de Consentimiento del Paciente</Text>
            <Image style={styles.signatureImg} src={patient.consentSignature} />
          </View>
        )}

        {/* Disclaimer */}
        <View style={styles.disclaimer} wrap={false}>
          <Text style={styles.disclaimerTitle}>AVISO LEGAL Y DESCARGO DE RESPONSABILIDAD MÉDICA</Text>
          <Text style={styles.disclaimerText}>
            Este documento ha sido generado por CuraTech, plataforma que incorpora Inteligencia Artificial (Gemma 4, Google DeepMind)
            para análisis asistido de heridas. La información de análisis de IA NO constituye diagnóstico médico, prescripción ni
            tratamiento vinculante. Las decisiones terapéuticas son responsabilidad exclusiva del profesional de la salud a cargo,
            quien debe validar esta información con su criterio clínico y el historial integral del paciente.
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>CuraTech — Documento Clínico Confidencial — {docNum}</Text>
          <Text style={styles.footerText} render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
};

export default WoundReportPDF;
