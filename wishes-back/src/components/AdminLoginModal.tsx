import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { errorMessage } from '../api';

interface AdminLoginModalProps {
isOpen: boolean;
onClose: () => void;
onSubmit: (password: string) => Promise<void>;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
isOpen,
onClose,
onSubmit,
}) => {
const [password, setPassword] = useState('');
const [error, setError] = useState('');
const [isBusy, setIsBusy] = useState(false);

if (!isOpen) return null;

const handleSubmit = async (e: React.FormEvent) => {
e.preventDefault();
if (!password.trim()) {
setError('يرجى إدخال كلمة المرور');
return;
}
setError('');
setIsBusy(true);
try {
  await onSubmit(password);
  setPassword('');
  onClose();
} catch (err) {
  setError(errorMessage(err));
} finally {
  setIsBusy(false);
}
};

return (
<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
<div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
<div className="mb-4 flex items-center justify-between">
<div className="flex items-center gap-2">
<Lock className="h-5 w-5 text-amber-600" />
<h2 className="text-lg font-bold text-slate-800">دخول الإدارة</h2>
</div>
<button
type="button"
onClick={onClose}
className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
>
<X className="h-5 w-5" />
</button>
</div>

    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          رمز الدخول
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="أدخلي كلمة المرور"
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
        />
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          إلغاء
        </button>
        <button
          type="submit"
          disabled={isBusy}
          className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
        >
          دخول
        </button>
      </div>
    </form>
  </div>
</div>
);
};

export default AdminLoginModal;