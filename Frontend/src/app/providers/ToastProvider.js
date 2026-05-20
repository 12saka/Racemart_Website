import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ToastContext = createContext(null);

const icons = {
  success: CheckCircle2,
  error: XCircle,
  info: Info
};

export function ToastProvider({ children }) {
  const [messages, setMessages] = useState([]);

  const dismiss = useCallback((id) => {
    setMessages((current) => current.filter((message) => message.id !== id));
  }, []);

  const notify = useCallback(
    ({ title, message, type = "info" }) => {
      const id = crypto.randomUUID();
      setMessages((current) => [...current, { id, title, message, type }]);
      window.setTimeout(() => dismiss(id), 4200);
    },
    [dismiss]
  );

  const value = useMemo(() => ({ notify, dismiss }), [dismiss, notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="true">
        {messages.map((item) => {
          const Icon = icons[item.type] || Info;
          return (
            <article className={`toast toast-${item.type}`} key={item.id}>
              <Icon size={22} />
              <div>
                <strong>{item.title}</strong>
                {item.message && <span>{item.message}</span>}
              </div>
              <button onClick={() => dismiss(item.id)} aria-label="Dismiss message">
                <X size={16} />
              </button>
            </article>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToastContext() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToastContext must be used inside ToastProvider");
  return context;
}
