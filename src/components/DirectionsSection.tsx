import React from 'react';
import { Check, Calendar, ArrowRight, Music, Mic, Layers, Sparkles } from 'lucide-react';
import { DIRECTIONS_LIST, DirectionItem } from '../data/profileData';
import { BookingRequest } from '../utils/booking';

interface DirectionsSectionProps {
  onSelectDirection: (discipline: BookingRequest['discipline']) => void;
}

export const DirectionsSection: React.FC<DirectionsSectionProps> = ({ onSelectDirection }) => {
  const getIcon = (id: string) => {
    switch (id) {
      case 'piano':
        return <Music className="w-5 h-5 text-[#d4af37]" />;
      case 'vocal':
        return <Mic className="w-5 h-5 text-purple-400" />;
      case 'combo':
        return <Layers className="w-5 h-5 text-sky-400" />;
      default:
        return <Sparkles className="w-5 h-5 text-amber-400" />;
    }
  };

  const getDisciplineKey = (id: string): BookingRequest['discipline'] => {
    if (id === 'vocal') return 'vocal';
    if (id === 'combo') return 'combo';
    if (id === 'performance') return 'consultation';
    return 'piano';
  };

  return (
    <section id="directions" className="py-14 max-w-5xl mx-auto px-4 sm:px-6">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <div className="text-xs font-semibold text-[#d4af37] uppercase tracking-wider">
            Обучение и практика
          </div>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-white mt-1">
            Направления занятий
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-xl">
            Индивидуальные программы под ваши цели. В студии за живым акустическим роялем или онлайн из любой точки мира.
          </p>
        </div>

        <div className="text-xs text-slate-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Форматы: 60 / 75 минут · Индивидуально</span>
        </div>
      </div>

      {/* Grid of Direction Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {DIRECTIONS_LIST.map((dir: DirectionItem) => {
          const discKey = getDisciplineKey(dir.id);
          return (
            <div
              key={dir.id}
              className={`relative flex flex-col justify-between bg-[#12161f] border rounded-2xl p-6 transition-all duration-300 hover:border-[#d4af37]/50 ${
                dir.highlight
                  ? 'border-[#d4af37]/30 shadow-lg shadow-black/40'
                  : 'border-white/10'
              }`}
            >
              <div>
                {/* Header of Card */}
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                      {getIcon(dir.id)}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white font-serif-display tracking-wide">
                        {dir.title}
                      </h3>
                      <div className="text-xs text-[#d4af37] font-medium">
                        {dir.subtitle}
                      </div>
                    </div>
                  </div>

                  <span className="text-[11px] font-mono text-slate-400 bg-white/5 px-2 py-0.5 rounded-md">
                    {dir.duration}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                  {dir.description}
                </p>

                {/* For whom */}
                <div className="text-xs text-slate-400 mb-4 pb-3 border-b border-white/5">
                  <span className="text-slate-300 font-medium">Кому подойдет: </span>
                  {dir.audience}
                </div>

                {/* Outcomes list */}
                <div className="space-y-2 mb-6">
                  {dir.outcomes.map((outcome, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <Check className="w-3.5 h-3.5 text-[#d4af37] shrink-0 mt-0.5" />
                      <span>{outcome}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => onSelectDirection(discKey)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-xs sm:text-sm font-semibold text-white bg-white/5 hover:bg-[#d4af37] hover:text-[#0c0e12] border border-white/10 hover:border-[#d4af37] rounded-xl transition-all cursor-pointer group"
              >
                <Calendar className="w-3.5 h-3.5 text-[#d4af37] group-hover:text-[#0c0e12] transition-colors" />
                <span>Записаться на {dir.title.toLowerCase()}</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};
