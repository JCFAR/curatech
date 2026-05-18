import React, { useRef } from 'react';
import SignatureCanvas from 'react-signature-canvas';

interface SignaturePadProps {
    onSave: (signatureBase64: string) => void;
    onCancel: () => void;
}

const SignaturePad: React.FC<SignaturePadProps> = ({ onSave, onCancel }) => {
    const padRef = useRef<SignatureCanvas>(null);

    const handleClear = () => {
        padRef.current?.clear();
    };

    const handleSave = () => {
        if (padRef.current && !padRef.current.isEmpty()) {
            // Se usa getCanvas() directamente porque getTrimmedCanvas() causa fallos de bundle (trim-canvas package) en Vite
            const dataUrl = padRef.current.getCanvas().toDataURL('image/png');
            onSave(dataUrl);
        } else {
            alert('Por favor, firme antes de guardar.');
        }
    };

    return (
        <div className="border border-gray-300 rounded-lg p-4 bg-white mb-4">
            <p className="text-sm text-gray-600 mb-2">Consentimiento para registro fotográfico y análisis IA:</p>
            <div className="border border-dashed border-gray-400 bg-gray-50 rounded-md overflow-hidden">
                <SignatureCanvas 
                    ref={padRef}
                    canvasProps={{className: 'signature-canvas w-full h-40'}}
                />
            </div>
            <div className="flex justify-between mt-3">
                <button onClick={handleClear} className="text-sm text-gray-500 underline">Limpiar firma</button>
                <div className="space-x-2">
                    <button onClick={onCancel} className="px-3 py-1 bg-gray-200 text-gray-700 rounded">Cancelar</button>
                    <button onClick={handleSave} className="px-3 py-1 bg-primary-blue text-white rounded">Aceptar</button>
                </div>
            </div>
        </div>
    );
};

export default SignaturePad;
