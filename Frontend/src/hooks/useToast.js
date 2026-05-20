import { useToastContext } from "../app/providers/ToastProvider";

export default function useToast() {
  return useToastContext();
}
