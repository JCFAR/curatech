import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LogoIcon } from './icons';
import Spinner from './Spinner';

const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const { login, signup } = useAuth();
  const { t, language, setLanguage } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isSigningUp) {
        await signup(email, password);
      } else {
        await login(email, password);
      }
    } catch (err: any) {      
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError(t('login.error') + ": Correo electrónico o contraseña incorrectos.");
      } else if (err.code === 'auth/email-already-in-use') {
        setError(t('login.error') + ": Este correo electrónico ya está en uso.");
      } else if (err.code === 'auth/weak-password') {
        setError(t('login.error') + ": La contraseña debe tener al menos 6 caracteres.");
      } else {
        setError(t('login.error') + ": Ocurrió un error. Por favor, inténtelo de nuevo.");
      }
      console.error(err);
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const demoEmail = 'juez@curatech.demo';
      const demoPassword = 'demo_password_123';
      
      try {
        await login(demoEmail, demoPassword);
      } catch (loginErr: any) {
        // If the user doesn't exist, we create it
        if (loginErr.code === 'auth/user-not-found' || loginErr.code === 'auth/invalid-credential' || loginErr.code === 'auth/invalid-login-credentials') {
          await signup(demoEmail, demoPassword);
        } else {
          throw loginErr;
        }
      }
    } catch (err: any) {
      setError(t('login.error') + ": Error al acceder a la cuenta de prueba.");
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center p-4 relative">
      {/* Language Toggle Button */}
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
          className="flex items-center space-x-2 bg-white px-3 py-1.5 rounded-full shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
        >
          <span className={`text-sm font-semibold ${language === 'es' ? 'text-primary-blue' : 'text-gray-400'}`}>ES</span>
          <div className="w-px h-4 bg-gray-300"></div>
          <span className={`text-sm font-semibold ${language === 'en' ? 'text-primary-blue' : 'text-gray-400'}`}>EN</span>
        </button>
      </div>

      <div className="w-full max-w-sm mt-8">
        <div className="text-center mb-8 flex flex-col items-center">
            <LogoIcon className="h-16 w-16 text-primary-blue mb-4" />
            <h1 className="text-4xl font-bold text-text-primary">{t('login.title')}</h1>
            <p className="text-text-secondary mt-2">{isSigningUp ? t('login.subtitle.new') : t('login.subtitle.exist')}</p>
        </div>
        <div className="bg-card-bg rounded-xl shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder={t('login.email')} 
              className="w-full p-3 bg-gray-100 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-blue"
              required
            />
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder={t('login.password')} 
              className="w-full p-3 bg-gray-100 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-blue"
              required
            />
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <button 
              type="submit" 
              className="w-full bg-primary-blue text-white py-3 rounded-lg font-semibold hover:bg-primary-blue-dark transition-colors disabled:bg-gray-400"
              disabled={loading}
            >
              {loading ? <Spinner text="..." /> : (isSigningUp ? t('login.createAccount') : t('login.signIn'))}
            </button>

            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-gray-300"></div>
              <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">o</span>
              <div className="flex-grow border-t border-gray-300"></div>
            </div>

            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full bg-emerald-600 text-white py-3 rounded-lg font-semibold hover:bg-emerald-700 transition-colors disabled:bg-gray-400 flex items-center justify-center gap-2 shadow-md"
              disabled={loading}
            >
              <span>{t('login.demo')}</span>
            </button>
          </form>
        </div>
        <p className="text-center text-sm text-gray-500 mt-6">
          {isSigningUp ? t('login.haveAccount') : t('login.noAccount')}{' '}
          <button onClick={() => { setIsSigningUp(!isSigningUp); setError(''); }} className="font-semibold text-primary-blue hover:underline">
            {isSigningUp ? t('login.signIn') : t('login.register')}
          </button>
        </p>
      </div>
    </div>
  );
};

export default LoginScreen;
