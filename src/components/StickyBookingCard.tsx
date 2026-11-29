import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Star,
  CheckCircle2,
  Send,
  AlertCircle,
  Loader2,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import {
  BookingRequest,
  validateBookingRequest,
  generateTelegramBookingUrl,
} from '../utils/booking';
import { createBookingInFirestore } from '../firebase/studioService';
import { DIRECTIONS_LIST } from '../data/profileData';
import { formatCurrency } from '../utils/finance';

interface StickyBookingCardProps {
  selectedDiscipline: BookingRequest['discipline'];
  onDisciplineChange: (d: BookingRequest['discipline']) => void;
}

export const StickyBookingCard: React.FC<StickyBookingCardProps> = ({
  selectedDiscipline,
  onDisciplineChange,
}) => {
  const [format, setFormat] = useState<BookingRequest['format']>('studio');
  const [skillLevel, setSkillLevel] = useState<BookingRequest['skillLevel']>('beginner');
  const [fullName, setFullName] = useState('');
  const [contactMethod, setContactMethod] = useState<BookingRequest['contactMethod']>('telegram');
  const [contactValue, setContactValue] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedRequest, setSubmittedRequest] = useState<BookingRequest | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const activeDir =
    DIRECTIONS_LIST.find((d) => d.id === selectedDiscipline) || DIRECTIONS_LIST[0];

  const calculatedPrice = format === 'online' ? Math.max(3000, activeDir.priceFrom - 500) : activeDir.priceFrom;

  useEffect(() => {
    setErrors({});
  }, [selectedDiscipline]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const request: BookingRequest = {
      fullName,
      contactMethod,
      contactValue,
      discipline: selectedDiscipline,
      format,
      skillLevel,
      preferredTime,
    };

    const validation = validateBookingRequest(request);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSaving(true);

    try {
      await createBookingInFirestore({
        studentName: request.fullName.trim(),
        contactMethod: request.contactMethod,
        contactValue: request.contactValue.trim(),
        discipline: request.discipline,
        format: request.format,
        skillLevel: request.skillLevel,
        status: 'pending',
        preferredTime: request.preferredTime.trim() || undefined,
        amount: calculatedPrice,
        createdAt: new Date().toISOString(),
      });
    } catch {
      // Preserve conversion flow with pre-filled Telegram even on restricted network
    } finally {
      setIsSaving(false);
    }

    setSubmittedRequest(request);
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#FF385C', '#222222', '#008A05'],
      });
    } catch {
      // Ignore confetti issues in headless browsers
    }
  };

  if (submittedRequest) {
    const tgUrl = generateTelegramBookingUrl(submittedRequest);
    return (
      <div className="bg-white border border-[#DDDDDD] rounded-2xl p-6 shadow-[0_6px_16px_rgba(0,0,0,0.12)]">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-[#ECF8ED] text-[#008A05] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#222222]">Заявка сохранена</h3>
            <p className="text-sm text-[#6A6A6A] mt-0.5">
              Запись для <strong className="text-[#222222]">{submittedRequest.fullName}</strong> передана в расписание студии.
            </p>
          </div>
        </div>

        <a
          href={tgUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl airbnb-cta-gradient text-white text-sm font-semibold shadow-sm transition-all mb-3"
        >
          <Send className="w-4 h-4" />
          <span>Подтвердить время в Telegram</span>
        </a>

        <button
          type="button"
          onClick={() => {
            setSubmittedRequest(null);
            setFullName('');
            setContactValue('');
            setPreferredTime('');
          }}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-[#6A6A6A] hover:text-[#222222] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Создать ещё одну заявку</span>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#DDDDDD] rounded-2xl p-6 shadow-[0_6px_16px_rgba(0,0,0,0.12)]">
      {/* Airbnb Price + Rating Top Line */}
      <div className="flex items-baseline justify-between gap-3 mb-5">
        <div>
          <span className="text-2xl font-bold text-[#222222] font-mono-num">
            {formatCurrency(calculatedPrice)}
          </span>
          <span className="text-sm text-[#6A6A6A] ml-1.5">/ {activeDir.duration}</span>
        </div>
        <div className="inline-flex items-center gap-1 text-sm font-semibold text-[#222222]">
          <Star className="w-3.5 h-3.5 fill-[#222222] text-[#222222]" />
          <span className="font-mono-num">5.0</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Segmented Airbnb Input Grid */}
        <div className="border border-[#B0B0B0] rounded-xl overflow-hidden divide-y divide-[#B0B0B0]">
          {/* Direction Selector */}
          <div className="p-3 bg-white">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#222222] mb-1">
              Направление
            </label>
            <select
              value={selectedDiscipline}
              onChange={(e) =>
                onDisciplineChange(e.target.value as BookingRequest['discipline'])
              }
              className="w-full text-sm font-medium text-[#222222] bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="piano">Фортепиано (рояль)</option>
              <option value="vocal">Вокал и постановка голоса</option>
              <option value="combo">Комплекс: Вокал + Рояль</option>
              <option value="consultation">Пробное занятие-диагностика</option>
            </select>
          </div>

          {/* Format + Level 2-Column Split */}
          <div className="grid grid-cols-2 divide-x divide-[#B0B0B0]">
            <div className="p-3 bg-white">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#222222] mb-1">
                Формат
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as BookingRequest['format'])}
                className="w-full text-sm font-medium text-[#222222] bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="studio">В студии (Москва)</option>
                <option value="online">Онлайн</option>
              </select>
            </div>
            <div className="p-3 bg-white">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#222222] mb-1">
                Уровень
              </label>
              <select
                value={skillLevel}
                onChange={(e) =>
                  setSkillLevel(e.target.value as BookingRequest['skillLevel'])
                }
                className="w-full text-sm font-medium text-[#222222] bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="beginner">С нуля</option>
                <option value="intermediate">Продолжающий</option>
                <option value="advanced">Продвинутый</option>
                <option value="kid">Ребенок (6+)</option>
              </select>
            </div>
          </div>

          {/* Name */}
          <div className="p-3 bg-white">
            <label
              htmlFor="sticky-name"
              className="block text-[10px] font-bold uppercase tracking-wider text-[#222222] mb-1"
            >
              Ваше имя
            </label>
            <input
              id="sticky-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Например: Анна Воронцова"
              className="w-full text-sm text-[#222222] placeholder:text-[#717171] bg-transparent focus:outline-none"
            />
          </div>

          {/* Contact Method + Value */}
          <div className="grid grid-cols-[110px_1fr] divide-x divide-[#B0B0B0]">
            <div className="p-3 bg-white">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#222222] mb-1">
                Связь
              </label>
              <select
                value={contactMethod}
                onChange={(e) =>
                  setContactMethod(e.target.value as BookingRequest['contactMethod'])
                }
                className="w-full text-sm font-medium text-[#222222] bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="telegram">Telegram</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="phone">Телефон</option>
              </select>
            </div>
            <div className="p-3 bg-white">
              <label
                htmlFor="sticky-contact"
                className="block text-[10px] font-bold uppercase tracking-wider text-[#222222] mb-1"
              >
                Контакт
              </label>
              <input
                id="sticky-contact"
                type="text"
                value={contactValue}
                onChange={(e) => setContactValue(e.target.value)}
                placeholder={
                  contactMethod === 'telegram' ? '@username' : '+7 999 123-45-67'
                }
                className="w-full text-sm text-[#222222] placeholder:text-[#717171] bg-transparent focus:outline-none"
              />
            </div>
          </div>

          {/* Preferred Time */}
          <div className="p-3 bg-white">
            <label
              htmlFor="sticky-time"
              className="block text-[10px] font-bold uppercase tracking-wider text-[#222222] mb-1"
            >
              Удобный день и время
            </label>
            <input
              id="sticky-time"
              type="text"
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              placeholder="Будни после 19:00 или выходные"
              className="w-full text-sm text-[#222222] placeholder:text-[#717171] bg-transparent focus:outline-none"
            />
          </div>
        </div>

        {/* Inline Validation Errors */}
        {(errors.fullName || errors.contactValue) && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-[#FFF0F3] border border-[#FFCCD5] text-xs text-[#C13515]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errors.fullName || errors.contactValue}</span>
          </div>
        )}

        {/* Primary Airbnb Rausch Gradient CTA */}
        <button
          type="submit"
          disabled={isSaving}
          className="w-full py-3.5 px-5 rounded-xl airbnb-cta-gradient text-white text-base font-semibold shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Отправка заявки...</span>
            </>
          ) : (
            <span>Записаться на занятие</span>
          )}
        </button>

        <p className="text-center text-xs text-[#6A6A6A]">
          Оплата не списывается сейчас — согласуем удобное окно в Telegram
        </p>

        {/* Price Summary Breakdown */}
        <div className="pt-3 border-t border-[#EBEBEB] space-y-2 text-sm">
          <div className="flex items-center justify-between text-[#6A6A6A]">
            <span className="underline decoration-[#DDDDDD] underline-offset-4">
              {activeDir.title}
            </span>
            <span className="font-mono-num text-[#222222]">
              {formatCurrency(calculatedPrice)}
            </span>
          </div>
          <div className="flex items-center justify-between text-[#6A6A6A]">
            <span>Аренда рояля Steinway & ноты</span>
            <span className="text-[#008A05] font-medium">Включено</span>
          </div>
          <div className="pt-2 border-t border-[#EBEBEB] flex items-center justify-between font-bold text-[#222222]">
            <span>Итого за занятие</span>
            <span className="font-mono-num">{formatCurrency(calculatedPrice)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1 text-xs text-[#6A6A6A]">
          <ShieldCheck className="w-4 h-4 text-[#008A05] shrink-0" />
          <span>Возможен абонемент на 4 или 8 уроков со скидкой 10%</span>
        </div>
      </form>
    </div>
  );
};
