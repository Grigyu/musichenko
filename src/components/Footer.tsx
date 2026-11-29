import React from 'react';
import { Globe, MapPin, Copy, LayoutDashboard } from 'lucide-react';
import { PROFILE_INFO } from '../data/profileData';

interface FooterProps {
  onCopyLink: () => void;
  onOpenStudioWorkspace: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onCopyLink,
  onOpenStudioWorkspace,
}) => {
  return (
    <footer className="bg-[#F7F7F7] border-t border-[#DDDDDD] mt-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-[#DDDDDD]">
          <div>
            <h3 className="text-sm font-bold text-[#222222] mb-3">
              {PROFILE_INFO.name}
            </h3>
            <p className="text-xs text-[#6A6A6A] leading-relaxed">
              {PROFILE_INFO.tagline}
            </p>
            <p className="text-xs text-[#6A6A6A] mt-2 inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#FF385C] shrink-0" />
              <span>{PROFILE_INFO.studioAddress}</span>
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#222222] mb-3">Быстрые разделы</h3>
            <ul className="space-y-2 text-xs text-[#484848]">
              <li>
                <a href="#programs" className="hover:underline">
                  Программы обучения и цены
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:underline">
                  Отзывы и рейтинг 5.0
                </a>
              </li>
              <li>
                <a href="#studio" className="hover:underline">
                  Студия на Краснопресненской 2/1
                </a>
              </li>
              <li>
                <a href="#contacts" className="hover:underline">
                  Соцсети, Профи.ру и карты
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#222222] mb-3">
              Адрес визитки и управление
            </h3>
            <div className="space-y-2.5 text-xs">
              <button
                type="button"
                onClick={onCopyLink}
                className="inline-flex items-center gap-2 text-[#222222] font-medium hover:text-[#FF385C] transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>syncmusic.ru/musichenko/</span>
              </button>
              <div>
                <button
                  type="button"
                  onClick={onOpenStudioWorkspace}
                  className="inline-flex items-center gap-1.5 text-[#6A6A6A] hover:text-[#222222] font-medium underline underline-offset-2 cursor-pointer"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Кабинет студии, статистика и финансы</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6A6A6A]">
          <div>
            © {new Date().getFullYear()} {PROFILE_INFO.studioName} · {PROFILE_INFO.name}
          </div>
          <div className="inline-flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5" />
            <span>Русский (RU) · ₽ RUB</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
