import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  X,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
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
    preferredTime: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedRequest, setSubmittedRequest] = useState<BookingRequest | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setFormData((prev) => ({ ...prev, discipline: initialDiscipline }));
  }, [initialDiscipline]);

  if (!isOpen) return null;

  const activeDir =
    DIRECTIONS_LIST.find((d) => d.id === formData.discipline) || DIRECTIONS_LIST[0];
  const price =
    formData.format === 'online'
      ? Math.max(3000, activeDir.priceFrom - 500)
      : activeDir.priceFrom;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateBookingRequest(formData);
    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setIsSaving(true);
    try {
      await createBookingInFirestore({
        studentName: formData.fullName.trim(),
        contactMethod: formData.contactMethod,
        contactValue: formData.contactValue.trim(),
        discipline: formData.discipline,
        format: formData.format,
        skillLevel: formData.skillLevel,
        status: 'pending',
        preferredTime: formData.preferredTime.trim() || undefined,
        notes: formData.message?.trim() || undefined,
        amount: price,
        createdAt: new Date().toISOString(),
      });
    } catch {
      // Allow immediate Telegram continuation
    } finally {
      setIsSaving(false);
    }

    setSubmittedRequest(formData);
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#FF385C', '#222222', '#008A05'],
      });
    } catch {
      // Ignore
    }
  };

  const resetAndClose = () => {
    setSubmittedRequest(null);
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-[#DDDDDD] rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden my-4">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#222222]">
              Запись к Маргарите Музыченко
            </h2>
            <p className="text-xs text-[#6A6A6A]">
              Стоимость выбранного занятия: {formatCurrency(price)}
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-2 rounded-full hover:bg-[#F7F7F7] text-[#222222] transition-colors cursor-pointer"
            aria-label="Закрыть окно записи"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {submittedRequest ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#ECF8ED] text-[#008A05] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#222222]">Заявка принята!</h3>
              <p className="text-sm text-[#6A6A6A]">
                Мы сохранили ваш запрос в расписании студии. Нажмите кнопку ниже, чтобы сразу подтвердить удобное время с Маргаритой в Telegram.
              </p>

              <a
                href={generateTelegramBookingUrl(submittedRequest)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl airbnb-cta-gradient text-white text-sm font-semibold shadow-sm"
              >
                <Send className="w-4 h-4" />
                <span>Открыть диалог в Telegram</span>
              </a>

              <button
                type="button"
                onClick={() => setSubmittedRequest(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A6A6A] hover:text-[#222222] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Изменить детали заявки</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Направление
                  </label>
                  <select
                    value={formData.discipline}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        discipline: e.target.value as BookingRequest['discipline'],
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#B0B0B0] text-sm text-[#222222] bg-white focus:outline-none focus:border-[#222222]"
                  >
                    <option value="piano">Фортепиано (рояль)</option>
                    <option value="vocal">Вокал</option>
                    <option value="combo">Вокал + Рояль</option>
                    <option value="consultation">Пробное занятие</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Формат
                  </label>
                  <select
                    value={formData.format}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        format: e.target.value as BookingRequest['format'],
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#B0B0B0] text-sm text-[#222222] bg-white focus:outline-none focus:border-[#222222]"
                  >
                    <option value="studio">В студии (Москва)</option>
                    <option value="online">Онлайн</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Ваше имя *
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    placeholder="Как к вам обращаться"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#B0B0B0] text-sm text-[#222222] focus:outline-none focus:border-[#222222]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Уровень
                  </label>
                  <select
                    value={formData.skillLevel}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        skillLevel: e.target.value as BookingRequest['skillLevel'],
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#B0B0B0] text-sm text-[#222222] bg-white focus:outline-none focus:border-[#222222]"
                  >
                    <option value="beginner">С нуля</option>
                    <option value="intermediate">Продолжающий</option>
                    <option value="advanced">Продвинутый</option>
                    <option value="kid">Ребенок (от 6 лет)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-[120px_1fr] gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Мессенджер
                  </label>
                  <select
                    value={formData.contactMethod}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contactMethod: e.target.value as BookingRequest['contactMethod'],
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#B0B0B0] text-sm text-[#222222] bg-white focus:outline-none focus:border-[#222222]"
                  >
                    <option value="telegram">Telegram</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="phone">Телефон</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Контакт для связи *
                  </label>
                  <input
                    type="text"
                    value={formData.contactValue}
                    onChange={(e) =>
                      setFormData({ ...formData, contactValue: e.target.value })
                    }
                    placeholder={
                      formData.contactMethod === 'telegram'
                        ? '@username'
                        : '+7 999 123-45-67'
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-[#B0B0B0] text-sm text-[#222222] focus:outline-none focus:border-[#222222]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#222222] mb-1">
                  Удобное время и музыкальные пожелания
                </label>
                <input
                  type="text"
                  value={formData.preferredTime}
                  onChange={(e) =>
                    setFormData({ ...formData, preferredTime: e.target.value })
                  }
                  placeholder="Например: вторник/четверг вечером, хочу разобрать Шопена"
                  className="w-full px-3 py-2.5 rounded-xl border border-[#B0B0B0] text-sm text-[#222222] focus:outline-none focus:border-[#222222]"
                />
              </div>

              {(errors.fullName || errors.contactValue) && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-[#FFF0F3] border border-[#FFCCD5] text-xs text-[#C13515]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errors.fullName || errors.contactValue}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-3.5 px-5 rounded-xl airbnb-cta-gradient text-white text-sm font-semibold shadow-sm flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Сохраняем заявку...</span>
                  </>
                ) : (
                  <span>Отправить заявку на урок</span>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
