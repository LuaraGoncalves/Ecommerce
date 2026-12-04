import { useStore } from '../context/StoreContext';

const Toast = () => {
  const { toast } = useStore();
  if (!toast) return null;
  const tone = toast.tone === 'error'
    ? 'border-orange-200 bg-orange-50 text-[#81522b]'
    : 'border-[#31573f] bg-[#31573f] text-white';
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-5">
      <div key={toast.id} role="status" aria-live="polite" className={`pointer-events-auto rounded-2xl border px-5 py-3 text-sm shadow-lg ${tone}`}>
        {toast.text}
      </div>
    </div>
  );
};

export default Toast;
