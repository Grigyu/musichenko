import React, { useState } from 'react';
import { Star, ArrowUpRight, Award } from 'lucide-react';
import { PROFILE_INFO, RATING_CATEGORIES, REVIEWS_LIST } from '../data/profileData';

type ReviewFilter = 'all' | 'piano' | 'both';

export const ReviewsSection: React.FC = () => {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const filteredReviews = REVIEWS_LIST.filter((r) => {
    if (filter === 'all') return true;
    if (filter === 'piano') return r.category === 'piano';
    return r.category === 'vocal' || r.category === 'both';
  });

  return (
    <section id="reviews" className="max-w-6xl mx-auto px-4 sm:px-8 py-12 border-t border-[#EBEBEB]">
      {/* Airbnb 5.0 Guest-Favorite Hero Display */}
      <div className="bg-[#F7F7F7] border border-[#EBEBEB] rounded-2xl p-6 sm:p-10 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="max-w-md">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-5xl sm:text-6xl font-extrabold tracking-tight text-[#222222] font-mono-num">
                {PROFILE_INFO.rating}
              </span>
              <div className="flex flex-col">
                <div className="flex items-center gap-0.5 text-[#222222]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#222222] text-[#222222]" />
                  ))}
                </div>
                <span className="text-xs font-semibold text-[#222222] mt-1 inline-flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-[#FF385C]" />
                  <span>Выбор учеников · {PROFILE_INFO.reviewsCount} отзыва</span>
                </span>
              </div>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#222222] tracking-tight mt-3">
              Подтверждённая репутация на Профи.ру, Яндекс и Google Картах
            </h2>
            <p className="text-sm text-[#6A6A6A] mt-2 leading-relaxed">
              Каждый отзыв можно проверить по прямой ссылке на первоисточник или в открытом Telegram-канале с отзывами учеников.
            </p>
          </div>

          {/* Airbnb 5 Category Rating Bars */}
          <div className="flex-1 max-w-md space-y-3">
            {RATING_CATEGORIES.map((cat) => (
              <div key={cat.label} className="grid grid-cols-[1fr_110px_36px] items-center gap-3 text-xs">
                <span className="font-medium text-[#222222] truncate">{cat.label}</span>
                <div className="h-1.5 rounded-full bg-[#DDDDDD] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#222222]"
                    style={{ width: cat.width }}
                  />
                </div>
                <span className="font-mono-num font-bold text-[#222222] text-right">
                  {cat.score}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              filter === 'all'
                ? 'bg-[#222222] text-white border-[#222222]'
                : 'bg-white text-[#222222] border-[#DDDDDD] hover:border-[#222222]'
            }`}
          >
            Все отзывы ({REVIEWS_LIST.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('piano')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              filter === 'piano'
                ? 'bg-[#222222] text-white border-[#222222]'
                : 'bg-white text-[#222222] border-[#DDDDDD] hover:border-[#222222]'
            }`}
          >
            Фортепиано
          </button>
          <button
            type="button"
            onClick={() => setFilter('both')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              filter === 'both'
                ? 'bg-[#222222] text-white border-[#222222]'
                : 'bg-white text-[#222222] border-[#DDDDDD] hover:border-[#222222]'
            }`}
          >
            Вокал и самоаккомпанемент
          </button>
        </div>

        <a
          href={PROFILE_INFO.contacts.telegramReviews}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#222222] underline underline-offset-4 hover:text-[#FF385C] transition-colors whitespace-nowrap"
        >
          <span>Все отзывы в Telegram</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredReviews.map((review) => (
          <article
            key={review.id}
            className="p-6 rounded-2xl bg-white border border-[#DDDDDD] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#222222] text-white flex items-center justify-center text-sm font-bold shrink-0">
                    {review.author.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#222222] truncate">
                      {review.author}
                    </h3>
                    <p className="text-xs text-[#6A6A6A] truncate">{review.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-3.5 h-3.5 fill-[#222222] text-[#222222]"
                    />
                  ))}
                </div>
              </div>

              <p className="text-sm text-[#222222] leading-relaxed mb-4">
                «{review.text}»
              </p>
            </div>

            <div className="pt-3 border-t border-[#EBEBEB] flex items-center justify-between text-xs text-[#6A6A6A]">
              <span>{review.date}</span>
              {review.sourceUrl && (
                <a
                  href={review.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#222222] hover:text-[#FF385C] underline underline-offset-2"
                >
                  <span>{review.sourceLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
