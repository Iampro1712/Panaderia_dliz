import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle, XCircle, X } from 'lucide-react';

export type ToastType = 'success' | 'error';

export interface ToastData {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastProps {
  toasts: ToastData[];
  onRemove: (id: number) => void;
}

const ToastItem = ({ toast, onRemove }: { toast: ToastData; onRemove: (id: number) => void }) => {
  useEffect(() => {
    const t = setTimeout(() => onRemove(toast.id), 4000);
    return () => clearTimeout(t);
  }, [toast.id, onRemove]);

  const isSuccess = toast.type === 'success';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className={`flex items-start gap-3 px-4 py-3.5 rounded-2xl shadow-xl min-w-[280px] max-w-sm border ${
        isSuccess
          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
          : 'bg-rose-50 border-rose-200 text-rose-800'
      }`}
    >
      <div className={`shrink-0 mt-0.5 ${isSuccess ? 'text-emerald-500' : 'text-rose-500'}`}>
        {isSuccess ? <CheckCircle size={18} /> : <XCircle size={18} />}
      </div>
      <p className="text-sm font-semibold flex-1 leading-snug">{toast.message}</p>
      <button
        onClick={() => onRemove(toast.id)}
        className={`shrink-0 mt-0.5 opacity-50 hover:opacity-100 transition-opacity ${
          isSuccess ? 'text-emerald-700' : 'text-rose-700'
        }`}
      >
        <X size={15} />
      </button>
    </motion.div>
  );
};

export const ToastContainer = ({ toasts, onRemove }: ToastProps) => (
  <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 items-end">
    <AnimatePresence>
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onRemove={onRemove} />
      ))}
    </AnimatePresence>
  </div>
);

let _nextId = 1;
export const useToast = () => {
  const [toasts, setToasts] = React.useState<ToastData[]>([]);

  const show = (message: string, type: ToastType = 'success') => {
    const id = _nextId++;
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const remove = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return { toasts, show, remove };
};
