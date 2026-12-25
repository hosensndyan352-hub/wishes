import React, { useState } from 'react';
import { CheckCircle2, Mail, Phone, ShieldCheck, X } from 'lucide-react';
import { errorMessage } from '../api';
import { DonorUser } from '../types';

interface DonorLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendCode: (email: string) => Promise<void>;
  onVerifyCode: (input: { email: string; code: string; name: string; backupPhone?: string }) => Promise<void>;
  currentDonor: DonorUser | null;
  onLogout: () => void;
}

export const DonorLoginModal: React.FC<DonorLoginModalProps> = ({
  isOpen,
  onClose,
  onSendCode,
  onVerifyCode,
  currentDonor,
  onLogout,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [codeSentTo, setCodeSentTo] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [enteredCode, setEnteredCode] = useState('');
  const [backupPhone, setBackupPhone] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSendCode = async () => {
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('يرجى إدخال بريد إلكتروني صحيح أولاً.');
      return;
    }
    setIsBusy(true);
    try {
      await onSendCode(email.trim());
      setCodeSentTo(email.trim());
      setEnteredCode('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setIsBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('يرجى كتابة الاسم الكريم.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (!codeSentTo) {
      setError('يرجى الضغط على "إرسال كود التحقق" للتحقق من بريدك الإلكتروني.');
      return;
    }

    setIsBusy(true);
    try {
      await onVerifyCode({
        name: name.trim(),
        email: email.trim(),
        code: enteredCode.trim(),
        backupPhone: backupPhone.trim() || undefined,
      });
      setName('');
      setEmail('');
      setCodeSentTo(null);
      setEnteredCode('');
      setBackupPhone('');
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#292524]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="donor-login-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#E7DEC9] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#F2EAE0] pb-4">
          <div>
            <h2 id="donor-login-title" className="font-display text-xl font-bold text-[#292524]">
              {currentDonor ? 'حساب المتبرع المسجل' : 'تسجيل الدخول'}
            </h2>
            <p className="mt-1 text-sm text-[#57534E]">
              {currentDonor
                ? 'أنت مسجل حالياً في قائمة المتبرعين لدى منصة wishes.'
                : 'سجّل بياناتك ليتم إدراجك في قائمة المتبرعين وتسهيل متابعة مساهماتك.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="rounded-lg p-1.5 text-[#78716C] transition-colors hover:bg-[#F7F2EA] hover:text-[#292524]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {currentDonor ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-lg border border-[#D4E2B8] bg-[#F5F9EC] p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#4D7C0F]">
                <CheckCircle2 className="h-4 w-4" />
                <span>تم التحقق من الحساب بنجاح</span>
              </div>
              <dl className="mt-3 space-y-2 text-sm text-[#292524]">
                <div className="flex justify-between">
                  <dt className="text-[#57534E]">الاسم:</dt>
                  <dd className="font-semibold">{currentDonor.name}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#57534E]">البريد الإلكتروني:</dt>
                  <dd className="font-medium" dir="ltr">
                    {currentDonor.email}
                  </dd>
                </div>
                {currentDonor.backupPhone && (
                  <div className="flex justify-between">
                    <dt className="text-[#57534E]">رقم الهاتف الاحتياطي:</dt>
                    <dd className="tabular-nums font-medium" dir="ltr">
                      {currentDonor.backupPhone}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="rounded-lg border border-[#DDD2BE] px-4 py-2 text-sm font-medium text-[#57534E] transition-colors hover:bg-[#FDFBF7] hover:text-[#292524]"
              >
                تسجيل الخروج
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-[#D97706] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#B45309]"
              >
                متابعة التصفح
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="modal-donor-name" className="block text-sm font-semibold text-[#292524]">
                الاسم الكامل
              </label>
              <input
                id="modal-donor-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: سارة العتيبي"
                className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3.5 py-2.5 text-sm text-[#292524] placeholder-[#A8A29E] focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="modal-donor-email" className="block text-sm font-semibold text-[#292524]">
                البريد الإلكتروني
              </label>
              <div className="mt-1.5 flex gap-2">
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
                  <input
                    id="modal-donor-email"
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] py-2.5 pr-9 pl-3 text-left text-sm text-[#292524] placeholder-[#A8A29E] focus:border-[#D97706] focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSendCode}
                  disabled={isBusy}
                  className="whitespace-nowrap shrink-0 rounded-lg border border-[#F3C8B8] bg-[#FDF2EE] px-3.5 py-2.5 text-xs font-semibold text-[#B45309] transition-colors hover:bg-[#FAE4DC]"
                >
                  إرسال كود التحقق
                </button>
              </div>
              {codeSentTo && (
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-[#F3D7B6] bg-[#FEF7EC] px-3 py-2 text-xs text-[#92400E]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#D97706]" />
                  <span>تم إرسال كود التحقق إلى {codeSentTo}</span>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="modal-donor-code" className="block text-sm font-semibold text-[#292524]">
                كود التحقق
              </label>
              <input
                id="modal-donor-code"
                type="text"
                dir="ltr"
                value={enteredCode}
                onChange={(e) => setEnteredCode(e.target.value)}
                placeholder="أدخل الكود المكون من 6 أرقام"
                className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3.5 py-2.5 text-left text-sm tabular-nums text-[#292524] placeholder-[#A8A29E] focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="modal-donor-phone" className="block text-sm font-semibold text-[#292524]">
                رقم الهاتف الإضافي <span className="font-normal text-[#78716C]">(اختياري)</span>
              </label>
              <div className="relative mt-1.5">
                <Phone className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
                <input
                  id="modal-donor-phone"
                  type="tel"
                  dir="ltr"
                  value={backupPhone}
                  onChange={(e) => setBackupPhone(e.target.value)}
                  placeholder="05XXXXXXXX"
                  className="w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] py-2.5 pr-9 pl-3 text-left text-sm tabular-nums text-[#292524] placeholder-[#A8A29E] focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>
              <p className="mt-1.5 text-xs text-[#57534E]">
                يُضاف كرقم احتياطي بدون الحاجة للتحقق، ويساعدك في استعادة الوصول لحسابك إذا فقدت كلمة المرور أو تعذر فتح البريد الإلكتروني.
              </p>
            </div>

            {error && (
              <p className="rounded-lg border border-[#F2C6BB] bg-[#FDF2EE] px-3 py-2 text-xs font-medium text-[#9A3412]">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#DDD2BE] px-4 py-2 text-sm font-medium text-[#57534E] transition-colors hover:bg-[#FDFBF7]"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={isBusy}
                className="rounded-lg bg-[#D97706] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#B45309]"
              >
                تأكيد التسجيل والدخول
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
