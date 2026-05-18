import React from 'react';
import { DISCLAIMER_TEXT } from '../constants';

const Disclaimer = () => {
  return (
    <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mt-6 rounded-md" role="alert">
      <p className="font-bold">Descargo de Responsabilidad</p>
      <p className="text-sm">{DISCLAIMER_TEXT}</p>
    </div>
  );
};

export default Disclaimer;