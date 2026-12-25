import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Mail,
  PackageCheck,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import {
  DonorUser,
  TransferMethod,
  TransferSource,
  Wish,
} from '../types';
import { errorMessage } from '../api';

export interface DonationPayload {
  method: TransferMethod;
  wishId: string;
  donorName: string;
  backupPhone?: string;
  notes?: string;
  amount?: number;
  sourceId?: string;
  preferredDate?: string;
  preferredTime?: string;
  branchName?: string;
}

interface DonorViewProps {
  wishes: Wish[];
  selectedWishId: string | null;
  onSelectWishId: (wishId: string) => void;
  transferSources: TransferSource[];
  currentDonor: DonorUser | null;
  onSendCode: (email: string) => Promise<void>;
  onVerifyCode: (input: { email: string; code: string; name?: string; backupPhone?: string }) => Promise<void>;
  onSubmitDonation: (payload: DonationPayload) => Promise<void>;
  onBackToMain: () => void;
}

export const DonorView: React.FC<DonorViewProps> = ({
  wishes,
  selectedWishId,
  onSelectWishId,
  transferSources,
  currentDonor,
  onSendCode,
  onVerifyCode,
  onSubmitDonation,
  onBackToMain,
}) => {
  const openWishes = useMemo(
    () => wishes.filter((w) => w.status !== 'fulfilled'),
    [wishes]
  );

  const selectedWish = useMemo(() => {
    return (
      wishes.find((w) => w.id === selectedWishId) ||
      openWishes[0] ||
      wishes[0] ||
      null
    );
  }, [wishes, openWishes, selectedWishId]);

  const activeSources = useMemo(
    () => transferSources.filter((s) => s.isActive),
    [transferSources]
  );

  const [donorName, setDonorName] = useState(currentDonor?.name || '');
  const [email, setEmail] = useState(currentDonor?.email || '');
  const [backupPhone, setBackupPhone] = useState(currentDonor?.backupPhone || '');
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [isEmailVerified, setIsEmailVerified] = useState(Boolean(currentDonor?.verified));
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (currentDonor) {
      setDonorName(currentDonor.name);
      setEmail(currentDonor.email);
      setBackupPhone(currentDonor.backupPhone || '');
      setIsEmailVerified(true);
    } else {
      setIsEmailVerified(false);
    }
  }, [currentDonor]);

  const [method, setMethod] = useState<TransferMethod>('financial');
  const [selectedSourceId, setSelectedSourceId] = useState<string>(
    activeSources[0]?.id || ''
  );
  const [copiedIbanId, setCopiedIbanId] = useState<string | null>(null);

  const remainingNeeded = selectedWish
    ? Math.max(0, selectedWish.estimatedCost - selectedWish.paidAmount)
    : 0;
  const [donationAmount, setDonationAmount] = useState<string>(
    remainingNeeded > 0 ? String(Math.min(250, remainingNeeded)) : ''
  );
  const [financialNotes, setFinancialNotes] = useState('');

  const [branchName, setBranchName] = useState('المركز الرئيسي — الرياض (حي العليا)');
  const [preferredDate, setPreferredDate] = useState(() => new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10));
  const [preferredTime, setPreferredTime] = useState('مساءً (4:00 م - 8:00 م)');
  const [deliveryNotes, setDeliveryNotes] = useState('');

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    method: TransferMethod;
    wishTitle: string;
    orphanName: string;
    amountContributed: number;
    newPaidAmount: number;
    estimatedCost: number;
    remainingAfter: number;
    sourceOrBranch: string;
  } | null>(null);

  useEffect(() => {
    if (selectedWish) {
      const rem = Math.max(0, selectedWish.estimatedCost - selectedWish.paidAmount);
      setDonationAmount(rem > 0 ? String(Math.min(250, rem)) : '');
    }
  }, [selectedWish?.id]);

  useEffect(() => {
    if (activeSources.length > 0 && !activeSources.some((s) => s.id === selectedSourceId)) {
      setSelectedSourceId(activeSources[0].id);
    }
  }, [activeSources, selectedSourceId]);

  const handleSendVerificationCode = async () => {
    setAuthError(null);
    setAuthMessage(null);
    if (!email.trim() || !email.includes('@')) {
      setAuthError('يرجى إدخال بريد إلكتروني صالح لإرسال كود التحقق.');
      return;
    }
    setIsBusy(true);
    try {
      await onSendCode(email.trim());
      setIsCodeSent(true);
      setVerificationCode('');
      setIsEmailVerified(false);
      setAuthMessage(`تم إرسال كود التحقق إلى ${email.trim()}`);
    } catch (error) {
      setAuthError(errorMessage(error));
    } finally {
      setIsBusy(false);
    }
  };

  const handleVerifyCode = async () => {
    setAuthError(null);
    if (!isCodeSent) {
      setAuthError('اضغط على "إرسال كود التحقق" أولاً.');
      return;
    }
    setIsBusy(true);
    try {
      await onVerifyCode({
        email: email.trim(),
        code: verificationCode.trim(),
        name: donorName.trim() || undefined,
        backupPhone: backupPhone.trim() || undefined,
      });
      setIsEmailVerified(true);
      setAuthMessage('تم التحقق من البريد الإلكتروني بنجاح.');
    } catch (error) {
      setAuthError(errorMessage(error));
    } finally {
      setIsBusy(false);
    }
  };

  const handleCopyIban = async (source: TransferSource) => {
    try {
      await navigator.clipboard.writeText(source.iban);
      setCopiedIbanId(source.id);
      setTimeout(() => setCopiedIbanId(null), 2000);
    } catch {
      setCopiedIbanId(source.id);
      setTimeout(() => setCopiedIbanId(null), 2000);
    }
  };

  const numericContribution =
    method === 'financial' ? Math.max(0, Number(donationAmount) || 0) : remainingNeeded;

  const projectedPaid = selectedWish
    ? Math.min(selectedWish.estimatedCost, selectedWish.paidAmount + numericContribution)
    : 0;
  const projectedRemaining = selectedWish
    ? Math.max(0, selectedWish.estimatedCost - projectedPaid)
    : 0;

  const basePct = selectedWish
    ? Math.min(100, Math.round((selectedWish.paidAmount / selectedWish.estimatedCost) * 100))
    : 0;
  const addedPct = selectedWish
    ? Math.min(
        100 - basePct,
        Math.round((numericContribution / selectedWish.estimatedCost) * 100)
      )
    : 0;

  const send = async (payload: DonationPayload) => {
    setIsBusy(true);
    try {
      await onSubmitDonation(payload);
      return true;
    } catch (error) {
      setSubmitError(errorMessage(error));
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!selectedWish) {
      setSubmitError('يرجى اختيار أمنية للمساهمة فيها.');
      return;
    }
    if (selectedWish.status === 'fulfilled') {
      setSubmitError('هذه الأمنية تم تحقيقها بالكامل بالفعل. يمكنك اختيار أمنية أخرى.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setSubmitError('يرجى إدخال البريد الإلكتروني وإتمام التحقق أولاً.');
      return;
    }
    if (!isEmailVerified) {
      setSubmitError('يرجى إدخال كود التحقق والضغط على "تأكيد الكود" لإتمام التحقق من البريد الإلكتروني.');
      return;
    }

    const effectiveDonorName = donorName.trim() || 'متبرع كريم';

    if (method === 'financial') {
      const amountNum = Number(donationAmount);
      if (!amountNum || amountNum <= 0) {
        setSubmitError('يرجى إدخال مبلغ تبرع مالي صحيح أكبر من صفر.');
        return;
      }
      if (amountNum > remainingNeeded) {
        setSubmitError(
          `المبلغ المدخل يتجاوز المبلغ المتبقي للأمنية (${remainingNeeded.toLocaleString('en-US')} ر.س).`
        );
        return;
      }
      const chosenSource =
        activeSources.find((s) => s.id === selectedSourceId) || activeSources[0];
      if (!chosenSource) {
        setSubmitError('لا توجد حسابات تحويل مفعلة حالياً.');
        return;
      }

      const sent = await send({
        method: 'financial',
        wishId: selectedWish.id,
        donorName: effectiveDonorName,
        backupPhone: backupPhone.trim() || undefined,
        amount: amountNum,
        sourceId: chosenSource.id,
        notes: financialNotes.trim() || undefined,
      });
      if (!sent) return;

      const newPaid = selectedWish.paidAmount + amountNum;
      setReceipt({
        method: 'financial',
        wishTitle: selectedWish.title,
        orphanName: selectedWish.orphanName,
        amountContributed: amountNum,
        newPaidAmount: newPaid,
        estimatedCost: selectedWish.estimatedCost,
        remainingAfter: Math.max(0, selectedWish.estimatedCost - newPaid),
        sourceOrBranch: chosenSource.bankName,
      });
    } else {
      const sent = await send({
        method: 'in-kind',
        wishId: selectedWish.id,
        donorName: effectiveDonorName,
        backupPhone: backupPhone.trim() || undefined,
        preferredDate,
        preferredTime,
        branchName,
        notes: deliveryNotes.trim() || undefined,
      });
      if (!sent) return;

      setReceipt({
        method: 'in-kind',
        wishTitle: selectedWish.title,
        orphanName: selectedWish.orphanName,
        amountContributed: remainingNeeded,
        newPaidAmount: selectedWish.estimatedCost,
        estimatedCost: selectedWish.estimatedCost,
        remainingAfter: 0,
        sourceOrBranch: branchName,
      });
    }
  };

  if (receipt) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-[#D4E2B8] bg-white p-8">
          <div className="flex items-center gap-3 text-[#4D7C0F]">
            <CheckCircle2 className="h-8 w-8 shrink-0" />
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[#292524]">
                جزاك الله خيراً! تم تسجيل مساهمتك بنجاح
              </h1>
              <p className="mt-1 text-sm text-[#57534E]">
                أمنية: {receipt.wishTitle} · الطفل: {receipt.orphanName}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-[#E7DEC9] bg-[#FDFBF7] p-5">
            {receipt.method === 'financial' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <span className="text-xs text-[#78716C]">مبلغ مساهمتك</span>
                    <p className="font-display tabular-nums mt-1 text-xl font-bold text-[#4D7C0F]">
                      {receipt.amountContributed.toLocaleString('en-US')} ر.س
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-[#78716C]">المدفوع بعد التأكيد</span>
                    <p className="font-display tabular-nums mt-1 text-xl font-bold text-[#292524]">
                      {receipt.newPaidAmount.toLocaleString('en-US')} ر.س
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-[#78716C]">الباقي بعد التأكيد</span>
                    <p className="font-display tabular-nums mt-1 text-xl font-bold text-[#B45309]">
                      {receipt.remainingAfter.toLocaleString('en-US')} ر.س
                    </p>
                  </div>
                </div>

                <div className="h-3 w-full overflow-hidden rounded-full bg-[#EFE6D5]">
                  <div
                    className="h-full rounded-full bg-[#65A30D]"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((receipt.newPaidAmount / receipt.estimatedCost) * 100)
                      )}%`,
                    }}
                  />
                </div>

                {receipt.remainingAfter > 0 ? (
                  <p className="rounded-lg border border-[#F0D7BA] bg-[#FBF4E9] px-4 py-2.5 text-sm text-[#92400E]">
                    سيُحتسب مبلغك بعد تأكيد الإدارة استلام التحويل، ويبقى بعدها{' '}
                    <strong className="tabular-nums font-bold">
                      {receipt.remainingAfter.toLocaleString('en-US')} ر.س
                    </strong>{' '}
                    متبقٍ لإكمال تحقيق هذه الأمنية بالكامل.
                  </p>
                ) : (
                  <p className="rounded-lg border border-[#D4E2B8] bg-[#F5F9EC] px-4 py-2.5 text-sm font-semibold text-[#4D7C0F]">
                    مساهمتك تكمل تغطية الأمنية بعد تأكيد الإدارة استلام التحويل، وستظهر رسمة شكر من الطفل قريباً بإذن الله.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2 text-sm text-[#292524]">
                <p className="font-semibold">
                  تم تأكيد موعد التوصيل المباشر للأمنية لدى الجمعية ({receipt.sourceOrBranch}).
                </p>
                <p className="text-[#57534E]">
                  سيتم استلام الغرض وتسليمه للطفل {receipt.orphanName} وتحديث حالة الأمنية إلى «تم تحقيقها» بعد الاستلام.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setReceipt(null);
                onBackToMain();
              }}
              className="rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B45309]"
            >
              العودة إلى صفحة الأمنيات
            </button>
            <button
              type="button"
              onClick={() => setReceipt(null)}
              className="rounded-lg border border-[#DDD2BE] px-5 py-2.5 text-sm font-semibold text-[#292524] transition-colors hover:bg-[#FDFBF7]"
            >
              المساهمة في أمنية أخرى
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToMain}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57534E] transition-colors hover:text-[#292524]"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>العودة إلى كل الأمنيات</span>
          </button>
          <h1 className="font-display mt-2 text-2xl font-extrabold text-[#292524] sm:text-3xl">
            تحقيق أمنية طفل
          </h1>
        </div>

        <div className="min-w-[260px]">
          <label htmlFor="donor-wish-select" className="block text-xs font-semibold text-[#57534E]">
            الأمنية المختارة
          </label>
          <select
            id="donor-wish-select"
            value={selectedWish?.id || ''}
            onChange={(e) => onSelectWishId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#DDD2BE] bg-white px-3 py-2 text-sm font-medium text-[#292524] focus:border-[#D97706] focus:outline-none"
          >
            {wishes.map((w) => (
              <option key={w.id} value={w.id}>
                {w.title} — {w.orphanName} ({w.status === 'fulfilled' ? 'محققة' : `متبقي ${(w.estimatedCost - w.paidAmount).toLocaleString('en-US')} ر.س`})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-[#E7DEC9] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#F2EAE0] pb-3">
              <h2 className="font-display text-lg font-bold text-[#292524]">
                1. بياناتك والتحقق من البريد الإلكتروني
              </h2>
              {isEmailVerified && (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4D7C0F]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>تم التحقق</span>
                </span>
              )}
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="donor-name-input" className="block text-sm font-semibold text-[#292524]">
                  الاسم الكامل
                </label>
                <input
                  id="donor-name-input"
                  type="text"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder="الاسم الذي يظهر في سجل العطاء وبطاقة الشكر"
                  className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3.5 py-2.5 text-sm text-[#292524] placeholder-[#A8A29E] focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="donor-email-input" className="block text-sm font-semibold text-[#292524]">
                  البريد الإلكتروني
                </label>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Mail className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
                    <input
                      id="donor-email-input"
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setIsEmailVerified(false);
                      }}
                      placeholder="name@example.com"
                      className="w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] py-2.5 pr-9 pl-3 text-left text-sm text-[#292524] placeholder-[#A8A29E] focus:border-[#D97706] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSendVerificationCode}
                    disabled={isBusy}
                    className="whitespace-nowrap shrink-0 rounded-lg border border-[#F3C8B8] bg-[#FDF2EE] px-4 py-2.5 text-xs font-semibold text-[#B45309] transition-colors hover:bg-[#FAE4DC]"
                  >
                    إرسال كود التحقق
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="donor-code-input" className="block text-sm font-semibold text-[#292524]">
                  كود التحقق
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="donor-code-input"
                    type="text"
                    dir="ltr"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    placeholder="أدخل الكود المرسل لبريدك"
                    disabled={isEmailVerified}
                    className="flex-1 rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3.5 py-2.5 text-left text-sm tabular-nums text-[#292524] placeholder-[#A8A29E] focus:border-[#D97706] focus:bg-white focus:outline-none disabled:opacity-60"
                  />
                  {!isEmailVerified && (
                    <button
                      type="button"
                      onClick={handleVerifyCode}
                      className="whitespace-nowrap shrink-0 rounded-lg bg-[#D97706] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#B45309]"
                    >
                      تأكيد الكود
                    </button>
                  )}
                </div>
              </div>

              {authMessage && (
                <div className="flex items-center gap-2 rounded-lg border border-[#F3D7B6] bg-[#FEF7EC] px-3.5 py-2.5 text-xs text-[#92400E]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#D97706]" />
                  <span>{authMessage}</span>
                </div>
              )}

              {authError && (
                <div className="rounded-lg border border-[#F2C6BB] bg-[#FDF2EE] px-3.5 py-2.5 text-xs text-[#9A3412]">
                  {authError}
                </div>
              )}

              <div className="border-t border-[#F2EAE0] pt-4">
                <label htmlFor="donor-backup-phone" className="block text-sm font-semibold text-[#292524]">
                  رقم الهاتف الإضافي <span className="font-normal text-[#78716C]">(اختياري · بدون تحقق)</span>
                </label>
                <div className="relative mt-1.5">
                  <Phone className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
                  <input
                    id="donor-backup-phone"
                    type="tel"
                    dir="ltr"
                    value={backupPhone}
                    onChange={(e) => setBackupPhone(e.target.value)}
                    placeholder="05XXXXXXXX"
                    className="w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] py-2.5 pr-9 pl-3 text-left text-sm tabular-nums text-[#292524] placeholder-[#A8A29E] focus:border-[#D97706] focus:bg-white focus:outline-none"
                  />
                </div>
                <p className="mt-1.5 text-xs text-[#57534E]">
                  ملاحظة: يُضاف رقم الهاتف كوسيلة احتياطية بدون كود تحقق، لمساعدتك في استعادة حسابك في حال فقدان كلمة المرور أو تعذر الوصول إلى البريد الإلكتروني.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#E7DEC9] bg-white p-6">
            <h2 className="font-display border-b border-[#F2EAE0] pb-3 text-lg font-bold text-[#292524]">
              2. تحديد طريقة تحقيق وتوصيل الأمنية
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMethod('financial')}
                className={`flex items-center gap-3 rounded-xl border p-4 text-right transition-colors ${
                  method === 'financial'
                    ? 'border-[#D97706] bg-[#FEF7EC] text-[#292524]'
                    : 'border-[#E7DEC9] bg-[#FDFBF7] text-[#57534E] hover:border-[#D97706]'
                }`}
              >
                <CreditCard
                  className={`h-5 w-5 shrink-0 ${
                    method === 'financial' ? 'text-[#D97706]' : 'text-[#78716C]'
                  }`}
                />
                <div>
                  <span className="block text-sm font-bold text-[#292524]">تبرع مالي</span>
                  <span className="block text-xs text-[#57534E]">
                    تحويل بنكي كلي أو جزئي عبر حسابات الجمعية
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMethod('in-kind')}
                className={`flex items-center gap-3 rounded-xl border p-4 text-right transition-colors ${
                  method === 'in-kind'
                    ? 'border-[#E07A5F] bg-[#FDF5F0] text-[#292524]'
                    : 'border-[#E7DEC9] bg-[#FDFBF7] text-[#57534E] hover:border-[#E07A5F]'
                }`}
              >
                <PackageCheck
                  className={`h-5 w-5 shrink-0 ${
                    method === 'in-kind' ? 'text-[#C2593F]' : 'text-[#78716C]'
                  }`}
                />
                <div>
                  <span className="block text-sm font-bold text-[#292524]">
                    توصيل الأمنية بنفسي للجمعية
                  </span>
                  <span className="block text-xs text-[#57534E]">
                    إحضار الغرض المطلوب مباشرة لمقر الجمعية
                  </span>
                </div>
              </button>
            </div>

            {method === 'financial' ? (
              <div className="mt-6 space-y-5">
                <div>
                  <p className="text-sm font-semibold text-[#292524]">
                    حسابات التحويل البنكية المعتمدة
                  </p>
                  <div className="mt-2.5 space-y-3">
                    {activeSources.map((src) => (
                      <div
                        key={src.id}
                        onClick={() => setSelectedSourceId(src.id)}
                        className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                          selectedSourceId === src.id
                            ? 'border-[#D97706] bg-[#FEF9F1]'
                            : 'border-[#E7DEC9] bg-white hover:border-[#D6CBB8]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-[#B45309]" />
                            <span className="font-display text-sm font-bold text-[#292524]">
                              {src.bankName}
                            </span>
                          </div>
                          <span className="text-xs text-[#57534E]">{src.accountHolder}</span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="space-y-1 text-[#57534E]">
                            <p>
                              رقم الحساب:{' '}
                              <span className="tabular-nums font-semibold text-[#292524]" dir="ltr">
                                {src.accountNumber}
                              </span>
                            </p>
                            <p>
                              الآيبان (IBAN):{' '}
                              <span className="tabular-nums font-semibold text-[#292524]" dir="ltr">
                                {src.iban}
                              </span>
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={(ev) => {
                              ev.stopPropagation();
                              void handleCopyIban(src);
                            }}
                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDD2BE] bg-white px-3 py-1.5 text-xs font-semibold text-[#292524] transition-colors hover:border-[#D97706]"
                          >
                            {copiedIbanId === src.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#4D7C0F]" />
                                <span className="text-[#4D7C0F]">تم النسخ</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5 text-[#B45309]" />
                                <span>نسخ الآيبان</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="donation-amount" className="block text-sm font-semibold text-[#292524]">
                    مبلغ المساهمة المالية (ر.س)
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[100, 250, 500].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        disabled={remainingNeeded < preset}
                        onClick={() => setDonationAmount(String(preset))}
                        className="rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-1.5 text-xs font-semibold tabular-nums text-[#292524] transition-colors hover:border-[#D97706] disabled:opacity-40"
                      >
                        {preset} ر.س
                      </button>
                    ))}
                    {remainingNeeded > 0 && (
                      <button
                        type="button"
                        onClick={() => setDonationAmount(String(remainingNeeded))}
                        className="rounded-lg border border-[#D97706] bg-[#FEF7EC] px-3 py-1.5 text-xs font-semibold tabular-nums text-[#B45309] transition-colors hover:bg-[#FDEBD0]"
                      >
                        كامل المتبقي ({remainingNeeded.toLocaleString('en-US')} ر.س)
                      </button>
                    )}
                  </div>
                  <input
                    id="donation-amount"
                    type="number"
                    min={1}
                    max={remainingNeeded || undefined}
                    value={donationAmount}
                    onChange={(e) => setDonationAmount(e.target.value)}
                    placeholder="أدخل مبلغ التبرع"
                    className="mt-2.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3.5 py-2.5 text-sm font-bold tabular-nums text-[#292524] focus:border-[#D97706] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="financial-notes" className="block text-sm font-semibold text-[#292524]">
                    رقم المرجع البنكي أو ملاحظات <span className="font-normal text-[#78716C]">(اختياري)</span>
                  </label>
                  <input
                    id="financial-notes"
                    type="text"
                    value={financialNotes}
                    onChange={(e) => setFinancialNotes(e.target.value)}
                    placeholder="مثال: تم التحويل من حساب الراجحي"
                    className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3.5 py-2.5 text-sm text-[#292524] placeholder-[#A8A29E] focus:border-[#D97706] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-[#F0D4C8] bg-[#FDF5F0] p-4 text-xs leading-relaxed text-[#9A3412]">
                  شكراً لمبادرتك بإحضار الأمنية بنفسك! تستقبل فروع الجمعية الهدايا يومياً من الساعة
                  9:00 صباحاً حتى 8:00 مساءً ليتم تسليمها للطفل باسمك.
                </div>

                <div>
                  <label htmlFor="delivery-branch" className="block text-sm font-semibold text-[#292524]">
                    فرع الجمعية للاستلام
                  </label>
                  <select
                    id="delivery-branch"
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3.5 py-2.5 text-sm text-[#292524] focus:border-[#E07A5F] focus:bg-white focus:outline-none"
                  >
                    <option value="المركز الرئيسي — الرياض (حي العليا)">المركز الرئيسي — الرياض (حي العليا)</option>
                    <option value="فرع جدة — حي الروضة">فرع جدة — حي الروضة</option>
                    <option value="فرع الدمام — حي الشاطئ">فرع الدمام — حي الشاطئ</option>
                    <option value="فرع مكة المكرمة — العزيزية">فرع مكة المكرمة — العزيزية</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="delivery-date" className="block text-sm font-semibold text-[#292524]">
                      تاريخ التوصيل المفضل
                    </label>
                    <input
                      id="delivery-date"
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3.5 py-2.5 text-sm tabular-nums text-[#292524] focus:border-[#E07A5F] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="delivery-time" className="block text-sm font-semibold text-[#292524]">
                      الفترة المناسبة
                    </label>
                    <select
                      id="delivery-time"
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3.5 py-2.5 text-sm text-[#292524] focus:border-[#E07A5F] focus:bg-white focus:outline-none"
                    >
                      <option value="صباحاً (9:00 ص - 1:00 م)">صباحاً (9:00 ص - 1:00 م)</option>
                      <option value="مساءً (4:00 م - 8:00 م)">مساءً (4:00 م - 8:00 م)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="delivery-notes" className="block text-sm font-semibold text-[#292524]">
                    ملاحظات التوصيل
                  </label>
                  <textarea
                    id="delivery-notes"
                    rows={2}
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="تفاصيل إضافية حول تغليف الهدية أو موعد الوصول..."
                    className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3.5 py-2.5 text-sm text-[#292524] placeholder-[#A8A29E] focus:border-[#E07A5F] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            {submitError && (
              <div className="mt-4 rounded-lg border border-[#F2C6BB] bg-[#FDF2EE] px-4 py-2.5 text-xs font-medium text-[#9A3412]">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={isBusy || !selectedWish || selectedWish.status === 'fulfilled'}
              className="mt-6 w-full rounded-lg bg-[#D97706] px-5 py-3 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#B45309] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {method === 'financial'
                ? 'تأكيد المساهمة المالية'
                : 'تأكيد التوصيل المباشر للجمعية'}
            </button>
          </section>
        </form>

        <aside className="lg:col-span-5">
          {selectedWish && (
            <div className="sticky top-24 rounded-xl border border-[#E7DEC9] bg-white p-6">
              <div className="flex items-center justify-between text-xs text-[#78716C]">
                <span>{selectedWish.category}</span>
                <span>{selectedWish.city}</span>
              </div>

              <h2 className="font-display mt-2 text-xl font-extrabold text-[#292524]">
                {selectedWish.title}
              </h2>
              <p className="mt-1 text-sm font-medium text-[#B45309]">
                لليتيم: {selectedWish.orphanName} · {selectedWish.age} سنوات
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                {selectedWish.details}
              </p>

              <div className="mt-6 rounded-xl border border-[#EFE6D5] bg-[#FDFBF7] p-5">
                <h3 className="font-display text-sm font-bold text-[#292524]">
                  مؤشر التقدم والمبلغ المتبقي للأمنية
                </h3>

                <div className="mt-4 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[#57534E]">التكلفة التقديرية للأمنية</span>
                    <span className="tabular-nums font-bold text-[#292524]">
                      {selectedWish.estimatedCost.toLocaleString('en-US')} ر.س
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#57534E]">المدفوع حتى الآن</span>
                    <span className="tabular-nums font-bold text-[#4D7C0F]">
                      {selectedWish.paidAmount.toLocaleString('en-US')} ر.س
                    </span>
                  </div>
                  {numericContribution > 0 && selectedWish.status !== 'fulfilled' && (
                    <div className="flex items-center justify-between">
                      <span className="text-[#B45309]">مساهمتك الحالية (ستُخصم من المتبقي)</span>
                      <span className="tabular-nums font-bold text-[#D97706]">
                        + {numericContribution.toLocaleString('en-US')} ر.س
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[#EFE6D5]">
                  <div
                    className="h-full bg-[#65A30D] transition-all duration-300"
                    style={{ width: `${basePct}%` }}
                    title="المدفوع سابقاً"
                  />
                  {addedPct > 0 && (
                    <div
                      className="h-full bg-[#D97706] transition-all duration-300"
                      style={{ width: `${addedPct}%` }}
                      title="مساهمتك الحالية"
                    />
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#E7DEC9] pt-3">
                  <span className="text-sm font-bold text-[#292524]">
                    المبلغ الباقي لتحقيق الأمنية
                  </span>
                  <span className="font-display tabular-nums text-xl font-extrabold text-[#B45309]">
                    {projectedRemaining.toLocaleString('en-US')} ر.س
                  </span>
                </div>

                {method === 'financial' &&
                  numericContribution > 0 &&
                  projectedRemaining > 0 && (
                    <p className="mt-3 rounded-lg border border-[#F0D7BA] bg-[#FBF4E9] px-3 py-2 text-xs text-[#92400E]">
                      بعد مساهمتك بمبلغ{' '}
                      <strong className="tabular-nums">
                        {numericContribution.toLocaleString('en-US')} ر.س
                      </strong>
                      ، سيتبقى{' '}
                      <strong className="tabular-nums">
                        {projectedRemaining.toLocaleString('en-US')} ر.س
                      </strong>{' '}
                      لإكمال تحقيق الأمنية.
                    </p>
                  )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
