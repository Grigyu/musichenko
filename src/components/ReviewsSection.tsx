import React, { useState } from 'react';
import { Star, MessageSquare, ExternalLink, Award } from 'lucide-react';
import { REVIEWS_LIST, ReviewItem, PROFILE_INFO } from '../data/profileData';

export const ReviewsSection: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'piano' | 'vocal'>('all');

  const filteredReviews = REVIEWS_LIST.filter((r) => {
    if (filter === 'all') return true;
    if (filter === 'piano') return r.category === 'piano' || r.category === 'both';
    if (filter === 'vocal') return r.category === 'vocal' || r.category === 'both';
    return true;
  });

  return (
    <section id="reviews" className="py-14 bg-[#0d1016]/90 border-t border-b border-white/[0.06]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header & Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#d4af37] uppercase tracking-wider">
              <Award className="w-4 h-4" />
              <span>Репутация и результаты</span>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-white mt-1">
              Честные отзывы учеников
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
              100% реальные отзывы из Профи.ру, Telegram-канала, Яндекс.Карт и Google Reviews
            </p>
          </div>

          {/* Interactive Filter Tabs (Buttons with click handlers as allowed in §1.A) */}
          <div className="flex items-center gap-1.5 p-1 bg-[#151922] border border-white/10 rounded-xl self-start md:self-auto">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                filter === 'all'
                  ? 'bg-[#d4af37] text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Все отзывы
            </button>
            <button
              onClick={() => setFilter('piano')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                filter === 'piano'
                  ? 'bg-[#d4af37] text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Фортепиано
            </button>
            <button
              onClick={() => setFilter('vocal')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                filter === 'vocal'
                  ? 'bg-[#d4af37] text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Вокал
            </button>
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReviews.map((rev: ReviewItem) => (
            <div
              key={rev.id}
              className="flex flex-col justify-between bg-[#131720] border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-all"
            >
              <div>
                {/* Review Header */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#f1c40f] text-[#f1c40f]" />
                    ))}
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">{rev.date}</span>
                </div>

                {/* Review Body */}
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                  «{rev.text}»
                </p>
              </div>

              {/* Author & Source */}
              <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-white">{rev.author}</div>
                  <div className="text-[11px] text-slate-400">{rev.role}</div>
                </div>

                {rev.sourceUrl && (
                  <a
                    href={rev.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={rev.sourceLabel}
                    className="flex items-center gap-1 text-[11px] text-[#d4af37] hover:underline shrink-0"
                  >
                    <span>Источник</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Telegram reviews channel banner */}
        <div className="mt-8 p-5 bg-gradient-to-r from-sky-950/40 via-[#131722] to-sky-950/30 border border-sky-500/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">
                Больше видеоотчетов и аудиозаписей в Telegram
              </div>
              <p className="text-xs text-slate-400">
                Подписывайтесь на канал @musichenko_otzyvy — там регулярно выкладываются успехи учеников
              </p>
            </div>
          </div>

          <a
            href={PROFILE_INFO.contacts.telegramReviews}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-xl transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <span>Открыть канал с отзывами</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
};
