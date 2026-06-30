import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const BackButton: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Do not show the back button on the Dashboard or root paths
  if (location.pathname === '/dashboard' || location.pathname === '/') {
    return null;
  }

  const handleBack = () => {
    // Check if there is history to navigate back to
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <button
      id="universal-back-button"
      onClick={handleBack}
      className="group flex items-center justify-center h-9 w-9 rounded-full border border-slate-200 bg-white text-slate-600 hover:text-slate-900 shadow-sm transition-all duration-200 hover:bg-slate-50 hover:scale-105 active:scale-95"
      title="Go Back"
    >
      <ArrowLeft className="h-4.5 w-4.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
    </button>
  );
};
