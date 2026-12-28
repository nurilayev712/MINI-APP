import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, XCircle, X } from 'lucide-react';

export function Toast({ toast, onClose }) {
  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-[#34D399] shrink-0" aria-hidden="true" />,
    warning: <AlertTriangle className="w-5 h-5 text-[#F5B544] shrink-0" aria-hidden="true" />,
    error: <XCircle className="w-5 h-5 text-[#F2545B] shrink-0" aria-hidden="true" />
  };

  const borderColors = {
    success: 'border-[#34D399]/40',
    warning: 'border-[#F5B544]/40',
    error: 'border-[#F2545B]/40'
  };

  return (
    <AnimatePresence>
      <motion.div
        role="status"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.18 }}
        className={`fixed top-4 left-4 right-4 max-w-lg mx-auto z-[80] flex items-center justify-between p-3.5 rounded-2xl bg-[#1A212C] border ${borderColors[toast.type] || 'border-[#2A3341]'}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {icons[toast.type] || icons.success}
          <p className="text-sm font-medium text-[#EDEFF3]">{toast.message}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Yopish"
          className="p-1 text-[#8A94A6] hover:text-[#EDEFF3] rounded-lg focus-ring"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
