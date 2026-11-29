import React, { useState } from 'react';
import {
  Star,
  Share2,
  UserPlus,
  Images,
  X,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from 'lucide-react';
import { PROFILE_INFO, STUDIO_GALLERY } from '../data/profileData';
import { downloadVCard, generateVCardString } from '../utils/vcard';

interface HeroGalleryProps {
  onCopyLink: () => void;
}

export const HeroGallery: React.FC<HeroGalleryProps> = ({ onCopyLink }) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  const handleSaveContact = () => {
    const vcard = generateVCardString({
      firstName: 'Маргарита',
      lastName: 'Музыченко',
      organization: PROFILE_INFO.studioName,
      title: PROFILE_INFO.tagline,
      telegram: '@margaritamusichenko',
      url: PROFILE_INFO.canonicalUrl,
      address: {
        street: 'Краснопресненская наб., 2/1',
        city: 'Москва',
        country: 'Россия',
      },
      note: 'Уроки фортепиано и вокала. Запись и контакты: https://syncmusic.ru/musichenko/',
    });
    downloadVCard(vcard);
  };

  const goPrev = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex - 1 + STUDIO_GALLERY.length) % STUDIO_GALLERY.length);
  };

  const goNext = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex + 1) % STUDIO_GALLERY.length);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 sm:pt-8 pb-8">
      {/* Listing Title & Actions Row */}
      <div className="flex flex-col gap-3 mb-6">
        <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-[#222222] leading-[1.2] [text-wrap:balance]">
          Студия музыки i Play Piano — уроки фортепиано и вокала с Маргаритой Музыченко
        </h1>

        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Unboxed Metadata Row (Zero-Pill Discipline) */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#222222]">
            <span className="inline-flex items-center gap-1 font-semibold">
              <Star className="w-4 h-4 fill-[#222222] text-[#222222]" />
              <span className="font-mono-num">{PROFILE_INFO.rating}</span>
            </span>
            <span className="text-[#6A6A6A]">·</span>
            <a
              href="#reviews"
              className="font-semibold underline underline-offset-2 hover:text-[#FF385C] transition-colors"
            >
              {PROFILE_INFO.reviewsCount} отзыва
            </a>
            <span className="text-[#6A6A6A]">·</span>
            <span className="font-medium text-[#222222]">Суперпедагог · 12+ лет опыта</span>
            <span className="text-[#6A6A6A]">·</span>
            <a
              href="#studio"
              className="inline-flex items-center gap-1 font-medium text-[#6A6A6A] hover:text-[#222222] underline underline-offset-2"
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>Краснопресненская наб., 2/1 · Онлайн</span>
            </a>
          </div>

          {/* Airbnb Listing Utility Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCopyLink}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold text-[#222222] hover:bg-[#F7F7F7] transition-colors underline underline-offset-2 whitespace-nowrap cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>Поделиться</span>
            </button>
            <button
              type="button"
              onClick={handleSaveContact}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold text-[#222222] hover:bg-[#F7F7F7] transition-colors underline underline-offset-2 whitespace-nowrap cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>В контакты</span>
            </button>
          </div>
        </div>
      </div>

      {/* Airbnb 5-Photo Editorial Mosaic */}
      <div className="relative rounded-2xl overflow-hidden bg-[#F7F7F7] border border-[#EBEBEB]">
        <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-2 h-[280px] sm:h-[360px] md:h-[430px]">
          {/* Large Primary Photo */}
          <button
            type="button"
            onClick={() => openLightbox(0)}
            className="md:col-span-2 md:row-span-2 relative overflow-hidden group text-left cursor-pointer bg-[#EAEAEA]"
          >
            <img
              src={STUDIO_GALLERY[0].src}
              alt={STUDIO_GALLERY[0].alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
          </button>

          {/* 4 Secondary Mosaic Tiles (Visible on md+) */}
          {STUDIO_GALLERY.slice(1, 5).map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => openLightbox(idx + 1)}
              className="hidden md:block relative overflow-hidden group text-left cursor-pointer bg-[#EAEAEA]"
            >
              <img
                src={photo.src}
                alt={photo.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
            </button>
          ))}
        </div>

        {/* Classic Airbnb "Show all photos" Button */}
        <button
          type="button"
          onClick={() => openLightbox(0)}
          className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/95 hover:bg-white text-[#222222] text-xs font-semibold border border-[#222222] shadow-sm transition-colors cursor-pointer"
        >
          <Images className="w-4 h-4" />
          <span>Показать все фото ({STUDIO_GALLERY.length})</span>
        </button>
      </div>

      {/* Photo Gallery Lightbox Modal */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col justify-between p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between text-white">
            <span className="text-sm font-medium font-mono-num">
              {lightboxIndex + 1} / {STUDIO_GALLERY.length}
            </span>
            <p className="text-sm font-medium hidden sm:block text-white/90">
              {STUDIO_GALLERY[lightboxIndex].caption}
            </p>
            <button
              type="button"
              onClick={closeLightbox}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              aria-label="Закрыть галерею"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center relative my-4">
            <button
              type="button"
              onClick={goPrev}
              className="absolute left-2 sm:left-4 p-3 rounded-full bg-white text-[#222222] hover:scale-105 transition-transform shadow-lg cursor-pointer"
              aria-label="Предыдущее фото"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <img
              src={STUDIO_GALLERY[lightboxIndex].src}
              alt={STUDIO_GALLERY[lightboxIndex].alt}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] max-w-full rounded-xl object-contain shadow-2xl"
            />

            <button
              type="button"
              onClick={goNext}
              className="absolute right-2 sm:right-4 p-3 rounded-full bg-white text-[#222222] hover:scale-105 transition-transform shadow-lg cursor-pointer"
              aria-label="Следующее фото"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
            {STUDIO_GALLERY.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className={`w-14 h-10 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                  idx === lightboxIndex ? 'border-white scale-105' : 'border-transparent opacity-50 hover:opacity-80'
                }`}
              >
                <img
                  src={p.src}
                  alt={p.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
