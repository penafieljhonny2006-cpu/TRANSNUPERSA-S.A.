import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Truck, User, Lock, AlertCircle, ArrowRight } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [keepLoggedIn, setKeepLoggedIn] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Por favor complete todos los campos');
      return;
    }

    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    
    if (!res.success) {
      setError(res.error);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between items-center px-4 py-8 overflow-hidden font-sans">
      {/* Background Image with Dark Blue Overlay and Blur */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center transition-all duration-500 scale-105"
        style={{ 
          backgroundImage: `url('https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=1920&q=80')`,
          filter: 'blur(4px) brightness(0.25) contrast(1.1)' 
        }}
      />
      
      {/* Dark Navy Overlay to ensure color palette tone */}
      <div className="absolute inset-0 z-0 bg-gradient-to-tr from-navy-950/90 via-navy-900/70 to-navy-800/40" />

      {/* Spacer to push card down */}
      <div className="hidden md:block h-12" />

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 md:p-10 border border-gray-100/50">
        
        {/* Header / Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-accent-orange/10 rounded-full flex items-center justify-center mb-4 transition-transform hover:scale-110 duration-300">
            <Truck className="w-8 h-8 text-accent-orange" />
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-navy-900 tracking-tight text-center">
            TRANSNUPERSA S.A.
          </h1>
          <p className="text-gray-500 text-sm font-medium mt-1">
            Fleet Management Portal
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-alert-red-light border-l-4 border-alert-red rounded-r-lg flex items-start text-alert-red text-sm animate-shake">
            <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Username/Email Input */}
          <div className="space-y-1.5">
            <label className="block text-[10px] md:text-xs font-bold text-gray-500 tracking-wider uppercase">
              USERNAME / EMAIL
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 pointer-events-none">
                <User className="w-5 h-5" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ejemplo@transnupersa.com"
                className="w-full pl-11 pr-4 py-3 bg-gray-50 hover:bg-gray-100/50 focus:bg-white border border-gray-200 focus:border-accent-orange focus:ring-2 focus:ring-accent-orange/20 rounded-xl text-sm font-medium transition-all outline-none text-navy-900"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="block text-[10px] md:text-xs font-bold text-gray-500 tracking-wider uppercase">
                PASSWORD
              </label>
              <a 
                href="#forgot" 
                onClick={(e) => {
                  e.preventDefault();
                  alert('Por favor contacte al administrador del sistema para restablecer su contraseña.');
                }}
                className="text-xs font-semibold text-accent-orange hover:text-accent-orange-hover hover:underline transition-colors"
              >
                Forgot Password?
              </a>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 pointer-events-none">
                <Lock className="w-5 h-5" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 bg-gray-50 hover:bg-gray-100/50 focus:bg-white border border-gray-200 focus:border-accent-orange focus:ring-2 focus:ring-accent-orange/20 rounded-xl text-sm font-medium transition-all outline-none text-navy-900"
              />
            </div>
          </div>

          {/* Keep logged in Checkbox */}
          <div className="flex items-center">
            <input
              id="keep-logged-in"
              type="checkbox"
              checked={keepLoggedIn}
              onChange={(e) => setKeepLoggedIn(e.target.checked)}
              className="w-4.5 h-4.5 text-accent-orange focus:ring-accent-orange/25 border-gray-300 rounded cursor-pointer"
            />
            <label 
              htmlFor="keep-logged-in"
              className="ml-2 text-xs text-gray-500 font-medium cursor-pointer select-none"
            >
              Keep me logged in for 30 days
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center py-3.5 bg-accent-orange hover:bg-accent-orange-hover active:bg-accent-orange-dark text-white font-semibold rounded-xl transition-all duration-200 transform hover:-translate-y-[1px] active:translate-y-0 shadow-lg shadow-accent-orange/20 disabled:opacity-50 disabled:pointer-events-none cursor-pointer group"
          >
            {loading ? (
              <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Login 
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>
      </div>

      {/* Footer */}
      <div className="relative z-10 w-full max-w-md mt-12 flex flex-col items-center space-y-2">
        <div className="flex space-x-4 text-xs font-semibold text-gray-300/80">
          <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Privacy Policy</a>
          <span className="text-gray-500">•</span>
          <a href="#support" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Support</a>
        </div>
        <p className="text-[11px] text-gray-400 font-medium">
          TRANSNUPERSA S.A. Portal v1.2.0 © 2026
        </p>
      </div>
    </div>
  );
}
