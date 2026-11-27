import React from 'react';
import { ArrowUp, Share2, MapPin, Send } from 'lucide-react';
import { PROFILE_INFO } from '../data/profileData';

interface FooterProps {
  onCopyLink: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onCopyLink }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-[#080a0d] border-t border-white/[0.08] py-12 text-slate-400 text-xs">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6 pb-8 border-b border-white/5 text-center md:text-left">
          {/* Brand info */}
          <div>
            <div className="font-serif-display text-xl font-bold text-white">
              {PROFILE_INFO.name}
            </div>
            <div className="text-slate-400 mt-1">
              {PROFILE_INFO.studioName}
            </div>
            <div className="flex items-center justify-center md:justify-start gap-1 text-slate-500 mt-1">
              <MapPin className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>{PROFILE_INFO.studioAddress}</span>
            </div>
          </div>

          {/* Quick links */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-slate-300">
            <a
              href={PROFILE_INFO.contacts.telegramPersonal}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Telegram
            </a>
            <span className="text-slate-700">·</span>
            <a
              href={PROFILE_INFO.contacts.profiPiano}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Профи.ру Фортепиано
            </a>
            <span className="text-slate-700">·</span>
            <a
              href={PROFILE_INFO.contacts.profiVocal}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Профи.ру Вокал
            </a>
            <span className="text-slate-700">·</span>
            <a
              href={PROFILE_INFO.contacts.telegramReviews}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Канал отзывов
            </a>
            <span className="text-slate-700">·</span>
            <button
              onClick={onCopyLink}
              className="hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Share2 className="w-3 h-3 text-[#d4af37]" />
              <span>Поделиться визиткой</span>
            </button>
          </div>

          {/* Back to top */}
          <button
            onClick={scrollToTop}
            aria-label="Наверх страницы"
            className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-slate-300 hover:text-white border border-white/5 transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom copyright and placement note */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-[11px]">
          <div>
            © {new Date().getFullYear()} {PROFILE_INFO.name}. Все права защищены.
          </div>
          <div className="flex items-center gap-2">
            <span>Официальное зеркало визитки:</span>
            <span className="text-slate-400 font-mono">syncmusic.ru/musichenko/</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
