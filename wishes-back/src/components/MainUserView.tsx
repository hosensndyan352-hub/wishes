import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Bike,
  BookOpen,
  CheckCircle2,
  HeartHandshake,
  HeartPulse,
  Lock,
  LogIn,
  Palette,
  Search,
  Shirt,
  Sparkles,
  Tablet,
  Users,
} from 'lucide-react';
import { HERO_IMAGE_URL } from '../constants';
import { DonorUser, OrphanDrawing, Wish, WishCategory } from '../types';
import { WishesWordmark } from './WishesWordmark';

interface MainUserViewProps {
  wishes: Wish[];
  drawings: OrphanDrawing[];
  totalFinancialDonations: number;
  donatedItemsCount: number;
  orphansCount: number;
  currentDonor: DonorUser | null;
  onFulfillWish: (wishId: string) => void;
  onOpenLoginModal: () => void;
  onOpenAdminLogin: () => void;
}

type WishFilterTab = 'all' | 'urgent' | 'active' | 'fulfilled';

const CATEGORY_STYLE: Record<
  WishCategory,
  { icon: React.ComponentType<{ className?: string }>; bg: string; text: string }
> = {
  صحة: { icon: HeartPulse, bg: 'bg-[#FDF0EB]', text: 'text-[#C2593F]' },
  تعليم: { icon: BookOpen, bg: 'bg-[#FEF5E7]', text: 'text-[#B45309]' },
  كسوة: { icon: Shirt, bg: 'bg-[#F8EFE6]', text: 'text-[#8C5A3C]' },
  تقنية: { icon: Tablet, bg: 'bg-[#F2F6EC]', text: 'text-[#4F772D]' },
  ترفيه: { icon: Bike, bg: 'bg-[#FEF3DF]', text: 'text-[#C86D1F]' },
};

const RadialProgressRing: React.FC<{ percentage: number }> = ({ percentage }) => {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
      <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="#F4E9DA"
          strokeWidth="6"
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="#D96B52"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <span className="tabular-nums absolute text-xs font-extrabold text-[#2A211B]">
        {percentage}%
      </span>
    </div>
  );
};

