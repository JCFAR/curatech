import React, { useState, useMemo } from 'react';
import { CalculatorIcon, CloseIcon } from './icons';

const DoseCalculator: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [desiredDose, setDesiredDose] = useState(''); // Renamed from requiredDose
    const [concentration, setConcentration] = useState('');
    const [totalDoseInPresentation, setTotalDoseInPresentation] = useState(''); // Renamed from doseInVial
    const [totalVolumeInPresentation, setTotalVolumeInPresentation] = useState(''); // Renamed from volumeInVial
    
    const volumeToAdminister = useMemo(() => {
        const desDose = parseFloat(desiredDose);
        const conc = parseFloat(concentration);
        const presDose = parseFloat(totalDoseInPresentation);
        const presVol = parseFloat(totalVolumeInPresentation);

        // Case 1: Calculate using Concentration (mg/mL)
        if (!isNaN(desDose) && !isNaN(conc) && conc > 0 && concentration !== '') {
            return (desDose / conc).toFixed(2);
        }
        // Case 2: Calculate using Total Dose and Total Volume in Presentation
        else if (!isNaN(desDose) && !isNaN(presDose) && !isNaN(presVol) && presDose > 0 && totalDoseInPresentation !== '' && totalVolumeInPresentation !== '') {
            return ((desDose / presDose) * presVol).toFixed(2);
        }

        return null;
    }, [desiredDose, concentration, totalDoseInPresentation, totalVolumeInPresentation]);

    const handleClear = () => {
        setDesiredDose('');
        setConcentration('');
        setTotalDoseInPresentation('');
        setTotalVolumeInPresentation('');
    };

    return (
        <>
            <button 
                onClick={() => setIsOpen(true)}
                className="bg-primary-blue text-white rounded-full p-4 shadow-lg hover:bg-primary-blue-dark transition-transform hover:scale-105"
                aria-label="Abrir calculadora de dosis"
            >
                <CalculatorIcon />
            </button>

            {isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-40 animate-fade-in" onClick={() => setIsOpen(false)}>
                    <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm relative" onClick={e => e.stopPropagation()}>
                        <button onClick={() => setIsOpen(false)} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600">
                            <CloseIcon />
                        </button>
                        <h2 className="text-xl font-bold text-text-primary mb-4">Calculadora de Dosis</h2>
                        
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="desiredDose" className="block text-sm font-medium text-gray-700">Dosis Deseada (mg)</label>
                                <input
                                    type="number"
                                    id="desiredDose"
                                    value={desiredDose}
                                    onChange={(e) => setDesiredDose(e.target.value)}
                                    placeholder="p. ej. 900"
                                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-blue focus:border-primary-blue"
                                />
                            </div>
                            <div className="text-center text-gray-500 font-semibold my-2">O</div>
                            <div>
                                <label htmlFor="totalDoseInPresentation" className="block text-sm font-medium text-gray-700">Dosis de la Presentación (mg)</label>
                                <input
                                    type="number"
                                    id="totalDoseInPresentation"
                                    value={totalDoseInPresentation}
                                    onChange={(e) => setTotalDoseInPresentation(e.target.value)}
                                    placeholder="p. ej. 600 (mg en la ampolla/frasco)"
                                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-blue focus:border-primary-blue"
                                />
                            </div>
                            <div>
                                <label htmlFor="totalVolumeInPresentation" className="block text-sm font-medium text-gray-700">Volumen de la Presentación (mL)</label>
                                <input
                                    type="number"
                                    id="totalVolumeInPresentation"
                                    value={totalVolumeInPresentation}
                                    onChange={(e) => setTotalVolumeInPresentation(e.target.value)}
                                    placeholder="p. ej. 4 (mL en la ampolla/frasco)"
                                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-blue focus:border-primary-blue"
                                />
                            </div>
                            <div className="text-center text-gray-500 font-semibold my-2">O</div>
                            <div>
                                <label htmlFor="concentration" className="block text-sm font-medium text-gray-700">Concentración de la Solución (mg/mL)</label>
                                <input
                                    type="number"
                                    id="concentration"
                                    value={concentration}
                                    onChange={(e) => setConcentration(e.target.value)}
                                    placeholder="p. ej. 150 (si ya sabes que es 150mg/mL)"
                                     className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-blue focus:border-primary-blue"
                                />
                            </div>
                        </div>

                        {volumeToAdminister !== null && (
                            <div className="mt-6 p-4 bg-accent-light rounded-lg text-center">
                                <p className="text-sm font-medium text-text-secondary">Volumen a Administrar:</p>
                                <p className="text-3xl font-bold text-primary-blue">{volumeToAdminister} mL</p>
                            </div>
                        )}

                         <div className="mt-4">
                            <button onClick={handleClear} className="w-full bg-gray-200 text-gray-800 px-4 py-2 rounded-lg text-sm">
                                Limpiar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default DoseCalculator;