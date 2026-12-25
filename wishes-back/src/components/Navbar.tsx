import React from 'react';
import { LogIn, UserCheck } from 'lucide-react';
import { DonorUser } from '../types';
import { WishesWordmark } from './WishesWordmark';

interface NavbarProps {
  onLogoClick: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenLoginModal: () => void;
  currentDonor: DonorUser | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  onLogoClick,
  onNavigateSection,
  onOpenLoginModal,
  currentDonor,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E8DBC6] bg-[#FCF8F1]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onLogoClick}
          aria-label="wishes — العودة للرئيسية"
          className="shrink-0 whitespace-nowrap rounded-md px-1 py-0.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D1F]"
        >
          <WishesWordmark size="md" />
        </button>

        <nav
          aria-label="أقسام المنصة"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6B5A4E]"
        >
          <button
            type="button"
            onClick={() => onNavigateSection('urgent-wishes')}
            className="whitespace-nowrap shrink-0 py-1.5 border-b-2 border-transparent transition-colors duration-150 hover:border-[#D96B52] hover:text-[#2A211B]"
          >
            الأمنيات العاجلة
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('all-wishes')}
            className="whitespace-nowrap shrink-0 py-1.5 border-b-2 border-transparent transition-colors duration-150 hover:border-[#C86D1F] hover:text-[#2A211B]"
          >
            كل الأمنيات
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('thank-you-drawings')}
            className="whitespace-nowrap shrink-0 py-1.5 border-b-2 border-transparent transition-colors duration-150 hover:border-[#C86D1F] hover:text-[#2A211B]"
          >
            لوحة الشكر
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('creators')}
            className="whitespace-nowrap shrink-0 py-1.5 border-b-2 border-transparent transition-colors duration-150 hover:border-[#C86D1F] hover:text-[#2A211B]"
          >
            عن المنصة
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenLoginModal}
            className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D1F] ${
              currentDonor
                ? 'border border-[#E5D7C1] bg-[#F6EDE0] text-[#2A211B] hover:bg-[#EFE2CE]'
                : 'bg-[#C86D1F] text-white shadow-xs hover:bg-[#B05B14]'
            }`}
          >
            {currentDonor ? (
              <>
                <UserCheck className="h-4 w-4 shrink-0 text-[#4F772D]" />
                <span className="max-w-[140px] truncate">{currentDonor.name}</span>
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4 shrink-0" />
                <span>تسجيل الدخول</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
