import React from 'react';

interface SpinnerProps {
    text?: string;
}

const Spinner: React.FC<SpinnerProps> = ({ text = "Analizando..." }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-2">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-blue"></div>
      <p className="text-primary-blue font-semibold">{text}</p>
    </div>
  );
};

export default Spinner;