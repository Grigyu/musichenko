import React from 'react';
import { Sparkles, Calendar, CheckCircle2, Music2 } from 'lucide-react';

interface LeadMagnetBannerProps {
  onOpenBooking: () => void;
}

export const LeadMagnetBanner: React.FC<LeadMagnetBannerProps> = ({ onOpenBooking }) => {
  return (
    <section className="py-8 max-w-4xl mx-auto px-4 sm:px-6">
      <div className="relative overflow-hidden bg-gradient-to-br from-[#1a1c26] via-[#141822] to-[#1a1714] border border-[#d4af37]/30 rounded-3xl p-6 sm:p-8 shadow-xl">
        {/* Decorative corner glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#d4af37]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#d4af37]/15 border border-[#d4af37]/30 rounded-lg text-xs font-semibold text-[#f1c40f] uppercase tracking-wider mb-2.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Спецпредложение для новых учеников</span>
            </div>

            <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              Пробное занятие & Диагностика слуха и голоса
            </h3>

            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-lg">
              Узнайте свои реальные вокальные и фортепианные данные без критики и стресса.
              Сформируем персональную траекторию обучения уже на первой встрече.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-4 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                <span>Оценка диапазона голоса</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                <span>Постановка свободы рук</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                <span>План первой песни</span>
              </div>
            </div>
          </div>

          <div className="shrink-0 w-full md:w-auto">
            <button
              onClick={onOpenBooking}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-slate-950 bg-[#d4af37] hover:bg-[#e6c352] active:scale-[0.98] rounded-xl shadow-lg shadow-[#d4af37]/20 transition-all cursor-pointer whitespace-nowrap"
            >
              <Calendar className="w-4 h-4" />
              <span>Записаться на диагностику</span>
            </button>
            <div className="text-[11px] text-center text-slate-400 mt-2">
              В студии на Пресне или Онлайн
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
