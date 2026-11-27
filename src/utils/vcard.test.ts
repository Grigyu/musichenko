import test from 'node:test';
import assert from 'node:assert/strict';
import { generateVCardString, ContactVCardData } from './vcard';

test('generates valid RFC 6350 formatted vCard string', () => {
  const contact: ContactVCardData = {
    firstName: 'Маргарита',
    lastName: 'Музыченко',
    organization: 'Студия музыки i Play Piano',
    title: 'Пианистка, педагог по фортепиано и вокалу',
    telegram: '@margaritamusichenko',
    url: 'https://syncmusic.ru/musichenko/',
    address: {
      street: 'Краснопресненская наб., 2/1',
      city: 'Москва',
      country: 'Россия',
    },
    note: 'Преподаватель фортепиано и вокала. Запись на занятия: t.me/margaritamusichenko',
  };

  const vcard = generateVCardString(contact);
  assert.ok(vcard.startsWith('BEGIN:VCARD'));
  assert.ok(vcard.endsWith('END:VCARD'));
  assert.ok(vcard.includes('FN:Маргарита Музыченко'));
  assert.ok(vcard.includes('ORG:Студия музыки i Play Piano'));
  assert.ok(vcard.includes('Краснопресненская наб., 2/1'));
  assert.ok(vcard.includes('https://syncmusic.ru/musichenko/'));
});
