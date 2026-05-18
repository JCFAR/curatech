import React, { useState, useMemo } from 'react';
import { ClipboardDocumentListIcon, CloseIcon, BackIcon } from './icons';
import { medicationDatabase } from '../services/medicationData';
import type { MedicationInfoDetail } from '../types';

const DetailCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
        <h3 className="text-md font-bold text-text-primary mb-2">{title}</h3>
        <div className="text-sm text-text-secondary whitespace-pre-wrap">{children}</div>
    </div>
);

const MedicationDatabase: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedMed, setSelectedMed] = useState<MedicationInfoDetail | null>(null);

    const filteredMeds = useMemo(() => {
        const sortedMeds = [...medicationDatabase].sort((a, b) => a.name.localeCompare(b.name));
        if (!searchTerm) {
            return sortedMeds;
        }
        return sortedMeds.filter(med =>
            med.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm]);

    const handleSelectMed = (med: MedicationInfoDetail) => {
        setSelectedMed(med);
    };

    const handleBackToList = () => {
        setSelectedMed(null);
        setSearchTerm('');
    };

    const handleOpen = () => {
        setIsOpen(true);
    };

    const handleClose = () => {
        setIsOpen(false);
        setSearchTerm('');
        setSelectedMed(null);
    };

    return (
        <>
            <button
                onClick={handleOpen}
                className="bg-primary-blue text-white rounded-full p-4 shadow-lg hover:bg-primary-blue-dark transition-transform hover:scale-105"
                aria-label="Abrir vademécum"
            >
                <ClipboardDocumentListIcon className="h-6 w-6" />
            </button>
        
            {isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex items-center justify-center p-4" onClick={handleClose}>
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col h-[90vh]" onClick={e => e.stopPropagation()}>
                        <header className="p-4 border-b flex items-center justify-between flex-shrink-0">
                            {selectedMed ? (
                                <button onClick={handleBackToList} className="p-2 rounded-full hover:bg-gray-200">
                                    <BackIcon />
                                </button>
                            ) : <div className="w-10"></div>}
                            <h2 className="text-lg font-bold text-text-primary text-center truncate px-2">{selectedMed ? selectedMed.name : "Vademécum de Medicamentos"}</h2>
                            <button onClick={handleClose} className="p-2 rounded-full hover:bg-gray-200">
                                <CloseIcon className="h-5 w-5" />
                            </button>
                        </header>

                        <div className="flex-grow overflow-y-auto">
                            {selectedMed ? (
                                <div className="p-4 space-y-3 animate-fade-in">
                                   <DetailCard title="Presentación">{selectedMed.presentation}</DetailCard>
                                   <DetailCard title="Solventes Compatibles">{selectedMed.compatibleSolvents}</DetailCard>
                                   <DetailCard title="Reconstitución">{selectedMed.reconstitution}</DetailCard>
                                   <DetailCard title="Dilución">{selectedMed.dilution}</DetailCard>
                                   <DetailCard title="Administración">{selectedMed.administration}</DetailCard>
                                   <DetailCard title="Estabilidad">{selectedMed.stability}</DetailCard>
                                   <DetailCard title="Fotosensibilidad">{selectedMed.photosensitivity}</DetailCard>
                                </div>
                            ) : (
                                <div>
                                    <div className="p-4 sticky top-0 bg-white z-10 border-b">
                                        <input
                                            type="text"
                                            placeholder="Buscar medicamento..."
                                            value={searchTerm}
                                            onChange={e => setSearchTerm(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-primary-blue focus:border-transparent"
                                        />
                                    </div>
                                    <ul className="divide-y divide-gray-200">
                                        {filteredMeds.map(med => (
                                            <li key={med.id}>
                                                <button onClick={() => handleSelectMed(med)} className="w-full text-left p-4 hover:bg-accent-light transition-colors">
                                                    <p className="font-semibold text-text-primary">{med.name}</p>
                                                </button>
                                            </li>
                                        ))}
                                        {filteredMeds.length === 0 && (
                                             <p className="text-center text-text-secondary p-8">No se encontraron medicamentos.</p>
                                        )}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default MedicationDatabase;