export interface BookingRequest {
  fullName: string;
  contactMethod: 'telegram' | 'whatsapp' | 'phone';
  contactValue: string;
  discipline: 'piano' | 'vocal' | 'combo' | 'consultation';
  format: 'studio' | 'online';
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'kid';
  preferredTime: string;
  message?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export const DISCIPLINE_LABELS: Record<BookingRequest['discipline'], string> = {
  piano: 'Фортепиано (рояль)',
  vocal: 'Постановка голоса и вокал',
  combo: 'Комплекс: Вокал + Фортепиано (самоаккомпанемент)',
  consultation: 'Пробное занятие / диагностика слуха и голоса',
};

export const FORMAT_LABELS: Record<BookingRequest['format'], string> = {
  studio: 'В студии «i Play Piano» (Краснопресненская наб. 2/1)',
  online: 'Онлайн (Zoom / Telegram по всему миру)',
};

export const LEVEL_LABELS: Record<BookingRequest['skillLevel'], string> = {
  beginner: 'С нуля (никогда не играл/не пел)',
  intermediate: 'Для себя / был опыт в детстве',
  advanced: 'Продвинутый / играю сложные вещи',
  kid: 'Для ребенка (от 6 лет)',
};

export function validateBookingRequest(data: Partial<BookingRequest>): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data.fullName || data.fullName.trim().length < 2) {
    errors.fullName = 'Пожалуйста, укажите ваше имя (минимум 2 символа)';
  }

  if (!data.contactValue || data.contactValue.trim().length < 3) {
    errors.contactValue = 'Укажите ваш контакт (Telegram @username или телефон)';
  } else {
    const val = data.contactValue.trim();
    if (data.contactMethod === 'phone' || data.contactMethod === 'whatsapp') {
      // Basic phone check (at least 7 digits)
      const digits = val.replace(/\D/g, '');
      if (digits.length < 10) {
        errors.contactValue = 'Пожалуйста, введите корректный номер телефона (например, +7 999 123-45-67)';
      }
    }
  }

  if (!data.discipline) {
    errors.discipline = 'Выберите желаемое направление';
  }

  if (!data.format) {
    errors.format = 'Выберите формат занятий';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateTelegramBookingUrl(booking: BookingRequest): string {
  const baseUsername = 'margaritamusichenko';
  const discipline = DISCIPLINE_LABELS[booking.discipline] || booking.discipline;
  const format = FORMAT_LABELS[booking.format] || booking.format;
  const level = LEVEL_LABELS[booking.skillLevel] || booking.skillLevel;

  const lines = [
    'Здравствуйте, Маргарита!',
    'Хочу записаться к вам на занятие:',
    `• Направление: ${discipline}`,
    `• Формат: ${format}`,
    `• Уровень: ${level}`,
    `• Имя: ${booking.fullName.trim()}`,
    `• Контакт для связи: ${booking.contactValue.trim()} (${booking.contactMethod})`,
  ];

  if (booking.preferredTime && booking.preferredTime.trim()) {
    lines.push(`• Удобное время / день: ${booking.preferredTime.trim()}`);
  }

  if (booking.message && booking.message.trim()) {
    lines.push(`• Пожелания: ${booking.message.trim()}`);
  }

  const encodedText = encodeURIComponent(lines.join('\n'));
  return `https://t.me/${baseUsername}?text=${encodedText}`;
}

export function formatUrlForCopy(slug = 'musichenko'): string {
  return `https://syncmusic.ru/${slug}/`;
}
