import React from "react";
import { useAcademic } from "../context/AcademicContext";

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useAcademic();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const icon =
          toast.variant === "error"
            ? "error"
            : toast.variant === "warning"
            ? "warning"
            : toast.variant === "info"
            ? "info"
            : "check_circle";
        const iconColor =
          toast.variant === "error"
            ? "text-red-400"
            : toast.variant === "warning"
            ? "text-amber-400"
            : toast.variant === "info"
            ? "text-primary-fixed-dim"
            : "text-emerald-400";

        return (
          <div
            key={toast.id}
            className="pointer-events-auto bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-xl flex items-start gap-3 transition-all duration-200 border border-white/10"
          >
            <span className={`material-symbols-outlined ${iconColor} mt-0.5`}>
              {icon}
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-display text-xs font-semibold">
                {toast.title}
              </p>
              <p className="text-xs text-surface-container-highest/90 mt-0.5 leading-snug">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-surface-container-highest/70 hover:text-white transition-colors"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        );
      })}
    </div>
  );
};
