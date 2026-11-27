import React from 'react';
import { Calendar, Send } from 'lucide-react';
import { PROFILE_INFO } from '../data/profileData';

interface HeaderProps {
  onOpenBooking: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenBooking }) => {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#0c0e12]/85 border-b border-white/[0.08] transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#top"
          className="group flex items-center gap-2.5 text-slate-100 hover:text-white transition-colors shrink-0"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#d4af37]" />
          <span className="font-serif-display text-lg md:text-xl font-semibold tracking-wide text-white">
            {PROFILE_INFO.name}
          </span>
        </a>

        {/* Zone 2: Navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <a
            href="#directions"
            className="hover:text-white hover:underline underline-offset-4 decoration-[#d4af37]/60 transition-colors whitespace-nowrap shrink-0"
          >
            Направления
          </a>
          <a
            href="#links"
            className="hover:text-white hover:underline underline-offset-4 decoration-[#d4af37]/60 transition-colors whitespace-nowrap shrink-0"
          >
            Контакты и профили
          </a>
          <a
            href="#reviews"
            className="hover:text-white hover:underline underline-offset-4 decoration-[#d4af37]/60 transition-colors whitespace-nowrap shrink-0"
          >
            Отзывы (5.0★)
          </a>
          <a
            href="#studio"
            className="hover:text-white hover:underline underline-offset-4 decoration-[#d4af37]/60 transition-colors whitespace-nowrap shrink-0"
          >
            Студия на Набережной
          </a>
        </nav>

        {/* Zone 3: Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={PROFILE_INFO.contacts.telegramPersonal}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5 text-sky-400" />
            <span>Telegram</span>
          </a>

          <button
            onClick={onOpenBooking}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-medium text-[#0c0e12] bg-[#d4af37] hover:bg-[#e6c352] active:scale-[0.98] rounded-lg shadow-sm hover:shadow-[#d4af37]/20 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>Записаться</span>
          </button>
        </div>
      </div>
    </header>
  );
};
