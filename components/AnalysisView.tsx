import React, { useState } from 'react';
import type { AnalysisResult, FollowUpAnalysisResult, CurationRecord } from '../types';
import Disclaimer from './Disclaimer';
import { TagIcon } from './icons';

interface AnalysisViewProps {
  record: CurationRecord;
}

const getStatusPill = (status: 'Improving' | 'Stagnant' | 'Worsening') => {
    const baseClasses = "px-3 py-1 text-sm font-bold rounded-full";
    switch (status) {
        case 'Improving':
            return <span className={`${baseClasses} bg-status-improving text-status-improving-text`}>Mejorando</span>;
        case 'Stagnant':
            return <span className={`${baseClasses} bg-orange-100 text-orange-800`}>Estancada</span>;
        case 'Worsening':
            return <span className={`${baseClasses} bg-red-100 text-red-800`}>Empeorando</span>;
    }
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ record }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const analysis = record.analysis;

  if (!analysis) {
    return <p>No hay análisis disponible para este registro.</p>;
  }
  
  const metrics = ('granulation_tissue_percentage' in analysis && 'wound_area_cm2' in analysis) ? {
    granulation: analysis.granulation_tissue_percentage,
    area: analysis.wound_area_cm2
  } : null;

  const classification = (analysis as AnalysisResult)?.wound_classification;

  const isFollowUp = record.isFollowUp;
  const followUpAnalysis = analysis as FollowUpAnalysisResult;
  const initialAnalysis = analysis as AnalysisResult;

  return (
    <div className="space-y-6 text-text-primary">
      <div>
        <img 
            src={record.photoURL} 
            alt="Wound" 
            className="rounded-lg w-full object-contain max-h-80 shadow-md cursor-pointer hover:opacity-90 transition-opacity" 
            crossOrigin="anonymous" 
            onClick={() => setIsModalOpen(true)}
            title="Haz clic para ampliar la imagen"
        />
      </div>

      {isModalOpen && (
        <div 
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-90 p-4 backdrop-blur-sm transition-all"
            onClick={() => setIsModalOpen(false)}
        >
            <div className="relative w-full max-w-5xl max-h-screen flex items-center justify-center">
                <button 
                    className="absolute top-4 right-4 text-white hover:text-gray-300 z-50 p-2 bg-black bg-opacity-50 rounded-full transition-colors"
                    onClick={() => setIsModalOpen(false)}
                    title="Cerrar"
                >
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                <img 
                    src={record.photoURL} 
                    alt="Wound Fullscreen" 
                    className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
                    crossOrigin="anonymous"
                    onClick={(e) => e.stopPropagation()} 
                />
            </div>
        </div>
      )}
      
      {record.clinicalNote && (
        <div className="p-4 bg-gray-50 rounded-lg shadow-inner">
            <h3 className="text-lg font-bold text-gray-800 mb-2">Nota Clínica del Profesional</h3>
            <p className="whitespace-pre-wrap text-gray-700">{record.clinicalNote}</p>
        </div>
      )}

      {record.audioURL && (
        <div className="p-4 bg-gray-50 rounded-lg shadow-inner mt-4">
            <h3 className="text-lg font-bold text-gray-800 mb-2">Grabación de la Nota</h3>
            <audio controls src={record.audioURL} className="w-full mt-2">
                Tu navegador no soporta el elemento de audio.
            </audio>
        </div>
      )}

      {isFollowUp ? (
        <div className="p-4 bg-white rounded-lg shadow">
          <h3 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-4">
            Análisis de Progreso (IA)
            {getStatusPill(followUpAnalysis.progress_status)}
          </h3>
          <p>{followUpAnalysis.progress_summary}</p>
        </div>
      ) : (
        <div className="p-4 bg-white rounded-lg shadow">
          <h3 className="text-lg font-bold text-gray-800 mb-2">Análisis Inicial (IA)</h3>
          <p>{initialAnalysis.summary}</p>
        </div>
      )}

      {classification && (
        <div className="p-4 bg-white rounded-lg shadow">
            <div className="flex items-center mb-3">
                <TagIcon className="h-5 w-5 text-primary-blue" />
                <h3 className="text-lg font-bold text-gray-800 ml-2">Clasificación (IA)</h3>
            </div>
            <div className="text-center bg-accent-light p-3 rounded-md">
                <p className="text-sm font-semibold text-text-secondary">{classification.classification_type}</p>
                <p className="text-2xl font-bold text-primary-blue my-1">{classification.grade}</p>
                <p className="text-sm text-text-secondary">{classification.description}</p>
            </div>
        </div>
      )}

      {metrics && (
        <div className="grid grid-cols-2 gap-4 text-sm">
           <div className="p-3 bg-accent-light rounded-lg shadow-sm">
              <h4 className="font-bold text-gray-700 mb-1">Tejido Granulación</h4>
              <p className="text-xl font-bold text-primary-blue">{metrics.granulation ?? 'N/A'}%</p>
           </div>
            <div className="p-3 bg-accent-light rounded-lg shadow-sm">
                <h4 className="font-bold text-gray-700 mb-1">Área de Herida</h4>
                <p className="text-xl font-bold text-primary-blue">{metrics.area ? `${metrics.area} cm²` : 'N/A'}</p>
            </div>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-4 text-sm">
        <div className="p-3 bg-white rounded-lg shadow">
          <h4 className="font-bold text-gray-700 mb-1">Tejido</h4>
          <p>{isFollowUp ? 'Ver análisis de progreso' : (initialAnalysis.tissue || 'No especificado')}</p>
        </div>
        <div className="p-3 bg-white rounded-lg shadow">
          <h4 className="font-bold text-gray-700 mb-1">Bordes</h4>
          <p>{isFollowUp ? 'Ver análisis de progreso' : (initialAnalysis.edges || 'No especificado')}</p>
        </div>
        <div className="p-3 bg-white rounded-lg shadow">
          <h4 className="font-bold text-gray-700 mb-1">Piel Perilesional</h4>
          <p>{isFollowUp ? 'Ver análisis de progreso' : (initialAnalysis.periwound || 'No especificado')}</p>
        </div>
      </div>
      
      <div className="p-4 bg-indigo-50 rounded-lg shadow">
        <h3 className="text-lg font-bold text-gray-800 mb-3">{isFollowUp ? 'Plan Sugerido Actualizado (IA)' : 'Plan de Acción Sugerido (IA)'}</h3>
        <div className="space-y-2">
            <div><strong className="font-semibold">Limpieza:</strong> {isFollowUp ? (followUpAnalysis.updated_plan?.cleaning || 'No especificada') : (initialAnalysis.action_plan?.cleaning || 'No especificada')}</div>
            <div><strong className="font-semibold">Apósito:</strong> {isFollowUp ? (followUpAnalysis.updated_plan?.dressing || 'No especificado') : (initialAnalysis.action_plan?.dressing || 'No especificado')}</div>
            <div><strong className="font-semibold">Frecuencia:</strong> {isFollowUp ? (followUpAnalysis.updated_plan?.frequency || 'No especificada') : (initialAnalysis.action_plan?.frequency || 'No especificada')}</div>
        </div>
      </div>
       
      <div className="p-4 bg-red-100 border border-red-200 rounded-lg shadow">
        <h3 className="text-lg font-bold text-red-800 mb-2">Alerta Clínica (IA)</h3>
        <p className="text-red-700">{analysis.warning || 'No se registraron alertas clínicas.'}</p>
      </div>

      <Disclaimer />
    </div>
  );
};

export default AnalysisView;