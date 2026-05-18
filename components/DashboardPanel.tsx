import React, { useMemo } from 'react';
import { Patient, Wound, AnalysisResult, FollowUpAnalysisResult } from '../types';
import { UserIcon, WoundIcon, PlusIcon } from './icons';

const ChartBarIcon = () => (
  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

const TrendingUpIcon = () => (
  <svg className="w-5 h-5 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
);

const TrendingDownIcon = () => (
  <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg>
);

const HorizontalIcon = () => (
    <svg className="w-5 h-5 text-orange-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" /></svg>
);

interface DashboardPanelProps {
    patients: Patient[];
}

const DashboardPanel: React.FC<DashboardPanelProps> = ({ patients }) => {
    
    // Derived Metrics
    const totalPatients = patients.length;
    
    const allWounds = useMemo(() => patients.flatMap(p => p.wounds || []), [patients]);
    const totalWounds = allWounds.length;

    const classificationStats = useMemo(() => {
        const stats: Record<string, number> = {};
        allWounds.forEach(w => {
            const records = w.records || [];
            if (records.length === 0) return;
            const lastRecord = records[records.length - 1];
            if (lastRecord && lastRecord.analysis) {
                const analysis = lastRecord.analysis;
                const type = (analysis as any).classification?.classification_type || 'General o No Especificado';
                stats[type] = (stats[type] || 0) + 1;
            }
        });
        return stats;
    }, [allWounds]);

    const trajectoryStats = useMemo(() => {
        let improving = 0;
        let stagnant = 0;
        let worsening = 0;
        let unknown = 0;

        allWounds.forEach(w => {
            const records = w.records || [];
            if (records.length === 0) {
                unknown++;
                return;
            }
            const lastRecord = records[records.length - 1];
            if (lastRecord && lastRecord.analysis && 'progress_status' in lastRecord.analysis) {
                const status = (lastRecord.analysis as FollowUpAnalysisResult).progress_status;
                if (status === 'Improving') improving++;
                else if (status === 'Stagnant') stagnant++;
                else if (status === 'Worsening') worsening++;
                else unknown++;
            } else {
                unknown++;
            }
        });
        return { improving, stagnant, worsening, unknown };
    }, [allWounds]);

    const totalTrackedWounds = trajectoryStats.improving + trajectoryStats.stagnant + trajectoryStats.worsening;

    return (
        <div className="p-4 space-y-6 animate-fade-in pb-24">
            <h2 className="text-2xl font-bold text-text-primary mb-2 flex items-center mt-2">
                <span className="text-indigo-600 bg-indigo-100 p-2 rounded-lg mr-3"><ChartBarIcon /></span>
                Sala de Control Clínico
            </h2>
            <p className="text-sm text-text-secondary mb-6">Métricas en tiempo real de su base de pacientes</p>

            {/* Top Cards */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-indigo-50 to-white p-5 rounded-2xl shadow-sm border border-indigo-100 flex flex-col justify-center items-center">
                    <span className="text-indigo-500 mb-2 bg-white p-2 rounded-full shadow-sm"><UserIcon className="w-6 h-6" /></span>
                    <span className="text-4xl font-extrabold text-indigo-700 mt-1">{totalPatients}</span>
                    <span className="text-xs font-bold tracking-wider text-indigo-400 mt-2 uppercase">Pacientes</span>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-white p-5 rounded-2xl shadow-sm border border-blue-100 flex flex-col justify-center items-center">
                    <span className="text-blue-500 mb-2 bg-white p-2 rounded-full shadow-sm"><WoundIcon className="w-6 h-6" /></span>
                    <span className="text-4xl font-extrabold text-blue-700 mt-1">{totalWounds}</span>
                    <span className="text-xs font-bold tracking-wider text-blue-400 mt-2 uppercase">Heridas Activas</span>
                </div>
            </div>

            {/* Trajectory Stats */}
            <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gray-50 rounded-full translate-x-10 -translate-y-10 z-0"></div>
                <h3 className="text-lg font-bold text-text-primary mb-5 relative z-10">Evaluación de Trayectoria</h3>
                
                <div className="flex flex-col space-y-5 relative z-10">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center text-sm font-semibold text-gray-700 w-1/3">
                            <TrendingUpIcon /> <span className="ml-2">Mejorando</span>
                        </div>
                        <div className="flex items-center w-2/3">
                            <div className="flex-grow bg-gray-100 rounded-full h-3 mr-3 overflow-hidden shadow-inner">
                                <div className="bg-gradient-to-r from-green-400 to-green-500 h-3 rounded-full" style={{ width: `${totalTrackedWounds ? (trajectoryStats.improving / totalTrackedWounds) * 100 : 0}%` }}></div>
                            </div>
                            <span className="font-bold text-gray-700 w-8 text-right">{trajectoryStats.improving}</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center text-sm font-semibold text-gray-700 w-1/3">
                            <HorizontalIcon /> <span className="ml-2">Estancada</span>
                        </div>
                        <div className="flex items-center w-2/3">
                            <div className="flex-grow bg-gray-100 rounded-full h-3 mr-3 overflow-hidden shadow-inner">
                                <div className="bg-gradient-to-r from-orange-400 to-orange-500 h-3 rounded-full" style={{ width: `${totalTrackedWounds ? (trajectoryStats.stagnant / totalTrackedWounds) * 100 : 0}%` }}></div>
                            </div>
                            <span className="font-bold text-gray-700 w-8 text-right">{trajectoryStats.stagnant}</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center text-sm font-semibold text-gray-700 w-1/3">
                            <TrendingDownIcon /> <span className="ml-2">Empeorando</span>
                        </div>
                        <div className="flex items-center w-2/3">
                            <div className="flex-grow bg-gray-100 rounded-full h-3 mr-3 overflow-hidden shadow-inner">
                                <div className="bg-gradient-to-r from-red-400 to-red-500 h-3 rounded-full" style={{ width: `${totalTrackedWounds ? (trajectoryStats.worsening / totalTrackedWounds) * 100 : 0}%` }}></div>
                            </div>
                            <span className="font-bold text-gray-700 w-8 text-right">{trajectoryStats.worsening}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Classification Stats */}
            <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 relative overflow-hidden">
                <h3 className="text-lg font-bold text-text-primary mb-4">Mapeo Etiológico</h3>
                {Object.keys(classificationStats).length === 0 ? (
                    <p className="text-sm text-text-secondary text-center py-6 bg-gray-50 rounded-xl">No hay etiologías registradas. Las clasificaciones aparecerán luego del primer reporte IA.</p>
                ) : (
                    <div className="space-y-3 relative z-10">
                        {Object.entries(classificationStats).sort((a,b) => b[1] - a[1]).map(([type, count]) => (
                            <div key={type} className="flex justify-between items-center group">
                                <div className="flex items-center space-x-3">
                                    <div className="w-2 h-2 rounded-full bg-primary-blue"></div>
                                    <span className="text-sm font-semibold text-gray-800">{type}</span>
                                </div>
                                <span className="bg-blue-50 text-primary-blue text-sm font-bold px-3 py-1 rounded-full border border-blue-100">{count}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            
            <p className="text-xs text-center text-gray-400 italic">
                CuraTech Analytics. Datos actualizados en tiempo real mediante reportes de evolución.
            </p>
        </div>
    );
};

export default DashboardPanel;
