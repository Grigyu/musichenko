import React from 'react';

interface HeaderProps {
  onOpenBooking: () => void;
  onOpenStudioWorkspace: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenBooking,
  onOpenStudioWorkspace,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#EBEBEB]">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#"
          className="text-lg sm:text-xl font-bold tracking-tight text-[#222222] hover:text-[#FF385C] transition-colors whitespace-nowrap shrink-0"
        >
          Маргарита Музыченко
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#222222]">
          <a
            href="#programs"
            className="hover:text-[#FF385C] transition-colors whitespace-nowrap shrink-0"
          >
            Программы
          </a>
          <a
            href="#reviews"
            className="hover:text-[#FF385C] transition-colors whitespace-nowrap shrink-0"
          >
            Отзывы
          </a>
          <a
            href="#studio"
            className="hover:text-[#FF385C] transition-colors whitespace-nowrap shrink-0"
          >
            Студия
          </a>
          <a
            href="#contacts"
            className="hover:text-[#FF385C] transition-colors whitespace-nowrap shrink-0"
          >
            Контакты
          </a>
          <button
            type="button"
            onClick={onOpenStudioWorkspace}
            className="text-[#6A6A6A] hover:text-[#222222] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Кабинет
          </button>
        </nav>

        {/* Zone 3: Single primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBooking}
            className="px-5 py-2.5 rounded-xl bg-[#FF385C] hover:bg-[#E00B41] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Записаться
          </button>
        </div>
      </div>
    </header>
  );
};
