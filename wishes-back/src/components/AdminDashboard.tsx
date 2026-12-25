import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  LogOut,
  Palette,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  DonorUser,
  OrphanDrawing,
  OrphanRecord,
  TransferRecord,
  TransferSource,
  TransferStatus,
  Wish,
  WishCategory,
  WishStatus,
} from '../types';
import { WishesWordmark } from './WishesWordmark';

interface AdminDashboardProps {
  wishes: Wish[];
  drawings: OrphanDrawing[];
  transferSources: TransferSource[];
  transfers: TransferRecord[];
  orphans: OrphanRecord[];
  donors: DonorUser[];
  totalFinancialDonations: number;
  donatedItemsCount: number;
  onAddWish: (newWish: Omit<Wish, 'id' | 'paidAmount' | 'status'>) => void;
  onUpdateWishStatus: (wishId: string, status: WishStatus) => void;
  onToggleWishUrgent: (wishId: string) => void;
  onAssignDrawing: (wishId: string, drawingId: string, thankYouNote: string) => void;
  onAddTransferSource: (source: Omit<TransferSource, 'id'>) => void;
  onToggleTransferSource: (sourceId: string) => void;
  onDeleteTransferSource: (sourceId: string) => void;
  onUpdateTransferStatus: (transferId: string, status: TransferStatus) => void;
  onLogoutAdmin: () => void;
}

