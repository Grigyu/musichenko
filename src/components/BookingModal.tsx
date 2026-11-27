import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Send,
  CheckCircle2,
  MapPin,
  Laptop,
  Music,
  Mic,
  Layers,
  Sparkles,
  Clock,
  Phone,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  BookingRequest,
  validateBookingRequest,
  generateTelegramBookingUrl,
  DISCIPLINE_LABELS,
  FORMAT_LABELS,
  LEVEL_LABELS,
} from '../utils/booking';
import { PROFILE_INFO } from '../data/profileData';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDiscipline?: BookingRequest['discipline'];
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  initialDiscipline = 'piano',
}) => {
  const [formData, setFormData] = useState<BookingRequest>({
    fullName: '',
    contactMethod: 'telegram',
    contactValue: '',
    discipline: initialDiscipline,
    format: 'studio',
    skillLevel: 'beginner',
    preferredTime: 'Будни вечер (после 18:00)',
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [telegramUrl, setTelegramUrl] = useState('');

  useEffect(() => {
    if (initialDiscipline) {
      setFormData((prev) => ({ ...prev, discipline: initialDiscipline }));
    }
  }, [initialDiscipline]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmitInternal = (openTelegramDirectly = false) => {
    const validation = validateBookingRequest(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    const tgUrl = generateTelegramBookingUrl(formData);
    setTelegramUrl(tgUrl);

    // Save lead in localStorage for persistence
    try {
      const existing = JSON.parse(localStorage.getItem('margarita_bookings') || '[]');
      existing.push({
        ...formData,
        id: Date.now(),
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('margarita_bookings', JSON.stringify(existing));
    } catch {
      // LocalStorage access fallback
    }

    // Trigger celebratory confetti
    try {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#d4af37', '#f1c40f', '#38bdf8', '#ffffff'],
      });
    } catch {
      // Fallback
    }

    if (openTelegramDirectly) {
      window.open(tgUrl, '_blank');
    }

    setIsSubmitted(true);
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setFormData({
      fullName: '',
      contactMethod: 'telegram',
      contactValue: '',
      discipline: 'piano',
      format: 'studio',
      skillLevel: 'beginner',
      preferredTime: 'Будни вечер (после 18:00)',
      message: '',
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg bg-[#11151e] border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-7 text-slate-200 my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Закрыть окно записи"
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {isSubmitted ? (
          /* Confirmation State */
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="font-serif-display text-2xl font-bold text-white mb-2">
              Заявка успешно принята!
            </h3>

            <p className="text-sm text-slate-300 max-w-sm mx-auto mb-6">
              Спасибо, {formData.fullName}! Маргарита ответит вам в ближайшее время для согласования
              точного времени и даты.
            </p>

            <div className="p-4 bg-white/5 border border-white/10 rounded-xl text-left text-xs text-slate-300 mb-6 space-y-1.5">
              <div>
                <span className="text-slate-400">Направление: </span>
                <span className="font-semibold text-white">
                  {DISCIPLINE_LABELS[formData.discipline]}
                </span>
              </div>
              <div>
                <span className="text-slate-400">Формат: </span>
                <span className="font-semibold text-white">
                  {FORMAT_LABELS[formData.format]}
                </span>
              </div>
              <div>
                <span className="text-slate-400">Контакт: </span>
                <span className="font-semibold text-[#d4af37]">
                  {formData.contactValue} ({formData.contactMethod})
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <a
                href={telegramUrl || PROFILE_INFO.contacts.telegramPersonal}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-xl transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Открыть диалог с Маргаритой в Telegram</span>
              </a>

              <button
                onClick={handleReset}
                className="py-2.5 px-4 text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                Оформить еще одну запись
              </button>
            </div>
          </div>
        ) : (
          /* Active Booking Form */
          <div>
            <div className="mb-5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#d4af37] uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Онлайн-запись</span>
              </div>
              <h2 id="booking-title" className="font-serif-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Запись на занятие
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Выберите направление и формат. Мы свяжемся с вами и подберем удобное окно.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmitInternal(false);
              }}
              className="space-y-4"
            >
              {/* Step 1: Discipline Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  1. Направление занятий <span className="text-rose-400">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, discipline: 'piano' }))}
                    className={`flex items-center gap-2 p-2.5 text-left text-xs rounded-xl border transition-all cursor-pointer ${
                      formData.discipline === 'piano'
                        ? 'bg-[#d4af37]/20 border-[#d4af37] text-white font-medium'
                        : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Music className="w-4 h-4 text-[#d4af37] shrink-0" />
                    <span>Фортепиано</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, discipline: 'vocal' }))}
                    className={`flex items-center gap-2 p-2.5 text-left text-xs rounded-xl border transition-all cursor-pointer ${
                      formData.discipline === 'vocal'
                        ? 'bg-[#d4af37]/20 border-[#d4af37] text-white font-medium'
                        : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Mic className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>Вокал</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, discipline: 'combo' }))}
                    className={`flex items-center gap-2 p-2.5 text-left text-xs rounded-xl border transition-all cursor-pointer ${
                      formData.discipline === 'combo'
                        ? 'bg-[#d4af37]/20 border-[#d4af37] text-white font-medium'
                        : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Layers className="w-4 h-4 text-sky-400 shrink-0" />
                    <span>Вокал + Рояль</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, discipline: 'consultation' }))}
                    className={`flex items-center gap-2 p-2.5 text-left text-xs rounded-xl border transition-all cursor-pointer ${
                      formData.discipline === 'consultation'
                        ? 'bg-[#d4af37]/20 border-[#d4af37] text-white font-medium'
                        : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Пробный урок</span>
                  </button>
                </div>
                {errors.discipline && (
                  <p className="text-[11px] text-rose-400 mt-1">{errors.discipline}</p>
                )}
              </div>

              {/* Step 2: Format Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  2. Формат занятий <span className="text-rose-400">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, format: 'studio' }))}
                    className={`flex items-center gap-2 p-2.5 text-left text-xs rounded-xl border transition-all cursor-pointer ${
                      formData.format === 'studio'
                        ? 'bg-amber-400/20 border-amber-400 text-white font-medium'
                        : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <MapPin className="w-4 h-4 text-[#d4af37] shrink-0" />
                    <div>
                      <div className="font-semibold">В студии</div>
                      <div className="text-[10px] text-slate-400">Краснопресненская</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, format: 'online' }))}
                    className={`flex items-center gap-2 p-2.5 text-left text-xs rounded-xl border transition-all cursor-pointer ${
                      formData.format === 'online'
                        ? 'bg-sky-400/20 border-sky-400 text-white font-medium'
                        : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Laptop className="w-4 h-4 text-sky-400 shrink-0" />
                    <div>
                      <div className="font-semibold">Онлайн</div>
                      <div className="text-[10px] text-slate-400">Zoom / Telegram</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Step 3: Skill Level */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  3. Ваш уровень
                </label>
                <select
                  value={formData.skillLevel}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      skillLevel: e.target.value as BookingRequest['skillLevel'],
                    }))
                  }
                  className="w-full bg-[#181c26] border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#d4af37] transition-colors"
                >
                  <option value="beginner">С нуля (никогда не играл / не пел)</option>
                  <option value="intermediate">Для себя / учился в детстве</option>
                  <option value="advanced">Продвинутый уровень / для сцены</option>
                  <option value="kid">Для ребенка (от 6 лет)</option>
                </select>
              </div>

              {/* Step 4: Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Ваше имя <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Как к вам обращаться?"
                  value={formData.fullName}
                  onChange={(e) => setFormData((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full bg-[#181c26] border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#d4af37] transition-colors"
                />
                {errors.fullName && (
                  <p className="text-[11px] text-rose-400 mt-1">{errors.fullName}</p>
                )}
              </div>

              {/* Step 5: Contact Method & Value */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-300">
                    Контакт для связи <span className="text-rose-400">*</span>
                  </label>
                  <div className="flex gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, contactMethod: 'telegram' }))}
                      className={`cursor-pointer ${
                        formData.contactMethod === 'telegram'
                          ? 'text-sky-400 font-semibold'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      Telegram
                    </button>
                    <span className="text-slate-600">·</span>
                    <button
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, contactMethod: 'whatsapp' }))}
                      className={`cursor-pointer ${
                        formData.contactMethod === 'whatsapp'
                          ? 'text-emerald-400 font-semibold'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      WhatsApp
                    </button>
                    <span className="text-slate-600">·</span>
                    <button
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, contactMethod: 'phone' }))}
                      className={`cursor-pointer ${
                        formData.contactMethod === 'phone'
                          ? 'text-[#d4af37] font-semibold'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      Звонок
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  placeholder={
                    formData.contactMethod === 'telegram'
                      ? '@username или номер телефона'
                      : '+7 999 000-00-00'
                  }
                  value={formData.contactValue}
                  onChange={(e) => setFormData((p) => ({ ...p, contactValue: e.target.value }))}
                  className="w-full bg-[#181c26] border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#d4af37] transition-colors"
                />
                {errors.contactValue && (
                  <p className="text-[11px] text-rose-400 mt-1">{errors.contactValue}</p>
                )}
              </div>

              {/* Step 6: Preferred Time */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Удобное время / пожелания
                </label>
                <input
                  type="text"
                  placeholder="Например: будни после 19:00 или суббота днем"
                  value={formData.preferredTime}
                  onChange={(e) => setFormData((p) => ({ ...p, preferredTime: e.target.value }))}
                  className="w-full bg-[#181c26] border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#d4af37] transition-colors"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-2">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-4 text-xs sm:text-sm font-semibold text-slate-950 bg-[#d4af37] hover:bg-[#e6c352] active:scale-[0.98] rounded-xl transition-all cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Отправить заявку</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSubmitInternal(true)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 px-4 text-xs sm:text-sm font-semibold text-white bg-sky-600/90 hover:bg-sky-500 active:scale-[0.98] rounded-xl transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Записаться через Telegram</span>
                </button>
              </div>

              <div className="text-[11px] text-center text-slate-500">
                Гарантируем конфиденциальность. Никакого спама.
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
