import { CheckCircle2, AlertCircle, X } from 'lucide-react';

const STYLES = {
  success: { Icon: CheckCircle2, wrap: 'bg-teal-50 border-teal-200 text-teal-800', iconColor: 'text-teal-600' },
  error: { Icon: AlertCircle, wrap: 'bg-red-50 border-red-200 text-red-800', iconColor: 'text-red-600' },
};

export default function ToastContainer({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm px-4 sm:px-0 pointer-events-none">
      {toasts.map((toast) => {
        const { Icon, wrap, iconColor } = STYLES[toast.type] || STYLES.success;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 border rounded-md shadow-lg px-4 py-3 text-sm ${wrap}`}
          >
            <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconColor}`} />
            <p className="flex-1">{toast.message}</p>
            <button onClick={() => onDismiss(toast.id)} className="press flex-shrink-0 opacity-60 hover:opacity-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
