import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateBookingRequest,
  generateTelegramBookingUrl,
  DISCIPLINE_LABELS,
  BookingRequest,
} from './booking';

test('validates correct booking data with no errors', () => {
  const validData: BookingRequest = {
    fullName: 'Екатерина',
    contactMethod: 'telegram',
    contactValue: '@ekaterina_music',
    discipline: 'piano',
    format: 'studio',
    skillLevel: 'beginner',
    preferredTime: 'По вечерам после 19:00',
    message: 'Очень хочу сыграть любимую композицию',
  };

  const result = validateBookingRequest(validData);
  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
});

test('catches missing or invalid fields in booking request', () => {
  const invalidData: Partial<BookingRequest> = {
    fullName: ' ',
    contactMethod: 'phone',
    contactValue: '123',
    discipline: undefined,
  };

  const result = validateBookingRequest(invalidData);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.fullName, 'Should have fullName error');
  assert.ok(result.errors.contactValue, 'Should have contactValue error');
  assert.ok(result.errors.discipline, 'Should have discipline error');
  assert.ok(result.errors.format, 'Should have format error');
});

test('generates accurate pre-filled Telegram link', () => {
  const data: BookingRequest = {
    fullName: 'Дмитрий',
    contactMethod: 'telegram',
    contactValue: '@dmitry_dev',
    discipline: 'vocal',
    format: 'studio',
    skillLevel: 'intermediate',
    preferredTime: 'Суббота утро',
    message: 'Подготовка к караоке-вечеру',
  };

  const url = generateTelegramBookingUrl(data);
  assert.ok(url.startsWith('https://t.me/margaritamusichenko?text='));
  const decoded = decodeURIComponent(url.split('text=')[1]);
  assert.ok(decoded.includes('Маргарита'));
  assert.ok(decoded.includes(DISCIPLINE_LABELS.vocal));
  assert.ok(decoded.includes('Дмитрий'));
  assert.ok(decoded.includes('@dmitry_dev'));
  assert.ok(decoded.includes('Суббота утро'));
});