export const MainUserView: React.FC<MainUserViewProps> = ({
  wishes,
  drawings,
  totalFinancialDonations,
  donatedItemsCount,
  orphansCount,
  currentDonor,
  onFulfillWish,
  onOpenLoginModal,
  onOpenAdminLogin,
}) => {
  const [filterTab, setFilterTab] = useState<WishFilterTab>('all');
  const [selectedCategory, setSelectedCategory] = useState<WishCategory | 'الكل'>('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [heroImgError, setHeroImgError] = useState(false);
  const [drawingImgError, setDrawingImgError] = useState<Record<string, boolean>>({});

  const urgentWishes = useMemo(
    () => wishes.filter((w) => w.isUrgent && w.status !== 'fulfilled'),
    [wishes]
  );

  const openWishesCount = useMemo(
    () => wishes.filter((w) => w.status !== 'fulfilled').length,
    [wishes]
  );

  const fulfilledCount = useMemo(
    () => wishes.filter((w) => w.status === 'fulfilled').length,
    [wishes]
  );

  const featuredShowcaseItems = useMemo(() => {
    return wishes
      .filter((w) => w.status === 'fulfilled' && w.assignedDrawingId)
      .map((w) => {
        const drawing = drawings.find((d) => d.id === w.assignedDrawingId);
        return drawing ? { wish: w, drawing } : null;
      })
      .filter((item): item is { wish: Wish; drawing: OrphanDrawing } => item !== null);
  }, [wishes, drawings]);

  const [selectedShowcaseIndex, setSelectedShowcaseIndex] = useState(0);
  const activeShowcase =
    featuredShowcaseItems[selectedShowcaseIndex] || featuredShowcaseItems[0] || null;

  const filteredWishes = useMemo(() => {
    return wishes.filter((wish) => {
      if (filterTab === 'urgent' && !wish.isUrgent) return false;
      if (filterTab === 'active' && wish.status === 'fulfilled') return false;
      if (filterTab === 'fulfilled' && wish.status !== 'fulfilled') return false;
      if (selectedCategory !== 'الكل' && wish.category !== selectedCategory) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matches =
          wish.orphanName.toLowerCase().includes(q) ||
          wish.title.toLowerCase().includes(q) ||
          wish.details.toLowerCase().includes(q) ||
          wish.city.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [wishes, filterTab, selectedCategory, searchQuery]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FCF8F1] text-[#2A211B]">
      <section className="warm-paper-bg relative overflow-hidden border-b border-[#E8DBC6] bg-[#F6EDE0]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-center lg:col-span-6"
            >
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#B45309]">
                <WishesWordmark size="lg" />
                <span aria-hidden="true" className="text-[#D6C5AC]">·</span>
                <span>منصة رعاية الأيتام · دفء العطاء ووضوح الأثر</span>
              </div>

              <h1 className="font-display text-balance mt-5 text-[clamp(2.1rem,3.8vw,3.45rem)] font-extrabold leading-[1.2] text-[#2A211B]">
                كل أمنية صغيرة{' '}
                <span className="relative inline-block text-[#C86D1F]">
                  تُشعل أملاً
                  <svg
                    className="absolute -bottom-1.5 right-0 h-2.5 w-full text-[#D96B52]/65"
                    viewBox="0 0 200 12"
                    preserveAspectRatio="none"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 9C55 2 145 2 198 8"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{' '}
                لا ينطفئ في قلب طفل
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#6B5A4E]">
                هنا تلتقي أياديكم الحانية بأحلام أطفالنا البسيطة من كسوة دافئة أو نظارة طبية أو
                حقيبة مدرسية، لتعود إليكم رسومات شكر صادقة تروي حكاية فرحٍ صنعتموه.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToSection('urgent-wishes')}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#C86D1F] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#B05B14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D1F]"
                >
                  <span>تصفح الأمنيات العاجلة</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('thank-you-drawings')}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-[#DFD1BA] bg-[#FFFEFA] px-5 py-3.5 text-sm font-semibold text-[#2A211B] transition-colors duration-150 hover:border-[#C86D1F] hover:bg-[#FCF8F1]"
                >
                  <Palette className="h-4 w-4 text-[#D96B52]" />
                  <span>لوحة شكر الأطفال</span>
                </button>

                {!currentDonor && (
                  <button
                    type="button"
                    onClick={onOpenLoginModal}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-3 py-2 text-sm font-semibold text-[#6B5A4E] underline underline-offset-4 transition-colors hover:text-[#C86D1F]"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>تسجيل الدخول</span>
                  </button>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="relative lg:col-span-6"
            >
              <div className="sunlit-card-glow relative rounded-2xl border border-[#E2D3BC] bg-[#FFFEFA] p-2.5">
                <div className="relative h-72 overflow-hidden rounded-xl bg-[#EFE4D3] sm:h-88 lg:h-[360px]">
                  {!heroImgError ? (
                    <img
                      src={HERO_IMAGE_URL}
                      alt="ركن دافئ لكتب وقصص وهدايا الأطفال في منصة wishes"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F6EDE0] via-[#FEF3C7]/45 to-[#F7DFD2] p-6 text-center">
                      <HeartHandshake className="h-12 w-12 text-[#C86D1F]" />
                      <div className="mt-3">
                        <WishesWordmark size="lg" />
                      </div>
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#2A211B]/70 via-[#2A211B]/25 to-transparent" />

                  <div className="absolute bottom-3.5 right-3.5 left-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/30 bg-[#FFFEFA]/95 px-4 py-3 backdrop-blur-sm">
                    <div>
                      <p className="font-display text-sm font-bold text-[#2A211B]">
                        {openWishesCount} أمنيات تنتظر لمسة دفء اليوم
                      </p>
                      <p className="text-xs text-[#6B5A4E]">
                        تبرعك الجزئي أو الكامل يصنع فرقاً فورياً
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollToSection('all-wishes')}
                      className="whitespace-nowrap rounded-lg bg-[#FDF0EB] px-3 py-1.5 text-xs font-bold text-[#C2593F] transition-colors hover:bg-[#FADFD4]"
                    >
                      استعراض الأمنيات
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#E5D6BE] pt-8 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E8DBC6] bg-[#FFFEFA] p-4 transition-transform duration-150 hover:-translate-y-0.5">
              <p className="text-xs font-medium text-[#7B695B]">إجمالي التبرعات المالية</p>
              <p className="font-display tabular-nums mt-1.5 text-2xl font-extrabold text-[#2A211B]">
                {totalFinancialDonations.toLocaleString('en-US')}{' '}
                <span className="text-sm font-semibold text-[#C86D1F]">ر.س</span>
              </p>
            </div>
            <div className="rounded-xl border border-[#E8DBC6] bg-[#FFFEFA] p-4 transition-transform duration-150 hover:-translate-y-0.5">
              <p className="text-xs font-medium text-[#7B695B]">الأمنيات المحققة</p>
              <p className="font-display tabular-nums mt-1.5 text-2xl font-extrabold text-[#4F772D]">
                {fulfilledCount} <span className="text-sm font-semibold">أمنية</span>
              </p>
            </div>
            <div className="rounded-xl border border-[#E8DBC6] bg-[#FFFEFA] p-4 transition-transform duration-150 hover:-translate-y-0.5">
              <p className="text-xs font-medium text-[#7B695B]">الأطفال المستفيدون</p>
              <p className="font-display tabular-nums mt-1.5 text-2xl font-extrabold text-[#D96B52]">
                {orphansCount} <span className="text-sm font-semibold">طفلاً</span>
              </p>
            </div>
            <div className="rounded-xl border border-[#E8DBC6] bg-[#FFFEFA] p-4 transition-transform duration-150 hover:-translate-y-0.5">
              <p className="text-xs font-medium text-[#7B695B]">الأغراض العينية المسلمة</p>
              <p className="font-display tabular-nums mt-1.5 text-2xl font-extrabold text-[#D97706]">
                {donatedItemsCount} <span className="text-sm font-semibold">هدية</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        <section aria-labelledby="journey-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#C86D1F]">رحلة العطاء الدافئة</p>
              <h2
                id="journey-heading"
                className="font-display mt-1 text-2xl font-extrabold text-[#2A211B]"
              >
                كيف تتحول مساهمتك إلى ابتسامة حقيقية
              </h2>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'اختر أمنية قريبة لقلبك',
                desc: 'تصفح الأمنيات العاجلة أو الكاملة واطّلع على تفاصيل الطفل والمبلغ المتبقي بدقة.',
                actionLabel: 'تصفح الأمنيات',
                target: 'all-wishes',
                accentBg: 'bg-[#FEF5E7]',
                accentText: 'text-[#B45309]',
              },
              {
                step: '02',
                title: 'ساهم مالياً أو أوصل الهدية بنفسك',
                desc: 'ادعم الأمنية بمبلغ جزئي أو كامل عبر الحسابات البنكية، أو قدّمها مباشرة للجمعية.',
                actionLabel: 'ابدأ بالعاجلة',
                target: 'urgent-wishes',
                accentBg: 'bg-[#FDF0EB]',
                accentText: 'text-[#C2593F]',
              },
              {
                step: '03',
                title: 'احتفظ ببادرة شكر مرسومة',
                desc: 'عند اكتمال الأمنية، يعبّر الطفل عن امتنانه برسمة يدوية دافئة تُعرض في لوحة الشكر.',
                actionLabel: 'زيارة لوحة الشكر',
                target: 'thank-you-drawings',
                accentBg: 'bg-[#F2F6EC]',
                accentText: 'text-[#4F772D]',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="sunlit-card-glow flex flex-col justify-between rounded-2xl border border-[#E8DBC6] bg-[#FFFEFA] p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#C86D1F]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-display tabular-nums inline-flex h-10 w-10 items-center justify-center rounded-xl text-sm font-extrabold ${item.accentBg} ${item.accentText}`}
                    >
                      {item.step}
                    </span>
                    <svg
                      className="h-5 w-12 text-[#E5D6BE]"
                      viewBox="0 0 48 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M2 8H44M44 8L38 2M44 8L38 14"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <h3 className="font-display mt-4 text-lg font-bold text-[#2A211B]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B5A4E]">{item.desc}</p>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToSection(item.target)}
                  className={`mt-5 inline-flex items-center gap-1.5 self-start text-xs font-bold ${item.accentText} hover:underline underline-offset-4`}
                >
                  <span>{item.actionLabel}</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section id="urgent-wishes" aria-labelledby="urgent-heading">
          <div className="rounded-2xl border border-[#EFCFC1] bg-gradient-to-br from-[#FDF2EA] via-[#FBF6EE] to-[#F9EBE2] p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EEDAD0] pb-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#C2593F]">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>نداء دافئ · أولوية قصوى بحاجة لمساهمة سريعة</span>
                </div>
                <h2
                  id="urgent-heading"
                  className="font-display mt-1.5 text-2xl font-extrabold text-[#2A211B] sm:text-3xl"
                >
                  قسم الأمنيات العاجلة
                </h2>
              </div>
              <p className="text-sm text-[#6B5A4E]">
                {urgentWishes.length > 0
                  ? `${urgentWishes.length} أمنيات عاجلة بانتظار إكمال قيمتها`
                  : 'تمت تغطية جميع الأمنيات العاجلة بحمد الله'}
              </p>
            </div>

            {urgentWishes.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
                {urgentWishes.map((wish, idx) => {
                  const remaining = Math.max(0, wish.estimatedCost - wish.paidAmount);
                  const pct = Math.min(
                    100,
                    Math.round((wish.paidAmount / wish.estimatedCost) * 100)
                  );
                  const isSpotlight = idx === 0 && urgentWishes.length >= 2;
                  const catStyle = CATEGORY_STYLE[wish.category];
                  const CategoryIcon = catStyle.icon;

                  return (
                    <article
                      key={wish.id}
                      className={`sunlit-card-glow flex flex-col justify-between rounded-xl border bg-[#FFFEFA] p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#D96B52] ${
                        isSpotlight
                          ? 'border-[#EABEA9] lg:col-span-6'
                          : urgentWishes.length === 1
                          ? 'border-[#EED7CA] lg:col-span-12'
                          : urgentWishes.length === 2
                          ? 'border-[#EED7CA] lg:col-span-6'
                          : 'border-[#EED7CA] lg:col-span-3'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#C2593F]">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{isSpotlight ? 'الأكثر إلحاحاً الآن' : 'أمنية عاجلة'}</span>
                          </span>
                          <span className="tabular-nums text-[#7B695B]">
                            موعد التسليم: {wish.expectedDate}
                          </span>
                        </div>

                        <div className="mt-4 flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${catStyle.bg} ${catStyle.text}`}
                            >
                              <CategoryIcon className="h-5 w-5" />
                            </div>
                            <div>
                              <h3 className="font-display text-lg font-bold text-[#2A211B] sm:text-xl">
                                {wish.title}
                              </h3>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#6B5A4E]">
                                <span className="font-semibold text-[#2A211B]">
                                  {wish.orphanName}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">{wish.age} سنوات</span>
                                <span aria-hidden="true">·</span>
                                <span>{wish.city}</span>
                                <span aria-hidden="true">·</span>
                                <span>{wish.category}</span>
                              </div>
                            </div>
                          </div>

                          {isSpotlight && <RadialProgressRing percentage={pct} />}
                        </div>

                        <p className="mt-4 text-sm leading-relaxed text-[#6B5A4E]">
                          {wish.details}
                        </p>
                      </div>

                      <div className="mt-6 border-t border-[#F4E9DA] pt-4">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="text-[#6B5A4E]">
                            تبقى لتحقيقها:{' '}
                            <strong className="tabular-nums text-base font-extrabold text-[#C2593F]">
                              {remaining.toLocaleString('en-US')} ر.س
                            </strong>
                          </span>
                          <span className="tabular-nums font-semibold text-[#B45309]">
                            {pct}% مكتمل
                          </span>
                        </div>

                        <div
                          className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F4E9DA]"
                          role="progressbar"
                          aria-valuenow={pct}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div
                            className="h-full rounded-full bg-[#D96B52] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <div className="mt-2 flex items-center justify-between text-[11px] tabular-nums text-[#7B695B]">
                          <span>المدفوع: {wish.paidAmount.toLocaleString('en-US')} ر.س</span>
                          <span>التكلفة: {wish.estimatedCost.toLocaleString('en-US')} ر.س</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onFulfillWish(wish.id)}
                          className="mt-4 w-full whitespace-nowrap rounded-xl bg-[#C86D1F] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#B05B14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D1F]"
                        >
                          تحقيق أمنية
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-[#E8DBC6] bg-[#FFFEFA] p-8 text-center text-sm text-[#6B5A4E]">
                جميع الأمنيات العاجلة تم تحقيقها حالياً. يمكنك تصفح باقي الأمنيات بالأسفل.
              </div>
            )}
          </div>
        </section>

        <section id="all-wishes" aria-labelledby="all-wishes-heading">
          <div className="flex flex-col gap-5 border-b border-[#E8DBC6] pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2
                id="all-wishes-heading"
                className="font-display text-2xl font-extrabold text-[#2A211B] sm:text-3xl"
              >
                كل الأمنيات
              </h2>
              <p className="mt-1 text-sm text-[#6B5A4E]">
                اختر أي أمنية للمساهمة في تحقيقها كلياً أو جزئياً عبر التبرع المالي أو التوصيل العيني.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-[220px] flex-1 sm:flex-initial">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B695B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث باسم الطفل أو الأمنية..."
                  className="w-full rounded-xl border border-[#DFD1BA] bg-[#FFFEFA] py-2 pr-9 pl-3 text-sm text-[#2A211B] placeholder-[#A89A8E] focus:border-[#C86D1F] focus:outline-none"
                />
              </div>

              <select
                aria-label="تصفية حسب التصنيف"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as WishCategory | 'الكل')}
                className="rounded-xl border border-[#DFD1BA] bg-[#FFFEFA] px-3 py-2 text-sm text-[#2A211B] focus:border-[#C86D1F] focus:outline-none"
              >
                <option value="الكل">جميع التصنيفات</option>
                <option value="صحة">صحة</option>
                <option value="تعليم">تعليم</option>
                <option value="كسوة">كسوة</option>
                <option value="تقنية">تقنية</option>
                <option value="ترفيه">ترفيه</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#E8DBC6] bg-[#F6EDE0] p-1">
              {(
                [
                  { id: 'all', label: 'الكل' },
                  { id: 'urgent', label: 'عاجلة' },
                  { id: 'active', label: 'قيد التحقيق' },
                  { id: 'fulfilled', label: 'تم تحقيقها' },
                ] as { id: WishFilterTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    filterTab === tab.id
                      ? 'bg-[#FFFEFA] text-[#2A211B] shadow-xs'
                      : 'text-[#6B5A4E] hover:text-[#2A211B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="tabular-nums text-xs text-[#7B695B]">
              عرض {filteredWishes.length} من أصل {wishes.length} أمنية
            </span>
          </div>

          {filteredWishes.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredWishes.map((wish) => {
                const remaining = Math.max(0, wish.estimatedCost - wish.paidAmount);
                const pct = Math.min(
                  100,
                  Math.round((wish.paidAmount / wish.estimatedCost) * 100)
                );
                const isFulfilled = wish.status === 'fulfilled';
                const catStyle = CATEGORY_STYLE[wish.category];
                const CategoryIcon = catStyle.icon;

                return (
                  <article
                    key={wish.id}
                    className="sunlit-card-glow flex flex-col justify-between rounded-xl border border-[#E8DBC6] bg-[#FFFEFA] p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#C86D1F]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#7B695B]">
                        <div className="flex items-center gap-2">
                          <span>{wish.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{wish.city}</span>
                        </div>
                        {isFulfilled ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#4F772D]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>تمت التغطية</span>
                          </span>
                        ) : wish.isUrgent ? (
                          <span className="inline-flex items-center gap-1 font-bold text-[#C2593F]">
                            <AlertCircle className="h-3.5 w-3.5" />
                            <span>مستعجل</span>
                          </span>
                        ) : pct >= 50 ? (
                          <span className="font-semibold text-[#B45309]">أوشكت على الاكتمال</span>
                        ) : (
                          <span className="tabular-nums">{wish.expectedDate}</span>
                        )}
                      </div>

                      <div className="mt-3 flex items-start gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                            isFulfilled
                              ? 'bg-[#F2F6EC] text-[#4F772D]'
                              : `${catStyle.bg} ${catStyle.text}`
                          }`}
                        >
                          <CategoryIcon className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="font-display text-lg font-bold text-[#2A211B]">
                            {wish.title}
                          </h3>
                          <div className="mt-1 flex items-center gap-2 text-xs text-[#6B5A4E]">
                            <span className="font-semibold text-[#2A211B]">
                              {wish.orphanName}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">العمر {wish.age} سنوات</span>
                          </div>
                        </div>
                      </div>

                      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#6B5A4E]">
                        {wish.details}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-[#F4E9DA] pt-4">
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="block text-[11px] text-[#7B695B]">التكلفة</span>
                          <span className="tabular-nums font-bold text-[#2A211B]">
                            {wish.estimatedCost.toLocaleString('en-US')} ر.س
                          </span>
                        </div>
                        <div>
                          <span className="block text-[11px] text-[#7B695B]">المدفوع</span>
                          <span className="tabular-nums font-bold text-[#4F772D]">
                            {wish.paidAmount.toLocaleString('en-US')} ر.س
                          </span>
                        </div>
                        <div>
                          <span className="block text-[11px] text-[#7B695B]">المتبقي</span>
                          <span className="tabular-nums font-bold text-[#B45309]">
                            {remaining.toLocaleString('en-US')} ر.س
                          </span>
                        </div>
                      </div>

                      <div
                        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#F4E9DA]"
                        role="progressbar"
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isFulfilled ? 'bg-[#65A30D]' : 'bg-[#D97706]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      {isFulfilled ? (
                        <div className="mt-4 flex items-center justify-between rounded-lg border border-[#D4E2B8] bg-[#F2F6EC] px-3 py-2.5 text-xs font-medium text-[#4F772D]">
                          <span>محققة بفضل: {wish.fulfilledByDonorName || 'أهل الخير'}</span>
                          <span className="tabular-nums font-bold">100%</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onFulfillWish(wish.id)}
                          className="mt-4 w-full whitespace-nowrap rounded-xl border border-[#C86D1F] bg-[#FEF7EC] px-4 py-2.5 text-sm font-semibold text-[#B45309] transition-colors duration-150 hover:bg-[#C86D1F] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D1F]"
                        >
                          تحقيق أمنية
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-[#E8DBC6] bg-[#FFFEFA] p-10 text-center">
              <p className="font-display text-base font-bold text-[#2A211B]">
                لا توجد أمنيات تطابق خيارات البحث الحالية
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilterTab('all');
                  setSelectedCategory('الكل');
                  setSearchQuery('');
                }}
                className="mt-3 text-sm font-semibold text-[#B45309] underline underline-offset-4"
              >
                إعادة ضبط الفلاتر
              </button>
            </div>
          )}
        </section>

        <section id="thank-you-drawings" aria-labelledby="drawings-heading">
          <div className="rounded-2xl border border-[#EED3B6] bg-gradient-to-br from-[#FBF2E4] via-[#FCF6EC] to-[#F7ECDC] p-6 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#B45309]">
                  <Palette className="h-4 w-4 shrink-0" />
                  <span>معرض امتنان بأنامل الأطفال</span>
                </div>
                <h2
                  id="drawings-heading"
                  className="font-display mt-1.5 text-2xl font-extrabold text-[#2A211B] sm:text-3xl"
                >
                  بادرة شكر برسمة من اليتيم
                </h2>
              </div>
              <p className="max-w-md text-sm text-[#6B5A4E]">
                بعد تحقيق كل أمنية، يعبّر الطفل برسمة يدوية يهديها للمتبرع الكريم وتُعرض هنا
                تقديراً لعطائه.
              </p>
            </div>

            {activeShowcase ? (
              <div className="mt-8 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <div className="relative rounded-2xl border-4 border-[#DFC49C] bg-[#FFFEFA] p-3 shadow-lg">
                    <div
                      aria-hidden="true"
                      className="mx-auto -mt-5 mb-2 h-3.5 w-20 rounded-xs bg-[#F3DFC1]/90 shadow-xs"
                    />
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeShowcase.drawing.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="aspect-[4/3] overflow-hidden rounded-lg bg-[#FCF8F1]"
                      >
                        {!drawingImgError[activeShowcase.drawing.id] ? (
                          <img
                            src={activeShowcase.drawing.imageUrl}
                            alt={`رسمة شكر من الطفل ${activeShowcase.wish.orphanName}`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setDrawingImgError((prev) => ({
                                ...prev,
                                [activeShowcase.drawing.id]: true,
                              }))
                            }
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-[#FCF8F1] p-6 text-center">
                            <Palette className="h-10 w-10 text-[#C86D1F]" />
                            <p className="font-display mt-2 text-base font-bold text-[#2A211B]">
                              {activeShowcase.drawing.title}
                            </p>
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                <div className="sunlit-card-glow flex flex-col justify-between rounded-2xl border border-[#E8D5BC] bg-[#FFFEFA] p-6 sm:p-8 lg:col-span-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#7B695B]">
                      <span className="font-semibold text-[#B45309]">
                        أنامل الطفل: {activeShowcase.wish.orphanName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{activeShowcase.wish.age} سنوات</span>
                      <span aria-hidden="true">·</span>
                      <span>الأمنية: {activeShowcase.wish.title}</span>
                    </div>

                    <h3 className="font-display mt-4 text-2xl font-bold text-[#2A211B]">
                      إهداء إلى المتبرع الكريم:{' '}
                      <span className="text-[#C86D1F]">
                        {activeShowcase.wish.fulfilledByDonorName || 'أهل الخير'}
                      </span>
                    </h3>

                    <blockquote className="mt-5 rounded-xl border border-[#F2EAE0] bg-[#FCF8F1] p-5 text-base leading-relaxed text-[#4E3F35]">
                      «{activeShowcase.wish.thankYouNote || activeShowcase.drawing.defaultNote}»
                    </blockquote>
                  </div>

                  {featuredShowcaseItems.length > 1 ? (
                    <div className="mt-6 border-t border-[#F2EAE0] pt-4">
                      <p className="mb-3 text-xs font-semibold text-[#7B695B]">
                        تصفح لوحات شكر أخرى من الأطفال:
                      </p>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {featuredShowcaseItems.map((item, idx) => (
                          <button
                            key={item.wish.id}
                            type="button"
                            onClick={() => setSelectedShowcaseIndex(idx)}
                            className={`flex items-center gap-2.5 rounded-xl border p-2 text-right transition-colors ${
                              idx === selectedShowcaseIndex
                                ? 'border-[#C86D1F] bg-[#FEF7EC]'
                                : 'border-[#E8DBC6] bg-[#FCF8F1] hover:border-[#C86D1F]'
                            }`}
                          >
                            <img
                              src={item.drawing.imageUrl}
                              alt={item.wish.orphanName}
                              referrerPolicy="no-referrer"
                              className="h-10 w-12 shrink-0 rounded-md object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-[#2A211B]">
                                {item.wish.orphanName}
                              </p>
                              <p className="truncate text-[11px] text-[#7B695B]">
                                {item.wish.fulfilledByDonorName || 'متبرع'}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 border-t border-[#F2EAE0] pt-4 text-xs text-[#7B695B]">
                      كل لوحة هنا تمثل أمنية تحققت وبسمة ستبقى في ذاكرة طفل.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-[#E8D5BC] bg-[#FFFEFA] p-8 text-center text-sm text-[#6B5A4E]">
                ستظهر هنا رسومات الشكر التي يرسلها الأطفال فور اختيارها وتوثيقها بعد تحقيق الأمنيات.
              </div>
            )}
          </div>
        </section>

        <section id="creators" aria-labelledby="creators-heading" className="pt-4">
          <div className="warm-paper-bg sunlit-card-glow rounded-2xl border border-[#E8DBC6] bg-[#FFFEFA] p-6 sm:p-10">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B45309]">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>رسالة المنصة وفريق التأسيس</span>
              </div>
              <h2
                id="creators-heading"
                className="font-display mt-2 text-2xl font-extrabold text-[#2A211B] sm:text-3xl"
              >
                عن مصممي الموقع
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#6B5A4E]">
                وُلدت منصة «wishes» من إيمان عميق بأن كل طفل يستحق أن يشعر بدفء العطاء وأن تتحول
                أحلامه البسيطة إلى واقعٍ مبهج، عبر تجربة إنسانية موثوقة وشفافة تصل بين الأيادي
                البيضاء والأطفال الأيتام.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {[
                {
                  monogram: 'ي',
                  name: 'يمنى خليفة',
                  role: 'تصميم التجربة وتطوير الواجهات',
                  note: 'صياغة تجربة دافئة وسهلة تمنح المتبرع وضوحاً وثقة في كل خطوة.',
                },
                {
                  monogram: 'هـ',
                  name: 'هديل بيطار',
                  role: 'هيكلة المحتوى وتجربة المستخدم',
                  note: 'تنظيم مسار الأمنيات والربط الإنساني بين الطفل والمتبرع والجمعية.',
                },
                {
                  monogram: 'م',
                  name: 'مشروع أول',
                  role: 'مبادرة تقنية لخدمة المجتمع',
                  note: 'انطلاقة شبابية تهدف لتوظيف التقنية الحديثة في العمل الخيري المستدام.',
                },
              ].map((creator, index) => (
                <div
                  key={creator.name}
                  className="rounded-xl border border-[#EFE3D0] bg-[#FCF8F1] p-6 transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="font-display flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8DBC6] bg-[#FFFEFA] text-base font-extrabold text-[#C86D1F]">
                      {creator.monogram}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#D97706]">
                      <span className="tabular-nums">0{index + 1}</span>
                      <Users className="h-3.5 w-3.5 text-[#B45309]" />
                    </div>
                  </div>
                  <h3 className="font-display mt-4 text-lg font-bold text-[#2A211B]">
                    {creator.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#C2593F]">{creator.role}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#6B5A4E]">{creator.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E8DBC6] bg-[#F6EDE0] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-[#6B5A4E] sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <WishesWordmark size="sm" />
            <span aria-hidden="true">·</span>
            <span>منصة تحقيق أمنيات الأيتام</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span>© 2026 wishes · يمنى خليفة · هديل بيطار - مشروع أول</span>
            <span aria-hidden="true" className="text-[#D6C5AC]">
              |
            </span>
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="inline-flex items-center gap-1.5 text-[#7B695B] transition-colors hover:text-[#C86D1F]"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>بوابة المشرفين</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
