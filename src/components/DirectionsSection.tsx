import React from 'react';
import { Clock, Check, ArrowRight } from 'lucide-react';
import { DIRECTIONS_LIST } from '../data/profileData';
import { BookingRequest } from '../utils/booking';

interface DirectionsSectionProps {
  selectedDiscipline: BookingRequest['discipline'];
  onSelectDirection: (discipline: BookingRequest['discipline']) => void;
}

export const DirectionsSection: React.FC<DirectionsSectionProps> = ({
  selectedDiscipline,
  onSelectDirection,
}) => {
  return (
    <section id="programs" className="py-10 border-t border-[#EBEBEB]">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-[#222222]">
          Программы обучения и форматы
        </h2>
        <p className="text-sm text-[#6A6A6A] mt-1">
          Индивидуальный темп без академического давления — выберите направление для записи
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {DIRECTIONS_LIST.map((dir) => {
          const isSelected = selectedDiscipline === dir.id;
          return (
            <div
              key={dir.id}
              className={`rounded-2xl p-6 transition-all flex flex-col justify-between border ${
                isSelected
                  ? 'bg-[#FFF9FA] border-[#FF385C]'
                  : 'bg-white border-[#DDDDDD] hover:border-[#222222]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <h3 className="text-lg font-bold text-[#222222] leading-snug">
                      {dir.title}
                    </h3>
                    <p className="text-xs font-medium text-[#6A6A6A] mt-0.5">
                      {dir.subtitle}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-base font-bold text-[#222222] font-mono-num">
                      {dir.priceLabel}
                    </div>
                    <div className="inline-flex items-center gap-1 text-xs text-[#6A6A6A]">
                      <Clock className="w-3 h-3" />
                      <span>{dir.duration}</span>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-[#484848] leading-relaxed mt-3 mb-4">
                  {dir.description}
                </p>

                <ul className="space-y-2 mb-5">
                  {dir.outcomes.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-[#484848]"
                    >
                      <Check className="w-4 h-4 text-[#008A05] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#EBEBEB] flex items-center justify-between gap-3">
                <span className="text-xs text-[#6A6A6A] truncate">{dir.audience}</span>
                <button
                  type="button"
                  onClick={() => onSelectDirection(dir.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#FF385C] text-white'
                      : 'bg-[#F7F7F7] hover:bg-[#EBEBEB] text-[#222222]'
                  }`}
                >
                  <span>{isSelected ? 'Выбрано' : 'Выбрать'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
