import React from 'react';
import { MapPin, Train, ArrowUpRight, Star, CheckCircle2 } from 'lucide-react';
import { PROFILE_INFO, STUDIO_BENEFITS } from '../data/profileData';

interface StudioSectionProps {
  onOpenBooking: () => void;
}

export const StudioSection: React.FC<StudioSectionProps> = ({ onOpenBooking }) => {
  return (
    <section id="studio" className="max-w-6xl mx-auto px-4 sm:px-8 py-12 border-t border-[#EBEBEB]">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-[#222222]">
          Где проходят занятия в Москве
        </h2>
        <p className="text-sm text-[#6A6A6A] mt-1">
          {PROFILE_INFO.studioName} · {PROFILE_INFO.studioAddress}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Left: Crisp Studio Photo */}
        <div className="rounded-2xl overflow-hidden border border-[#DDDDDD] bg-[#F7F7F7] min-h-[280px] sm:min-h-[360px] relative">
          <img
            src={PROFILE_INFO.images.studioInterior}
            alt="Интерьер студии музыки i Play Piano на Краснопресненской набережной"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm border border-[#DDDDDD] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-5 h-5 text-[#FF385C] shrink-0" />
              <div>
                <div className="text-sm font-bold text-[#222222]">
                  {PROFILE_INFO.studioAddress}
                </div>
                <div className="text-xs text-[#6A6A6A]">
                  Центральный округ · Вид на Москва-реку
                </div>
              </div>
            </div>
            <a
              href={PROFILE_INFO.contacts.yandexMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#222222] text-white text-xs font-semibold hover:bg-black transition-colors whitespace-nowrap"
            >
              <span>Маршрут</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Right: Studio Highlights & Maps */}
        <div className="flex flex-col justify-between bg-[#F7F7F7] border border-[#DDDDDD] rounded-2xl p-6 sm:p-8">
          <div>
            <h3 className="text-lg font-bold text-[#222222] mb-4">
              Пространство, созданное для живого звука
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {STUDIO_BENEFITS.map((b) => (
                <div
                  key={b.title}
                  className="bg-white border border-[#EBEBEB] rounded-xl p-4"
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-[#222222] mb-1">
                    <CheckCircle2 className="w-4 h-4 text-[#008A05] shrink-0" />
                    <span>{b.title}</span>
                  </div>
                  <p className="text-xs text-[#6A6A6A] leading-relaxed">{b.desc}</p>
                </div>
              ))}
            </div>

            <div className="mb-6">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#222222] mb-2">
                <Train className="w-4 h-4 text-[#FF385C]" />
                <span>Ближайшие станции метро:</span>
              </div>
              <p className="text-sm text-[#484848]">
                {PROFILE_INFO.metroStations.join(' · ')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#DDDDDD]">
            <button
              type="button"
              onClick={onOpenBooking}
              className="px-5 py-2.5 rounded-xl bg-[#FF385C] hover:bg-[#E00B41] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Записаться в студию
            </button>
            <a
              href={PROFILE_INFO.contacts.yandexMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#DDDDDD] hover:border-[#222222] text-xs font-semibold text-[#222222] transition-colors"
            >
              <span>Яндекс.Карты</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href={PROFILE_INFO.contacts.googleMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#DDDDDD] hover:border-[#222222] text-xs font-semibold text-[#222222] transition-colors"
            >
              <Star className="w-3.5 h-3.5 text-[#008A05]" />
              <span>Google Отзывы</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
