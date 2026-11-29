import React from 'react';
import { useModal, ToastMessage } from '../../context/ModalContext';
import { CheckCircle2, AlertCircle, AlertTriangle, Radio, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useModal();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const getStyles = () => {
          switch (toast.type) {
            case 'SAFE':
              return {
                bg: 'bg-[#E8F5E9] border-[#239B62]/40 text-[#1B5E20]',
                icon: <CheckCircle2 className="w-5 h-5 text-[#239B62] shrink-0" />
              };
            case 'DANGER':
              return {
                bg: 'bg-[#FFEBEE] border-[#DC4545]/40 text-[#B71C1C]',
                icon: <AlertCircle className="w-5 h-5 text-[#DC4545] shrink-0 animate-pulse" />
              };
            case 'WARNING':
              return {
                bg: 'bg-[#FFF8E1] border-[#D99A32]/40 text-[#B7791F]',
                icon: <AlertTriangle className="w-5 h-5 text-[#D99A32] shrink-0" />
              };
            case 'NETWORK':
              return {
                bg: 'bg-[#E0F7FA] border-[#62BFCB]/50 text-[#006064]',
                icon: <Radio className="w-5 h-5 text-[#62BFCB] shrink-0 animate-pulse" />
              };
            default:
              return {
                bg: 'bg-[#E3F2FD] border-[#6686A8]/40 text-[#1565C0]',
                icon: <Info className="w-5 h-5 text-[#6686A8] shrink-0" />
              };
          }
        };

        const style = getStyles();

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl border shadow-xl backdrop-blur-md transition-all transform animate-in slide-in-from-bottom-5 duration-300 ${style.bg}`}
          >
            {style.icon}
            <div className="flex-1 pr-2">
              <h4 className="text-xs font-bold leading-tight">{toast.title}</h4>
              <p className="text-[11px] opacity-90 mt-0.5 leading-snug">{toast.description}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-inherit opacity-60 hover:opacity-100 p-0.5 rounded transition-opacity"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