type AdminTab = 'wishes' | 'sources' | 'transfers' | 'orphans' | 'donors';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  wishes,
  drawings,
  transferSources,
  transfers,
  orphans,
  donors,
  totalFinancialDonations,
  donatedItemsCount,
  onAddWish,
  onUpdateWishStatus,
  onToggleWishUrgent,
  onAssignDrawing,
  onAddTransferSource,
  onToggleTransferSource,
  onDeleteTransferSource,
  onUpdateTransferStatus,
  onLogoutAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('wishes');
  const [wishSearch, setWishSearch] = useState('');

  const [isAddWishOpen, setIsAddWishOpen] = useState(false);
  const [orphanName, setOrphanName] = useState('');
  const [age, setAge] = useState('8');
  const [city, setCity] = useState('الرياض');
  const [category, setCategory] = useState<WishCategory>('تعليم');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [estimatedCost, setEstimatedCost] = useState('450');
  const [expectedDate, setExpectedDate] = useState(() => new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10));
  const [isUrgent, setIsUrgent] = useState(false);
  const [wishFormError, setWishFormError] = useState('');

  const [drawingModalWish, setDrawingModalWish] = useState<Wish | null>(null);
  const [selectedDrawingId, setSelectedDrawingId] = useState<string>(drawings[0]?.id || '');
  const [customThankYouNote, setCustomThankYouNote] = useState('');

  const [bankName, setBankName] = useState('');
  const [accountHolder, setAccountHolder] = useState('جمعية wishes لرعاية الأيتام');
  const [accountNumber, setAccountNumber] = useState('');
  const [iban, setIban] = useState('');
  const [sourceError, setSourceError] = useState('');

  const fulfilledCount = useMemo(
    () => wishes.filter((w) => w.status === 'fulfilled').length,
    [wishes]
  );

  const filteredWishes = useMemo(() => {
    if (!wishSearch.trim()) return wishes;
    const q = wishSearch.trim().toLowerCase();
    return wishes.filter(
      (w) =>
        w.orphanName.toLowerCase().includes(q) ||
        w.title.toLowerCase().includes(q) ||
        w.city.toLowerCase().includes(q)
    );
  }, [wishes, wishSearch]);

  const handleCreateWish = (e: React.FormEvent) => {
    e.preventDefault();
    setWishFormError('');

    if (!orphanName.trim() || !title.trim() || !details.trim()) {
      setWishFormError('يرجى تعبئة اسم اليتيم وعنوان الأمنية والتفاصيل.');
      return;
    }
    const parsedAge = Number(age);
    const parsedCost = Number(estimatedCost);
    if (!parsedAge || parsedAge < 1 || parsedAge > 18) {
      setWishFormError('يرجى إدخال عمر صحيح بين 1 و 18 سنة.');
      return;
    }
    if (!parsedCost || parsedCost <= 0) {
      setWishFormError('يرجى إدخال تكلفة تقريبية صحيحة أكبر من صفر.');
      return;
    }

    onAddWish({
      orphanName: orphanName.trim(),
      age: parsedAge,
      city: city.trim() || 'الرياض',
      category,
      title: title.trim(),
      details: details.trim(),
      estimatedCost: parsedCost,
      expectedDate,
      isUrgent,
    });

    setOrphanName('');
    setAge('8');
    setTitle('');
    setDetails('');
    setEstimatedCost('450');
    setIsUrgent(false);
    setIsAddWishOpen(false);
  };

  const openDrawingModal = (wish: Wish) => {
    setDrawingModalWish(wish);
    const initialId = wish.assignedDrawingId || drawings[0]?.id || '';
    setSelectedDrawingId(initialId);
    const found = drawings.find((d) => d.id === initialId);
    setCustomThankYouNote(wish.thankYouNote || found?.defaultNote || '');
  };

  const handleConfirmDrawing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drawingModalWish || !selectedDrawingId) return;
    onAssignDrawing(drawingModalWish.id, selectedDrawingId, customThankYouNote.trim());
    setDrawingModalWish(null);
  };

  const handleCreateTransferSource = (e: React.FormEvent) => {
    e.preventDefault();
    setSourceError('');
    if (!bankName.trim() || !accountNumber.trim() || !iban.trim()) {
      setSourceError('يرجى تعبئة اسم البنك ورقم الحساب والآيبان.');
      return;
    }
    onAddTransferSource({
      bankName: bankName.trim(),
      accountHolder: accountHolder.trim() || 'جمعية wishes لرعاية الأيتام',
      accountNumber: accountNumber.trim(),
      iban: iban.trim().toUpperCase(),
      isActive: true,
    });
    setBankName('');
    setAccountNumber('');
    setIban('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7DEC9] pb-6">
        <div>
          <p className="text-xs font-semibold text-[#B45309]">مركز الإشراف والمتابعة</p>
          <h1 className="font-display mt-1.5 flex items-center gap-3 text-2xl font-extrabold text-[#292524] sm:text-3xl">
            <span>إدارة منصة</span>
            <WishesWordmark size="md" />
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsAddWishOpen(true)}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#D97706] px-5 py-2.5 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#B45309] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309]"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>إضافة أمنية</span>
          </button>

          <button
            type="button"
            onClick={onLogoutAdmin}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#DDD2BE] bg-white px-4 py-2.5 text-sm font-semibold text-[#57534E] transition-colors duration-150 hover:border-[#C2593F] hover:text-[#9A3412]"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>تسجيل خروج الإدارة</span>
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E7DEC9] bg-white p-5">
          <p className="text-xs font-medium text-[#78716C]">إجمالي التبرعات المالية</p>
          <p className="font-display tabular-nums mt-2 text-2xl font-extrabold text-[#292524]">
            {totalFinancialDonations.toLocaleString('en-US')}{' '}
            <span className="text-sm font-semibold text-[#B45309]">ر.س</span>
          </p>
        </div>

        <div className="rounded-xl border border-[#E7DEC9] bg-white p-5">
          <p className="text-xs font-medium text-[#78716C]">عدد الأغراض المتبرع بها</p>
          <p className="font-display tabular-nums mt-2 text-2xl font-extrabold text-[#C2593F]">
            {donatedItemsCount} <span className="text-sm font-semibold">غرضاً عينياً</span>
          </p>
        </div>

        <div className="rounded-xl border border-[#E7DEC9] bg-white p-5">
          <p className="text-xs font-medium text-[#78716C]">عدد الأمنيات المحققة</p>
          <p className="font-display tabular-nums mt-2 text-2xl font-extrabold text-[#4D7C0F]">
            {fulfilledCount} <span className="text-sm font-semibold">أمنية</span>
          </p>
        </div>

        <div className="rounded-xl border border-[#E7DEC9] bg-white p-5">
          <p className="text-xs font-medium text-[#78716C]">عدد الأطفال المسجلين</p>
          <p className="font-display tabular-nums mt-2 text-2xl font-extrabold text-[#D97706]">
            {orphans.length} <span className="text-sm font-semibold">طفلاً</span>
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E7DEC9] bg-[#F7F2EA] p-1.5">
        {(
          [
            { id: 'wishes', label: `إدارة الأمنيات وسير الدفع (${wishes.length})` },
            { id: 'sources', label: `مصادر التحويل (${transferSources.length})` },
            { id: 'transfers', label: `سجل التحويلات (${transfers.length})` },
            { id: 'orphans', label: `الأيتام المسجلون (${orphans.length})` },
            { id: 'donors', label: `المتبرعون المسجل دخولهم (${donors.length})` },
          ] as { id: AdminTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              activeTab === tab.id
                ? 'bg-white text-[#292524] shadow-xs'
                : 'text-[#57534E] hover:text-[#292524]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'wishes' && (
        <section className="mt-6 rounded-xl border border-[#E7DEC9] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F2EAE0] p-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#292524]">
                مراجعة الأمنيات وسير الدفع
              </h2>
              <p className="text-xs text-[#57534E]">
                متابعة المدفوع والمتبقي لكل أمنية، وتخصيص رسمة شكر من اليتيم للمتبرع بعد التحقيق.
              </p>
            </div>
            <div className="relative min-w-[230px]">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
              <input
                type="text"
                value={wishSearch}
                onChange={(e) => setWishSearch(e.target.value)}
                placeholder="بحث باسم اليتيم أو الأمنية..."
                className="w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] py-2 pr-9 pl-3 text-sm text-[#292524] placeholder-[#A8A29E] focus:border-[#D97706] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="border-b border-[#F2EAE0] bg-[#FDFBF7] text-xs font-semibold text-[#57534E]">
                <tr>
                  <th className="px-4 py-3">اليتيم والأمنية</th>
                  <th className="px-4 py-3">الأولوية</th>
                  <th className="px-4 py-3">التكلفة</th>
                  <th className="px-4 py-3">تم الدفع</th>
                  <th className="px-4 py-3">المتبقي</th>
                  <th className="px-4 py-3">نسبة الإنجاز</th>
                  <th className="px-4 py-3">الحالة</th>
                  <th className="px-4 py-3">بادرة الشكر</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5ECE0]">
                {filteredWishes.map((wish) => {
                  const remaining = Math.max(0, wish.estimatedCost - wish.paidAmount);
                  const pct = Math.min(
                    100,
                    Math.round((wish.paidAmount / wish.estimatedCost) * 100)
                  );
                  const assignedDrawing = drawings.find((d) => d.id === wish.assignedDrawingId);

                  return (
                    <tr key={wish.id} className="hover:bg-[#FDFBF7]/70">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#292524]">{wish.title}</p>
                        <p className="mt-0.5 text-xs text-[#78716C]">
                          {wish.orphanName} · {wish.age} سنوات · {wish.category}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => onToggleWishUrgent(wish.id)}
                          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                            wish.isUrgent
                              ? 'border-[#F0C9BA] bg-[#FDF2EE] text-[#C2593F]'
                              : 'border-[#E7DEC9] bg-[#FDFBF7] text-[#57534E]'
                          }`}
                        >
                          {wish.isUrgent && <AlertCircle className="h-3.5 w-3.5" />}
                          <span>{wish.isUrgent ? 'مستعجل' : 'عادي'}</span>
                        </button>
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3.5 font-medium text-[#292524]">
                        {wish.estimatedCost.toLocaleString('en-US')} ر.س
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3.5 font-semibold text-[#4D7C0F]">
                        {wish.paidAmount.toLocaleString('en-US')} ر.س
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3.5 font-semibold text-[#B45309]">
                        {remaining.toLocaleString('en-US')} ر.س
                      </td>
                      <td className="min-w-[130px] px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F5ECE0]">
                            <div
                              className={`h-full rounded-full ${
                                wish.status === 'fulfilled' ? 'bg-[#65A30D]' : 'bg-[#D97706]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="tabular-nums text-xs font-semibold text-[#57534E]">
                            {pct}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`تحديث حالة ${wish.title}`}
                          value={wish.status}
                          onChange={(e) =>
                            onUpdateWishStatus(wish.id, e.target.value as WishStatus)
                          }
                          className="rounded-lg border border-[#DDD2BE] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#292524] focus:border-[#D97706] focus:outline-none"
                        >
                          <option value="open">مفتوحة</option>
                          <option value="partial">قيد السداد</option>
                          <option value="fulfilled">محققة بالكامل</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5">
                        {wish.status === 'fulfilled' ? (
                          <button
                            type="button"
                            onClick={() => openDrawingModal(wish)}
                            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              assignedDrawing
                                ? 'border-[#D4E2B8] bg-[#F5F9EC] text-[#4D7C0F] hover:bg-[#EAF3D8]'
                                : 'border-[#D97706] bg-[#FEF7EC] text-[#B45309] hover:bg-[#FDEBD0]'
                            }`}
                          >
                            <Palette className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {assignedDrawing ? 'تغيير الرسمة المعروضة' : 'اختيار رسمة شكر'}
                            </span>
                          </button>
                        ) : (
                          <span className="text-xs text-[#A8A29E]">تُتاح بعد الإكمال</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'sources' && (
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-xl border border-[#E7DEC9] bg-white p-5">
              <h2 className="font-display text-lg font-bold text-[#292524]">
                مصادر التحويل البنكية المعتمدة
              </h2>
              <p className="mt-1 text-xs text-[#57534E]">
                الحسابات المفعلة تظهر تلقائياً للمتبرعين عند اختيار التبرع المالي.
              </p>

              <div className="mt-4 space-y-3">
                {transferSources.map((src) => (
                  <div
                    key={src.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#E7DEC9] bg-[#FDFBF7] p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-[#B45309]" />
                        <h3 className="font-display text-sm font-bold text-[#292524]">
                          {src.bankName}
                        </h3>
                        <span className="text-xs text-[#57534E]">· {src.accountHolder}</span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#57534E]">
                        رقم الحساب:{' '}
                        <span className="tabular-nums font-semibold" dir="ltr">
                          {src.accountNumber}
                        </span>{' '}
                        · الآيبان:{' '}
                        <span className="tabular-nums font-semibold" dir="ltr">
                          {src.iban}
                        </span>
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleTransferSource(src.id)}
                        className={`whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          src.isActive
                            ? 'border-[#D4E2B8] bg-[#F5F9EC] text-[#4D7C0F]'
                            : 'border-[#DDD2BE] bg-white text-[#78716C]'
                        }`}
                      >
                        {src.isActive ? 'مفعل للمتبرعين' : 'متوقف مؤقتاً'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTransferSource(src.id)}
                        aria-label={`حذف ${src.bankName}`}
                        className="rounded-lg border border-[#E7DEC9] bg-white p-1.5 text-[#78716C] transition-colors hover:border-[#F2C6BB] hover:text-[#9A3412]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <form
            onSubmit={handleCreateTransferSource}
            className="rounded-xl border border-[#E7DEC9] bg-white p-5 lg:col-span-5"
          >
            <h3 className="font-display text-lg font-bold text-[#292524]">
              إضافة مصدر تحويل جديد
            </h3>
            <div className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#292524]">اسم البنك</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="مثال: مصرف الإنماء"
                  className="mt-1 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-2 text-sm text-[#292524] focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#292524]">اسم صاحب الحساب</label>
                <input
                  type="text"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-2 text-sm text-[#292524] focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#292524]">رقم الحساب</label>
                <input
                  type="text"
                  dir="ltr"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="682000..."
                  className="mt-1 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-2 text-left text-sm tabular-nums text-[#292524] focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#292524]">رقم الآيبان (IBAN)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={iban}
                  onChange={(e) => setIban(e.target.value)}
                  placeholder="SA..."
                  className="mt-1 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-2 text-left text-sm tabular-nums text-[#292524] focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>
              {sourceError && (
                <p className="text-xs font-medium text-[#9A3412]">{sourceError}</p>
              )}
              <button
                type="submit"
                className="w-full rounded-lg bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B45309]"
              >
                حفظ وإضافة الحساب
              </button>
            </div>
          </form>
        </section>
      )}

      {activeTab === 'transfers' && (
        <section className="mt-6 rounded-xl border border-[#E7DEC9] bg-white">
          <div className="border-b border-[#F2EAE0] p-5">
            <h2 className="font-display text-lg font-bold text-[#292524]">سجل التحويلات</h2>
            <p className="text-xs text-[#57534E]">
              كافة المساهمات المالية وطلبات التوصيل العيني المسجلة في المنصة.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="border-b border-[#F2EAE0] bg-[#FDFBF7] text-xs font-semibold text-[#57534E]">
                <tr>
                  <th className="px-4 py-3">رقم العملية</th>
                  <th className="px-4 py-3">المتبرع</th>
                  <th className="px-4 py-3">الأمنية واليتيم</th>
                  <th className="px-4 py-3">نوع المساهمة</th>
                  <th className="px-4 py-3">القيمة</th>
                  <th className="px-4 py-3">المصدر / الفرع</th>
                  <th className="px-4 py-3">التاريخ</th>
                  <th className="px-4 py-3">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5ECE0]">
                {transfers.map((tr) => (
                  <tr key={tr.id} className="hover:bg-[#FDFBF7]/70">
                    <td className="tabular-nums px-4 py-3.5 text-xs font-semibold text-[#78716C]">
                      {tr.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#292524]">{tr.donorName}</p>
                      <p className="text-xs text-[#78716C]" dir="ltr">
                        {tr.donorEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#292524]">{tr.wishTitle}</p>
                      <p className="text-xs text-[#78716C]">لليتيم: {tr.orphanName}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold">
                      {tr.method === 'financial' ? (
                        <span className="text-[#B45309]">تبرع مالي</span>
                      ) : (
                        <span className="text-[#C2593F]">توصيل عيني</span>
                      )}
                    </td>
                    <td className="tabular-nums whitespace-nowrap px-4 py-3.5 font-bold text-[#292524]">
                      {tr.amount.toLocaleString('en-US')} ر.س
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#57534E]">{tr.sourceName}</td>
                    <td className="tabular-nums whitespace-nowrap px-4 py-3.5 text-xs text-[#78716C]">
                      {tr.date}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        aria-label={`حالة التحويل ${tr.id}`}
                        value={tr.status}
                        onChange={(e) =>
                          onUpdateTransferStatus(tr.id, e.target.value as TransferStatus)
                        }
                        className="rounded-lg border border-[#DDD2BE] bg-white px-2.5 py-1 text-xs font-semibold text-[#292524] focus:border-[#D97706] focus:outline-none"
                      >
                        <option value="completed">مكتمل</option>
                        <option value="scheduled">مجدول للاستلام</option>
                        <option value="pending_review">قيد المراجعة</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'orphans' && (
        <section className="mt-6 rounded-xl border border-[#E7DEC9] bg-white">
          <div className="border-b border-[#F2EAE0] p-5">
            <h2 className="font-display text-lg font-bold text-[#292524]">
              قائمة الأيتام المسجلين
            </h2>
            <p className="text-xs text-[#57534E]">
              ملفات الأطفال المسجلين لدى الجمعية وأمنياتهم المرتبطة.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="border-b border-[#F2EAE0] bg-[#FDFBF7] text-xs font-semibold text-[#57534E]">
                <tr>
                  <th className="px-4 py-3">اسم الطفل</th>
                  <th className="px-4 py-3">العمر</th>
                  <th className="px-4 py-3">المدينة</th>
                  <th className="px-4 py-3">الفرع المشرف</th>
                  <th className="px-4 py-3">تاريخ التسجيل</th>
                  <th className="px-4 py-3">عدد الأمنيات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5ECE0]">
                {orphans.map((orp) => {
                  const childWishes = wishes.filter((w) => w.orphanName === orp.name);
                  return (
                    <tr key={orp.id} className="hover:bg-[#FDFBF7]/70">
                      <td className="px-4 py-3.5 font-semibold text-[#292524]">{orp.name}</td>
                      <td className="tabular-nums px-4 py-3.5 text-[#57534E]">{orp.age} سنوات</td>
                      <td className="px-4 py-3.5 text-[#57534E]">{orp.city}</td>
                      <td className="px-4 py-3.5 text-xs text-[#78716C]">{orp.branchName}</td>
                      <td className="tabular-nums px-4 py-3.5 text-xs text-[#78716C]">
                        {orp.registeredAt}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 font-semibold text-[#B45309]">
                        {childWishes.length} أمنية
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'donors' && (
        <section className="mt-6 rounded-xl border border-[#E7DEC9] bg-white">
          <div className="border-b border-[#F2EAE0] p-5">
            <h2 className="font-display text-lg font-bold text-[#292524]">
              قائمة المتبرعين المسجل دخولهم
            </h2>
            <p className="text-xs text-[#57534E]">
              كافة المتبرعين الذين قاموا بتسجيل الدخول أو التحقق من بريدهم عبر المنصة.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="border-b border-[#F2EAE0] bg-[#FDFBF7] text-xs font-semibold text-[#57534E]">
                <tr>
                  <th className="px-4 py-3">اسم المتبرع</th>
                  <th className="px-4 py-3">البريد الإلكتروني</th>
                  <th className="px-4 py-3">حالة البريد</th>
                  <th className="px-4 py-3">رقم الهاتف الإضافي</th>
                  <th className="px-4 py-3">تاريخ الانضمام</th>
                  <th className="px-4 py-3">إجمالي المساهمات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F5ECE0]">
                {donors.map((d) => (
                  <tr key={d.id} className="hover:bg-[#FDFBF7]/70">
                    <td className="px-4 py-3.5 font-semibold text-[#292524]">{d.name}</td>
                    <td className="px-4 py-3.5 text-xs text-[#57534E]" dir="ltr">
                      {d.email}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4D7C0F]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>موثق بالكود</span>
                      </span>
                    </td>
                    <td className="tabular-nums px-4 py-3.5 text-xs text-[#57534E]" dir="ltr">
                      {d.backupPhone || 'غير مضاف'}
                    </td>
                    <td className="tabular-nums px-4 py-3.5 text-xs text-[#78716C]">
                      {d.joinedAt}
                    </td>
                    <td className="tabular-nums px-4 py-3.5 font-bold text-[#B45309]">
                      {d.totalContributed.toLocaleString('en-US')} ر.س
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {isAddWishOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#292524]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-wish-title"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#E7DEC9] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#F2EAE0] pb-4">
              <h2 id="add-wish-title" className="font-display text-xl font-bold text-[#292524]">
                إضافة أمنية جديدة
              </h2>
              <button
                type="button"
                onClick={() => setIsAddWishOpen(false)}
                aria-label="إغلاق"
                className="rounded-lg p-1.5 text-[#78716C] hover:bg-[#FDFBF7]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateWish} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-[#292524]">اسم اليتيم</label>
                  <input
                    type="text"
                    value={orphanName}
                    onChange={(e) => setOrphanName(e.target.value)}
                    placeholder="مثال: ريم عبدالله"
                    className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-2 text-sm text-[#292524] focus:border-[#D97706] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#292524]">عمره (بالسنوات)</label>
                  <input
                    type="number"
                    min={1}
                    max={18}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-2 text-sm tabular-nums text-[#292524] focus:border-[#D97706] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-[#292524]">نوع الطلب / التصنيف</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as WishCategory)}
                    className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-2 text-sm text-[#292524] focus:border-[#D97706] focus:bg-white focus:outline-none"
                  >
                    <option value="تعليم">تعليم</option>
                    <option value="صحة">صحة</option>
                    <option value="كسوة">كسوة</option>
                    <option value="تقنية">تقنية</option>
                    <option value="ترفيه">ترفيه</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#292524]">المدينة</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-2 text-sm text-[#292524] focus:border-[#D97706] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#292524]">عنوان الأمنية</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: حقيبة مدرسية وأحذية رياضية"
                  className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-2 text-sm text-[#292524] focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#292524]">تفاصيل الأمنية</label>
                <textarea
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="وصف واضح لاحتياج الطفل وأثر تحقيق الأمنية..."
                  className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-2 text-sm text-[#292524] focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-[#292524]">
                    التكلفة التقريبية (ر.س)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-2 text-sm tabular-nums text-[#292524] focus:border-[#D97706] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#292524]">
                    تاريخ تحقيق الأمنية المتوقع
                  </label>
                  <input
                    type="date"
                    value={expectedDate}
                    onChange={(e) => setExpectedDate(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-2 text-sm tabular-nums text-[#292524] focus:border-[#D97706] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#F0D4C8] bg-[#FDF5F0] p-3.5">
                <input
                  type="checkbox"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#C2593F]"
                />
                <div>
                  <span className="block text-sm font-bold text-[#9A3412]">
                    تحديد الطلب كأمنية «مستعجلة»
                  </span>
                  <span className="block text-xs text-[#57534E]">
                    ستظهر الأمنية تلقائياً في قسم الأمنيات العاجلة في أعلى الموقع.
                  </span>
                </div>
              </label>

              {wishFormError && (
                <p className="rounded-lg border border-[#F2C6BB] bg-[#FDF2EE] px-3 py-2 text-xs text-[#9A3412]">
                  {wishFormError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddWishOpen(false)}
                  className="rounded-lg border border-[#DDD2BE] px-4 py-2 text-sm font-medium text-[#57534E]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#D97706] px-5 py-2 text-sm font-bold text-white hover:bg-[#B45309]"
                >
                  نشر الأمنية الآن
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {drawingModalWish && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#292524]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="assign-drawing-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E7DEC9] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#F2EAE0] pb-4">
              <div>
                <h2
                  id="assign-drawing-title"
                  className="font-display text-xl font-bold text-[#292524]"
                >
                  اختيار رسمة شكر من اليتيم للمتبرع
                </h2>
                <p className="mt-0.5 text-xs text-[#57534E]">
                  الأمنية: {drawingModalWish.title} · المتبرع:{' '}
                  {drawingModalWish.fulfilledByDonorName || 'أهل الخير'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawingModalWish(null)}
                aria-label="إغلاق"
                className="rounded-lg p-1.5 text-[#78716C] hover:bg-[#FDFBF7]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmDrawing} className="mt-5 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {drawings.map((drawing) => (
                  <button
                    key={drawing.id}
                    type="button"
                    onClick={() => {
                      setSelectedDrawingId(drawing.id);
                      if (!customThankYouNote.trim()) {
                        setCustomThankYouNote(drawing.defaultNote);
                      }
                    }}
                    className={`overflow-hidden rounded-xl border text-right transition-colors ${
                      selectedDrawingId === drawing.id
                        ? 'border-[#D97706] bg-[#FEF7EC] ring-2 ring-[#D97706]/30'
                        : 'border-[#E7DEC9] bg-[#FDFBF7] hover:border-[#D6CBB8]'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-white">
                      <img
                        src={drawing.imageUrl}
                        alt={drawing.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-3">
                      <p className="font-display text-sm font-bold text-[#292524]">
                        {drawing.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#78716C]">
                        أنامل: {drawing.orphanName} ({drawing.age} سنوات)
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#292524]">
                  رسالة الشكر المرفقة في لوحة الشكر
                </label>
                <textarea
                  rows={2}
                  value={customThankYouNote}
                  onChange={(e) => setCustomThankYouNote(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-2 text-sm text-[#292524] focus:border-[#D97706] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDrawingModalWish(null)}
                  className="rounded-lg border border-[#DDD2BE] px-4 py-2 text-sm font-medium text-[#57534E]"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#D97706] px-5 py-2 text-sm font-bold text-white hover:bg-[#B45309]"
                >
                  نشر الرسمة في لوحة الشكر
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
