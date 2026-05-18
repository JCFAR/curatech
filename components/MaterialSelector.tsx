import React, { useState } from 'react';
import { WOUND_CARE_MATERIALS } from '../constants';

interface MaterialSelectorProps {
    onConfirm: (materials: string[]) => void;
    onCancel: () => void;
}

const MaterialSelector: React.FC<MaterialSelectorProps> = ({ onConfirm, onCancel }) => {
    const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);

    const handleToggleMaterial = (material: string) => {
        setSelectedMaterials(prev =>
            prev.includes(material)
                ? prev.filter(m => m !== material)
                : [...prev, material]
        );
    };

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex flex-col items-center justify-center p-4 z-40 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg flex flex-col" style={{height: '90vh'}}>
                <div className="p-6 border-b">
                    <h2 className="text-2xl font-bold text-text-primary">Seleccionar Materiales Disponibles</h2>
                    <p className="text-text-secondary mt-1">Marque los insumos que tiene a mano para la curación. La IA basará su recomendación en su selección.</p>
                </div>
                
                <div className="p-6 flex-grow overflow-y-auto space-y-3">
                    {WOUND_CARE_MATERIALS.map(material => (
                        <label key={material} className="flex items-center p-3 rounded-lg hover:bg-accent-light transition-colors cursor-pointer border">
                            <input
                                type="checkbox"
                                checked={selectedMaterials.includes(material)}
                                onChange={() => handleToggleMaterial(material)}
                                className="h-5 w-5 rounded border-gray-300 text-primary-blue focus:ring-primary-blue"
                            />
                            <span className="ml-4 text-text-primary font-medium">{material}</span>
                        </label>
                    ))}
                </div>

                <div className="p-6 border-t bg-gray-50 flex justify-end space-x-4">
                    <button
                        onClick={onCancel}
                        className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={() => onConfirm(selectedMaterials)}
                        className="bg-primary-blue text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-blue-dark transition-colors"
                    >
                        Confirmar y Analizar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MaterialSelector;
