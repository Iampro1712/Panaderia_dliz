import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal = ({
  open,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmModalProps) => (
  <AnimatePresence>
    {open && (
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white dark:bg-dark-card w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden"
        >
          <div className={`p-5 flex items-center justify-between ${danger ? 'bg-rose-600' : 'bg-bakery-brown'} text-white`}>
            <div className="flex items-center gap-2 font-bold text-base">
              <AlertTriangle size={20} />
              {title}
            </div>
            <button onClick={onCancel} className="opacity-80 hover:opacity-100 transition-opacity">
              <X size={20} />
            </button>
          </div>

          <div className="p-6">
            <p className="text-stone-600 dark:text-dark-muted text-sm leading-relaxed">{message}</p>
          </div>

          <div className="px-6 pb-6 flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 py-2.5 border border-stone-200 dark:border-dark-border text-stone-600 dark:text-dark-muted font-bold rounded-xl hover:bg-stone-50 dark:hover:bg-dark-surface transition-colors text-sm"
            >
              {cancelLabel}
            </button>
            <button
              onClick={onConfirm}
              className={`flex-1 py-2.5 text-white font-bold rounded-xl text-sm transition-colors ${
                danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-bakery-brown hover:bg-bakery-brown/90'
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);
