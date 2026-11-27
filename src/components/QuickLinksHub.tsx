import React from 'react';
import {
  Send,
  Star,
  MapPin,
  Youtube,
  Globe,
  Music2,
  ExternalLink,
  MessageSquare,
  Award,
  Video,
  Share2,
} from 'lucide-react';
import { PROFILE_INFO } from '../data/profileData';

export const QuickLinksHub: React.FC = () => {
  return (
    <section id="links" className="py-12 bg-[#0d1015]/80 border-t border-b border-white/[0.06]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center md:text-left mb-8">
          <div className="text-xs font-semibold text-[#d4af37] uppercase tracking-wider">
            Официальные ресурсы
          </div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-white mt-1">
            Контакты, профили и отзывы
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
            Все верифицированные каналы связи, страницы репетитора с честными оценками и соцсети Маргариты Музыченко
          </p>
        </div>

        {/* Priority 1: Verified Tutor Profiles & Reviews */}
        <div className="mb-6">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Профили репетитора и живые отзывы
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Profi Piano */}
            <a
              href={PROFILE_INFO.contacts.profiPiano}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-4 bg-[#141822] hover:bg-[#1a202d] border border-white/10 hover:border-[#d4af37]/40 rounded-2xl transition-all flex items-start justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center shrink-0 border border-red-500/20">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white group-hover:text-[#d4af37] transition-colors">
                      Профи.ру · Фортепиано
                    </span>
                    <span className="flex items-center text-xs text-amber-400 font-mono">
                      ★ 5.0
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Официальная анкета репетитора по роялю, подтвержденные дипломы и отзывы
                  </p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-white shrink-0 mt-1" />
            </a>

            {/* Profi Vocal */}
            <a
              href={PROFILE_INFO.contacts.profiVocal}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-4 bg-[#141822] hover:bg-[#1a202d] border border-white/10 hover:border-[#d4af37]/40 rounded-2xl transition-all flex items-start justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0 border border-purple-500/20">
                  <Music2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white group-hover:text-[#d4af37] transition-colors">
                      Профи.ру · Вокал
                    </span>
                    <span className="flex items-center text-xs text-amber-400 font-mono">
                      ★ 5.0
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Анкета педагога по вокалу и постановке сценического голоса (DirektorenkoYV)
                  </p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-white shrink-0 mt-1" />
            </a>

            {/* Telegram Reviews Channel */}
            <a
              href={PROFILE_INFO.contacts.telegramReviews}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-4 bg-[#141822] hover:bg-[#1a202d] border border-white/10 hover:border-sky-500/40 rounded-2xl transition-all flex items-start justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center shrink-0 border border-sky-500/20">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white group-hover:text-sky-300 transition-colors">
                      Telegram канал с отзывами
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    @musichenko_otzyvy — видеоотчеты учеников, успехи и аудиозаписи
                  </p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-white shrink-0 mt-1" />
            </a>

            {/* Yandex Maps */}
            <a
              href={PROFILE_INFO.contacts.yandexMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-4 bg-[#141822] hover:bg-[#1a202d] border border-white/10 hover:border-amber-500/40 rounded-2xl transition-all flex items-start justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/20">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white group-hover:text-amber-300 transition-colors">
                      Яндекс.Карты · Студия музыки
                    </span>
                    <span className="flex items-center text-xs text-amber-400 font-mono">
                      ★ 5.0
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Студия «i Play Piano», Краснопресненская наб. 2/1 — маршруты и фото
                  </p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-white shrink-0 mt-1" />
            </a>

            {/* Google Maps Reviews */}
            <a
              href={PROFILE_INFO.contacts.googleMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-4 bg-[#141822] hover:bg-[#1a202d] border border-white/10 hover:border-blue-500/40 rounded-2xl transition-all flex items-start justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/20">
                  <Star className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white group-hover:text-blue-300 transition-colors">
                      Google Maps Reviews
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Международные отзывы и оценки учеников из разных стран
                  </p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-white shrink-0 mt-1" />
            </a>

            {/* Official Website Note */}
            <a
              href={PROFILE_INFO.contacts.website}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-4 bg-[#141822] hover:bg-[#1a202d] border border-white/10 hover:border-slate-400/40 rounded-2xl transition-all flex items-start justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-500/10 text-slate-300 flex items-center justify-center shrink-0 border border-slate-500/20">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white group-hover:text-slate-200 transition-colors">
                      Сайт iplaypiano.ru
                    </span>
                  </div>
                  <p className="text-xs text-amber-300/80 mt-0.5">
                    (Может требовать VPN в РФ с октября, вся актуальная запись на этой странице)
                  </p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-white shrink-0 mt-1" />
            </a>
          </div>
        </div>

        {/* Priority 2: Social & Media Channels */}
        <div>
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Социальные сети и медиа-контент
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {/* Telegram Personal */}
            <a
              href={PROFILE_INFO.contacts.telegramPersonal}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-3 bg-[#141822] hover:bg-[#1a202d] border border-white/5 hover:border-sky-500/30 rounded-xl transition-all text-center flex flex-col items-center justify-center"
            >
              <Send className="w-5 h-5 text-sky-400 mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-semibold text-white">Telegram</span>
              <span className="text-[10px] text-slate-400 truncate max-w-full">Личный канал</span>
            </a>

            {/* YouTube */}
            <a
              href={PROFILE_INFO.contacts.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-3 bg-[#141822] hover:bg-[#1a202d] border border-white/5 hover:border-red-500/30 rounded-xl transition-all text-center flex flex-col items-center justify-center"
            >
              <Youtube className="w-5 h-5 text-red-400 mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-semibold text-white">YouTube</span>
              <span className="text-[10px] text-slate-400">@iplaypianoru</span>
            </a>

            {/* Instagram */}
            <a
              href={PROFILE_INFO.contacts.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-3 bg-[#141822] hover:bg-[#1a202d] border border-white/5 hover:border-pink-500/30 rounded-xl transition-all text-center flex flex-col items-center justify-center"
            >
              <Video className="w-5 h-5 text-pink-400 mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-semibold text-white">Instagram</span>
              <span className="text-[10px] text-slate-400">@iplaypianoru</span>
            </a>

            {/* VK */}
            <a
              href={PROFILE_INFO.contacts.vk}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-3 bg-[#141822] hover:bg-[#1a202d] border border-white/5 hover:border-blue-500/30 rounded-xl transition-all text-center flex flex-col items-center justify-center"
            >
              <Share2 className="w-5 h-5 text-blue-400 mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-semibold text-white">ВКонтакте</span>
              <span className="text-[10px] text-slate-400">vk.ru/iplaypiano</span>
            </a>

            {/* TikTok */}
            <a
              href={PROFILE_INFO.contacts.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-3 bg-[#141822] hover:bg-[#1a202d] border border-white/5 hover:border-teal-500/30 rounded-xl transition-all text-center flex flex-col items-center justify-center"
            >
              <Music2 className="w-5 h-5 text-teal-400 mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-semibold text-white">TikTok</span>
              <span className="text-[10px] text-slate-400 truncate max-w-full">Видеоуроки</span>
            </a>

            {/* Facebook */}
            <a
              href={PROFILE_INFO.contacts.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-3 bg-[#141822] hover:bg-[#1a202d] border border-white/5 hover:border-indigo-500/30 rounded-xl transition-all text-center flex flex-col items-center justify-center"
            >
              <Globe className="w-5 h-5 text-indigo-400 mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-semibold text-white">Facebook</span>
              <span className="text-[10px] text-slate-400">Margarita</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
