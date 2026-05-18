import React, { useState, useMemo } from 'react';
import type { Patient } from '../types';
import { EditIcon, ClipboardDocumentListIcon, UserIcon, CalendarDaysIcon } from './icons';

interface PatientSummaryProps {
    patient: Patient;
    onUpdate: (updatedData: Partial<Pick<Patient, 'dateOfBirth' | 'primaryDiagnosis' | 'allergies'>>) => void;
    canEdit: boolean;
}

const calculateAge = (dob: string): number | null => {
    if (!dob) return null;
    const birthDate = new Date(dob);
    // Add timezone offset to avoid off-by-one day errors
    birthDate.setMinutes(birthDate.getMinutes() + birthDate.getTimezoneOffset());
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
};

const InfoCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; onEdit?: () => void; canEdit: boolean; }> = ({ title, icon, children, onEdit, canEdit }) => (
    <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex justify-between items-center mb-3">
            <div className="flex items-center">
                <div className="text-primary-blue">{icon}</div>
                <h3 className="text-lg font-bold text-text-primary ml-2">{title}</h3>
            </div>
            {canEdit && onEdit && (
                <button onClick={onEdit} className="flex items-center text-sm text-primary-blue hover:text-primary-blue-dark p-1">
                    <EditIcon className="mr-1 h-4 w-4" /> Editar
                </button>
            )}
        </div>
        <div className="space-y-2 text-text-secondary">
            {children}
        </div>
    </div>
);

const InfoRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div>
        <span className="font-semibold text-text-primary">{label}: </span>
        <span>{value || <i className="text-gray-400">No especificado</i>}</span>
    </div>
);

const PatientSummary: React.FC<PatientSummaryProps> = ({ patient, onUpdate, canEdit }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        dateOfBirth: patient.dateOfBirth || '',
        primaryDiagnosis: patient.primaryDiagnosis || '',
        allergies: patient.allergies || '',
    });

    const age = useMemo(() => calculateAge(patient.dateOfBirth), [patient.dateOfBirth]);

    const allConsultationDates = useMemo(() => {
        const woundDates = patient.wounds.flatMap(w => w.records.map(r => new Date(r.date).toISOString().split('T')[0]));
        const summaryDates = (patient.consultationSummaries || []).map(s => new Date(s.date).toISOString().split('T')[0]);
        const uniqueDates = [...new Set([...woundDates, ...summaryDates])];
        return uniqueDates.map(d => new Date(d)).sort((a, b) => b.getTime() - a.getTime());
    }, [patient.wounds, patient.consultationSummaries]);

    const handleSave = () => {
        onUpdate(formData);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setFormData({
            dateOfBirth: patient.dateOfBirth || '',
            primaryDiagnosis: patient.primaryDiagnosis || '',
            allergies: patient.allergies || '',
        });
        setIsEditing(false);
    };

    if (isEditing) {
        return (
            <div className="space-y-4 animate-fade-in">
                <div className="bg-white p-4 rounded-lg shadow space-y-4">
                     <div>
                        <label htmlFor="dob" className="block text-sm font-medium text-gray-700">Fecha de Nacimiento</label>
                        <input
                            type="date" id="dob" value={formData.dateOfBirth}
                            onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-blue focus:border-primary-blue"
                        />
                    </div>
                     <div>
                        <label htmlFor="diagnosis" className="block text-sm font-medium text-gray-700">Diagnóstico Principal</label>
                        <textarea
                            id="diagnosis" rows={3} value={formData.primaryDiagnosis}
                            onChange={e => setFormData({ ...formData, primaryDiagnosis: e.target.value })}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-blue focus:border-primary-blue"
                        />
                    </div>
                     <div>
                        <label htmlFor="allergies" className="block text-sm font-medium text-gray-700">Alergias</label>
                         <textarea
                            id="allergies" rows={2} value={formData.allergies}
                            onChange={e => setFormData({ ...formData, allergies: e.target.value })}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-blue focus:border-primary-blue"
                        />
                    </div>
                </div>
                <div className="flex justify-end space-x-3">
                    <button onClick={handleCancel} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg">Cancelar</button>
                    <button onClick={handleSave} className="bg-primary-blue text-white px-4 py-2 rounded-lg">Guardar Cambios</button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4 animate-fade-in">
            <InfoCard title="Información del Paciente" icon={<UserIcon />} onEdit={() => setIsEditing(true)} canEdit={canEdit}>
                <InfoRow label="Edad" value={age !== null ? `${age} años` : null} />
                <InfoRow label="Fecha de Nacimiento" value={patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString('es-ES', { timeZone: 'UTC' }) : null} />
                <InfoRow label="Fecha de Alta" value={new Date(patient.registrationDate).toLocaleDateString('es-ES')} />
            </InfoCard>

            <InfoCard title="Información Clínica" icon={<ClipboardDocumentListIcon />} onEdit={() => setIsEditing(true)} canEdit={canEdit}>
                <InfoRow label="Diagnóstico Principal" value={<p className="whitespace-pre-wrap">{patient.primaryDiagnosis}</p>} />
                <InfoRow label="Alergias" value={<p className="whitespace-pre-wrap">{patient.allergies}</p>} />
            </InfoCard>

            <InfoCard title="Historial de Atenciones" icon={<CalendarDaysIcon />} canEdit={false}>
                {allConsultationDates.length > 0 ? (
                    <ul className="space-y-1 max-h-40 overflow-y-auto pr-2">
                        {allConsultationDates.map(date => (
                            <li key={date.toISOString()} className="text-sm">
                                {date.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p>No hay registros de atención.</p>
                )}
            </InfoCard>

            {patient.consentSignature && (
                <div className="bg-white p-4 rounded-lg shadow">
                    <div className="flex items-center mb-3">
                        <div className="text-primary-blue">
                            <ClipboardDocumentListIcon className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-bold text-text-primary ml-2">Consentimiento Informado</h3>
                    </div>
                    <p className="text-sm text-gray-500 mb-2">
                        El paciente ha firmado el consentimiento para el registro fotográfico y uso de IA.
                    </p>
                    <div className="border rounded-md bg-gray-50 p-2 inline-block">
                        <img src={patient.consentSignature} alt="Firma del paciente" className="h-20" />
                    </div>
                </div>
            )}
        </div>
    );
};

export default PatientSummary;
