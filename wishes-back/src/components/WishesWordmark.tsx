import React from 'react';

interface WishesWordmarkProps {
  size?: 'sm' | 'md' | 'lg';
  tone?: 'dark' | 'light';
}

export const WishesWordmark: React.FC<WishesWordmarkProps> = ({
  size = 'md',
  tone = 'dark',
}) => {
  const textSizeClass =
    size === 'lg'
      ? 'text-3xl sm:text-4xl'
      : size === 'sm'
      ? 'text-xl'
      : 'text-2xl sm:text-[1.75rem]';

  const starSizeClass =
    size === 'lg'
      ? 'h-4 w-4 -top-1.5'
      : size === 'sm'
      ? 'h-2.5 w-2.5 -top-0.5'
      : 'h-3 w-3 -top-1';

  const primaryColor = tone === 'light' ? 'text-white' : 'text-[#2A211B]';
  const accentColor = tone === 'light' ? 'text-[#FDE68A]' : 'text-[#C86D1F]';
  const swashColor = tone === 'light' ? 'text-[#FDE68A]/80' : 'text-[#D96B52]';

  return (
    <span
      dir="ltr"
      className="relative inline-flex items-baseline select-none leading-none"
      style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
    >
      <span
        className={`relative inline-flex items-baseline font-extrabold italic tracking-tight ${textSizeClass} ${primaryColor}`}
      >
        <span>w</span>
        <span className="relative inline-block px-[0.02em]">
          <span>ı</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="currentColor"
            className={`absolute left-1/2 -translate-x-1/2 ${starSizeClass} ${accentColor}`}
          >
            <path d="M12 1.5L14.3 9.1L22 11.5L14.3 13.9L12 21.5L9.7 13.9L2 11.5L9.7 9.1L12 1.5Z" />
          </svg>
        </span>
        <span>sh</span>
        <span className={accentColor}>e</span>
        <span>s</span>
      </span>

      <svg
        aria-hidden="true"
        viewBox="0 0 120 12"
        preserveAspectRatio="none"
        fill="none"
        className={`pointer-events-none absolute -bottom-1.5 left-0 h-2 w-full ${swashColor}`}
      >
        <path
          d="M4 8.5C34 2.5 82 2 116 7.5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
};
