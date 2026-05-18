import React from 'react';

interface UpgradeModalProps {
  onClose: () => void;
  featureName: string;
}

const UpgradeModal: React.FC<UpgradeModalProps> = ({ onClose, featureName }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-3xl animate-fade-in">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-text-primary mb-2">Desbloquea: {featureName}</h2>
          <p className="text-text-secondary">Actualiza a uno de nuestros planes premium para potenciar tu trabajo profesional.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Plan Pro */}
          <div className="border border-primary-blue rounded-xl p-6 relative bg-white shadow-sm flex flex-col">
            <div className="absolute top-0 right-0 bg-primary-blue text-white text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-xl">RECOMENDADO</div>
            <h3 className="text-xl font-bold text-primary-blue mb-1">Plan PRO</h3>
            <p className="text-sm text-text-secondary mb-4">Para enfermeros que trabajan día a día</p>
            <div className="text-3xl font-extrabold text-text-primary mb-6">$6.990 <span className="text-sm font-normal text-text-secondary">/ mes</span></div>
            <ul className="space-y-3 mb-8 flex-grow">
              <li className="flex items-center text-sm"><span className="text-green-500 mr-2">✓</span> Pacientes ilimitados</li>
              <li className="flex items-center text-sm"><span className="text-green-500 mr-2">✓</span> IA Avanzada (Resúmenes y clasificación)</li>
              <li className="flex items-center text-sm"><span className="text-green-500 mr-2">✓</span> Generación de Informes PDF</li>
              <li className="flex items-center text-sm"><span className="text-green-500 mr-2">✓</span> Vademécum y Calculadora de Dosis</li>
            </ul>
            <button onClick={() => alert('La integración para pagos con Webpay/Stripe está siendo desarrollada. ¡Pronto disponible!')} className="w-full bg-primary-blue text-white py-3 rounded-lg font-bold hover:bg-primary-blue-dark transition-colors">Seleccionar PRO</button>
          </div>

          {/* Plan Clínico */}
          <div className="border border-gray-200 rounded-xl p-6 bg-gray-50 flex flex-col">
            <h3 className="text-xl font-bold text-text-primary mb-1">Plan Clínico</h3>
            <p className="text-sm text-text-secondary mb-4">Para equipos de salud y clínicas</p>
            <div className="text-3xl font-extrabold text-text-primary mb-6">$12.990 <span className="text-sm font-normal text-text-secondary">/ mes</span></div>
            <ul className="space-y-3 mb-8 flex-grow">
              <li className="flex items-center text-sm"><span className="text-green-500 mr-2">✓</span> Todo lo incluido en PRO</li>
              <li className="flex items-center text-sm"><span className="text-green-500 mr-2">✓</span> Compartir pacientes en su red</li>
              <li className="flex items-center text-sm"><span className="text-green-500 mr-2">✓</span> Roles y permisos (Admin/Enfermero)</li>
              <li className="flex items-center text-sm"><span className="text-green-500 mr-2">✓</span> Soporte técnico prioritario</li>
            </ul>
            <button onClick={() => alert('La integración para pagos con Webpay/Stripe está siendo desarrollada. ¡Pronto disponible!')} className="w-full bg-white border border-primary-blue text-primary-blue py-3 rounded-lg font-bold hover:bg-indigo-50 transition-colors">Seleccionar Clínico</button>
          </div>
        </div>

        <div className="flex justify-center mt-2">
          <button onClick={onClose} className="text-text-secondary hover:text-text-primary transition-colors text-sm underline">Quizás más tarde, volver atrás</button>
        </div>
      </div>
    </div>
  );
};

export default UpgradeModal;