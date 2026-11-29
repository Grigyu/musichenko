import React from 'react';
import { Calendar, Sparkles, Send } from 'lucide-react';
import { PROFILE_INFO } from '../data/profileData';

interface LeadMagnetBannerProps {
  onOpenBooking: () => void;
}

export const LeadMagnetBanner: React.FC<LeadMagnetBannerProps> = ({
  onOpenBooking,
}) => {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-8 py-6">
      <div className="bg-[#222222] text-white rounded-2xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF385C] mb-2">
            <Sparkles className="w-4 h-4" />
            <span>Первое занятие-диагностика</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
            Начните играть любимую мелодию уже на первой встрече
          </h2>
          <p className="text-sm text-white/80 mt-2.5 leading-relaxed">
            Познакомимся, бережно проверим слух и голос, снимем зажим рук и составим понятный план на ближайшие 3 месяца — в студии на Краснопресненской или онлайн.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBooking}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl airbnb-cta-gradient text-white text-sm font-semibold shadow-md transition-all cursor-pointer whitespace-nowrap"
          >
            <Calendar className="w-4 h-4" />
            <span>Забронировать пробный урок</span>
          </button>

          <a
            href={PROFILE_INFO.contacts.telegramPersonal}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold border border-white/20 transition-colors whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>Написать в Telegram</span>
          </a>
        </div>
      </div>
    </section>
  );
};
