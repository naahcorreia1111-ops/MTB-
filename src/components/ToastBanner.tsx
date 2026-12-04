import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toast, onClose }) => {
  if (!toast) return null;

  const isSuccess = toast.type === 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-5 right-5 z-50 flex max-w-md items-start gap-3 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur-md transition-all duration-200 ${
        isSuccess
          ? 'border-[#00E676]/50 bg-[#0D1E16]/95 text-[#E8FFF2]'
          : 'border-[#FF2A85]/60 bg-[#230E19]/95 text-[#FFE8F2]'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="mt-0.5 shrink-0 text-[#00E676]" size={18} />
      ) : (
        <AlertCircle className="mt-0.5 shrink-0 text-[#FF2A85]" size={18} />
      )}
      <p className="text-sm font-medium leading-snug">{toast.text}</p>
      <button
        type="button"
        onClick={onClose}
        className="ml-2 rounded-md p-0.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        aria-label="Fechar notificação"
      >
        <X size={15} />
      </button>
    </div>
  );
};
