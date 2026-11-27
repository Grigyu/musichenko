import React from 'react';
import {
  Calendar,
  Send,
  Download,
  Share2,
  MapPin,
  Star,
  Sparkles,
  Music,
  CheckCircle2,
} from 'lucide-react';
import { PROFILE_INFO } from '../data/profileData';
import { generateVCardString, downloadVCard } from '../utils/vcard';

interface HeroCardProps {
  onOpenBooking: () => void;
  onCopyLink: () => void;
}

export const HeroCard: React.FC<HeroCardProps> = ({ onOpenBooking, onCopyLink }) => {
  const handleSaveContact = () => {
    const vcard = generateVCardString({
      firstName: 'Маргарита',
      lastName: 'Музыченко',
      organization: PROFILE_INFO.studioName,
      title: 'Педагог по фортепиано и вокалу, пианистка',
      telegram: PROFILE_INFO.contacts.telegramUsername,
      url: PROFILE_INFO.canonicalUrl,
      address: {
        street: 'Краснопресненская наб., 2/1',
        city: 'Москва',
        country: 'Россия',
      },
      note: 'Уроки фортепиано и вокала (в студии на Краснопресненской и онлайн). Запись: https://t.me/margaritamusichenko',
    });
    downloadVCard(vcard, 'Margarita_Muzychenko_iPlayPiano.vcf');
  };

  return (
    <section id="top" className="relative pt-6 pb-12 overflow-hidden">
      {/* Background Ambience with Hero Image */}
      <div className="absolute inset-0 -z-10 pointer-events-none opacity-25">
        <img
          src={PROFILE_INFO.images.heroBg}
          alt="Атмосфера студии i Play Piano"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center filter blur-[2px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0c0e12]/60 via-[#0c0e12]/90 to-[#0c0e12]" />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Main Card Container */}
        <div className="relative bg-[#12161f]/90 border border-white/10 rounded-3xl p-6 sm:p-10 backdrop-blur-xl shadow-2xl overflow-hidden">
          {/* Subtle Top Accent Bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#d4af37] to-transparent" />

          {/* Header Row: Status tag & quick share */}
          <div className="flex items-center justify-between gap-4 mb-6 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-slate-300 font-medium">Открыта запись: в студии и онлайн</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onCopyLink}
                aria-label="Поделиться визиткой"
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">syncmusic.ru/musichenko/</span>
                <span className="sm:hidden">Ссылка</span>
              </button>
            </div>
          </div>

          {/* Profile Core: Avatar + Title + Bio */}
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
            {/* Avatar with Glow & Badges */}
            <div className="relative shrink-0">
              <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border-2 border-[#d4af37]/40 shadow-xl shadow-black/60 bg-[#171b24]">
                <img
                  src={PROFILE_INFO.images.avatar}
                  alt="Маргарита Музыченко — педагог и исполнитель"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Verified badge on avatar */}
              <div className="absolute -bottom-2 -right-2 flex items-center gap-1 px-2.5 py-1 bg-[#1a202c] border border-[#d4af37]/50 rounded-lg text-[11px] font-semibold text-[#f1c40f] shadow-md">
                <Star className="w-3.5 h-3.5 fill-[#f1c40f] text-[#f1c40f]" />
                <span>5.0</span>
              </div>
            </div>

            {/* Description & Names */}
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d4af37] tracking-wider uppercase mb-1.5">
                <Music className="w-3.5 h-3.5" />
                <span>Фортепиано & Вокал</span>
              </div>

              <h1 className="font-serif-display text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight leading-tight">
                {PROFILE_INFO.name}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 font-medium mt-1">
                Концертная пианистка, педагог по фортепиано и вокальный коуч
              </p>

              {/* Location and Studio */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1 mt-2.5 text-xs text-slate-400">
                <span className="flex items-center gap-1 text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>{PROFILE_INFO.studioName}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{PROFILE_INFO.studioAddress}</span>
              </div>

              {/* Anti-Pill Zero-Pill Social Proof */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2 gap-y-1 mt-3.5 text-xs text-slate-400 font-medium">
                <span className="text-slate-200">12+ лет педагогического стажа</span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-200">500+ обученных учеников</span>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300">100% положительных отзывов</span>
              </div>

              {/* Short Mission / Value Proposition */}
              <p className="mt-4 text-xs sm:text-sm text-slate-300/90 leading-relaxed max-w-xl">
                Учу играть и петь легко, с удовольствием и глубоким пониманием музыки.
                Без скучной зубрежки и страха ошибок — от любимых саундтреков до виртуозной классики
                и свободного самоаккомпанемента.
              </p>
            </div>
          </div>

          {/* Quick Action Matrix ("Рабочий инструмент") */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Primary Action Button */}
            <button
              onClick={onOpenBooking}
              className="flex-1 flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-[#0c0e12] bg-[#d4af37] hover:bg-[#e6c352] active:scale-[0.99] rounded-xl shadow-lg shadow-[#d4af37]/20 transition-all cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>Записаться на занятие</span>
            </button>

            {/* Direct Telegram Chat */}
            <a
              href={PROFILE_INFO.contacts.telegramPersonal}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-sky-600/90 hover:bg-sky-500 active:scale-[0.99] rounded-xl shadow-md transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Написать в Telegram</span>
            </a>

            {/* Save Contact (vCard) */}
            <button
              onClick={handleSaveContact}
              title="Скачать контакт в телефонную книгу"
              className="flex items-center justify-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#d4af37]" />
              <span>В контакты</span>
            </button>
          </div>

          {/* Value Proof Badges Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/5 text-center sm:text-left">
            <div className="p-2.5 bg-white/[0.02] rounded-xl border border-white/5">
              <div className="text-base sm:text-lg font-bold text-white font-mono">12+ лет</div>
              <div className="text-[11px] text-slate-400">Опыта преподавания</div>
            </div>
            <div className="p-2.5 bg-white/[0.02] rounded-xl border border-white/5">
              <div className="text-base sm:text-lg font-bold text-[#d4af37] font-mono">5.0 ★</div>
              <div className="text-[11px] text-slate-400">Рейтинг на Профи.ру</div>
            </div>
            <div className="p-2.5 bg-white/[0.02] rounded-xl border border-white/5">
              <div className="text-base sm:text-lg font-bold text-white font-mono">500+</div>
              <div className="text-[11px] text-slate-400">Учеников с нуля</div>
            </div>
            <div className="p-2.5 bg-white/[0.02] rounded-xl border border-white/5">
              <div className="text-base sm:text-lg font-bold text-sky-400 font-mono">2 формата</div>
              <div className="text-[11px] text-slate-400">Студия & Онлайн</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
