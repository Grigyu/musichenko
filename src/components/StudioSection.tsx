import React from 'react';
import { MapPin, Navigation, Compass, Calendar, Check, ExternalLink } from 'lucide-react';
import { PROFILE_INFO, STUDIO_BENEFITS } from '../data/profileData';

interface StudioSectionProps {
  onOpenBooking: () => void;
}

export const StudioSection: React.FC<StudioSectionProps> = ({ onOpenBooking }) => {
  return (
    <section id="studio" className="py-14 max-w-5xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <div className="text-xs font-semibold text-[#d4af37] uppercase tracking-wider">
          Офлайн-пространство в центре
        </div>
        <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-white mt-1">
          {PROFILE_INFO.studioName}
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
          Уютная музыкальная студия с акустическим роялем и студийным оборудованием на Краснопресненской набережной
        </p>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Studio Photo Showcase */}
        <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-white/10 bg-[#13161f] min-h-[300px]">
          <img
            src={PROFILE_INFO.images.studioInterior}
            alt="Интерьер студии i Play Piano на Краснопресненской"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0e12] via-transparent to-transparent opacity-80" />

          {/* Overlay Tag */}
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-slate-200">
            <span className="flex items-center gap-1.5 bg-[#0c0e12]/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10">
              <MapPin className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>{PROFILE_INFO.studioAddress}</span>
            </span>
          </div>
        </div>

        {/* Studio Info & Routes */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-[#12161f] border border-white/10 rounded-2xl p-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              <Compass className="w-4 h-4 text-[#d4af37]" />
              <span>Ближайшие станции метро</span>
            </div>

            <div className="space-y-2 mb-6">
              {PROFILE_INFO.metroStations.map((metro, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-[#d4af37]" />
                  <span>{metro}</span>
                </div>
              ))}
            </div>

            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
              Преимущества студии
            </div>

            <div className="space-y-3 mb-6">
              {STUDIO_BENEFITS.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-white">{item.title}</div>
                    <div className="text-[11px] text-slate-400 leading-snug">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Maps Row */}
          <div className="space-y-2.5 pt-4 border-t border-white/10">
            <div className="grid grid-cols-2 gap-2">
              <a
                href={PROFILE_INFO.contacts.yandexMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-white bg-[#d4af37]/15 hover:bg-[#d4af37]/25 border border-[#d4af37]/30 rounded-xl transition-colors text-center"
              >
                <Navigation className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>Яндекс.Карты</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>

              <a
                href={PROFILE_INFO.contacts.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors text-center"
              >
                <MapPin className="w-3.5 h-3.5 text-blue-400" />
                <span>Google Maps</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
            </div>

            <button
              onClick={onOpenBooking}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-slate-950 bg-[#d4af37] hover:bg-[#e6c352] rounded-xl transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Записаться на занятие в студию</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
