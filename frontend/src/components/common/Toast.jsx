import { useEffect } from "react";
import { CheckCircle2, XCircle, Info, X } from "lucide-react";

function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3500);

    return () => clearTimeout(timer);
  }, [onClose]);

  const styles = {
    success: {
      icon: CheckCircle2,
      color: "text-emerald-400",
      border: "border-emerald-500/30",
    },
    error: {
      icon: XCircle,
      color: "text-rose-400",
      border: "border-rose-500/30",
    },
    info: {
      icon: Info,
      color: "text-blue-400",
      border: "border-blue-500/30",
    },
  };

  const selectedStyle = styles[type] || styles.success;
  const Icon = selectedStyle.icon;

  return (
    <div
      role="status"
      className={`fixed right-6 top-6 z-[100] flex max-w-sm items-center gap-3 rounded-xl border ${selectedStyle.border} bg-[#172235] px-5 py-4 shadow-2xl`}
    >
      <Icon size={21} className={selectedStyle.color} />

      <p className="flex-1 text-sm font-medium text-slate-100">{message}</p>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close notification"
        className="text-slate-400 transition hover:text-white"
      >
        <X size={18} />
      </button>
    </div>
  );
}

export default Toast;
