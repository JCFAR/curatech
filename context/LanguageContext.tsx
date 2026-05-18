import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'es' | 'en';

type Translations = {
  [key in Language]: {
    [key: string]: string;
  };
};

export const translations: Translations = {
  es: {
    // Login
    'login.title': 'CuraTech',
    'login.subtitle.new': 'Crea una nueva cuenta',
    'login.subtitle.exist': 'Inicia sesión en tu cuenta',
    'login.email': 'Correo electrónico',
    'login.password': 'Contraseña',
    'login.createAccount': 'Crear Cuenta',
    'login.signIn': 'Iniciar Sesión',
    'login.demo': 'Acceso Rápido (Jueces / Demo)',
    'login.haveAccount': '¿Ya tienes una cuenta?',
    'login.noAccount': '¿No tienes una cuenta?',
    'login.register': 'Regístrate',
    'login.error': 'Error de autenticación',
    
    // App Header & Navigation
    'app.patients': 'Mis Pacientes',
    'app.dashboard': 'Dashboard',
    'app.addPatient': 'Añadir Paciente',
    'app.patientName': 'Nombre completo del paciente',
    'app.cancel': 'Cancelar',
    'app.save': 'Guardar',
    
    // Patient Detail
    'patient.summary': 'Resumen',
    'patient.wounds': 'Heridas',
    'patient.care': 'Atención',
    'patient.meds': 'Medicamentos',
    'patient.addWound': 'Añadir Herida',
    'patient.woundName': 'p. ej., Úlcera pie diabético',
    'patient.noWounds': 'No hay heridas para este paciente.',
    
    // Analysis
    'analysis.loading': 'Analizando herida con IA...',
    'analysis.uploading': 'Subiendo imagen...',
    'analysis.error': 'No se pudo analizar la imagen.',
    'analysis.aiSummary': 'Resumen de IA',
  },
  en: {
    // Login
    'login.title': 'CuraTech',
    'login.subtitle.new': 'Create a new account',
    'login.subtitle.exist': 'Sign in to your account',
    'login.email': 'Email address',
    'login.password': 'Password',
    'login.createAccount': 'Create Account',
    'login.signIn': 'Sign In',
    'login.demo': 'Quick Access (Judges / Demo)',
    'login.haveAccount': 'Already have an account?',
    'login.noAccount': "Don't have an account?",
    'login.register': 'Register',
    'login.error': 'Authentication error',
    
    // App Header & Navigation
    'app.patients': 'My Patients',
    'app.dashboard': 'Dashboard',
    'app.addPatient': 'Add Patient',
    'app.patientName': 'Full patient name',
    'app.cancel': 'Cancel',
    'app.save': 'Save',
    
    // Patient Detail
    'patient.summary': 'Summary',
    'patient.wounds': 'Wounds',
    'patient.care': 'Care',
    'patient.meds': 'Medications',
    'patient.addWound': 'Add Wound',
    'patient.woundName': 'e.g., Diabetic foot ulcer',
    'patient.noWounds': 'No wounds for this patient.',
    
    // Analysis
    'analysis.loading': 'Analyzing wound with AI...',
    'analysis.uploading': 'Uploading image...',
    'analysis.error': 'Could not analyze the image.',
    'analysis.aiSummary': 'AI Summary',
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('curatech_lang');
    return (saved === 'en' || saved === 'es') ? saved : 'es';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('curatech_lang', lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
