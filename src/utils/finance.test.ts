import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateFinancialSummary,
  calculateSchoolStats,
  formatCurrency,
  formatPercent,
  exportTransactionsToCsv,
  FinancialTransaction,
} from './finance';

test('calculates financial summary correctly with income, expenses, profit margin, and monthly series', () => {
  const transactions: FinancialTransaction[] = [
    {
      id: '1',
      type: 'income',
      category: 'piano',
      amount: 4500,
      date: '2026-10-20',
      studentName: 'Анна',
      description: 'Урок фортепиано 60 мин',
      format: 'studio',
    },
    {
      id: '2',
      type: 'income',
      category: 'vocal',
      amount: 5000,
      date: '2026-11-21',
      studentName: 'Михаил',
      description: 'Урок вокала 60 мин',
      format: 'studio',
    },
    {
      id: '3',
      type: 'income',
      category: 'piano',
      amount: 4000,
      date: '2026-11-22',
      studentName: 'Елена',
      description: 'Онлайн фортепиано',
      format: 'online',
    },
    {
      id: '4',
      type: 'expense',
      category: 'piano_tuning',
      amount: 6000,
      date: '2026-11-22',
      description: 'Настройка рояля Steinway',
    },
  ];

  const summary = calculateFinancialSummary(transactions, 10000);

  assert.equal(summary.totalIncome, 13500);
  assert.equal(summary.totalExpenses, 6000);
  assert.equal(summary.netProfit, 7500);
  assert.equal(summary.averageCheck, 4500);
  assert.equal(summary.incomeByFormat.studio, 9500);
  assert.equal(summary.incomeByFormat.online, 4000);
  assert.equal(summary.incomeByDiscipline.piano, 8500);
  assert.equal(summary.incomeByDiscipline.vocal, 5000);
  assert.equal(summary.monthlyComparison.growthPercent, 35);
  assert.equal(summary.monthlySeries.length, 2);
  assert.equal(summary.monthlySeries[1].net, 3000);
});

test('formats currency and percentages properly for Russian locale', () => {
  const formatted = formatCurrency(485000);
  assert.ok(formatted.includes('485') && formatted.includes('₽'));

  const percentPositive = formatPercent(18.25);
  assert.equal(percentPositive, '+18.3%');

  const percentNegative = formatPercent(-5.4);
  assert.equal(percentNegative, '-5.4%');
});

test('calculates school parameters from bookings, student profiles, and lessons', () => {
  const bookings = [
    { status: 'pending', discipline: 'piano' },
    { status: 'confirmed', discipline: 'vocal' },
    { status: 'completed', discipline: 'combo' },
    { status: 'completed', discipline: 'piano' },
    { status: 'cancelled', discipline: 'piano' },
  ];

  const students = [
    { level: 'beginner', balanceLessons: 4 },
    { level: 'intermediate', balanceLessons: 2 },
    { level: 'kid', balanceLessons: 0 },
  ];

  const lessons = [
    { status: 'completed' },
    { status: 'confirmed' },
  ];

  const stats = calculateSchoolStats(bookings, students, lessons);
  assert.equal(stats.activeStudentsCount, 3);
  assert.equal(stats.prepaidLessonsTotal, 6);
  assert.equal(stats.totalLessonsCompleted, 3);
  assert.equal(stats.upcomingLessonsCount, 1);
  assert.equal(stats.conversionRatePercent, 75);
  assert.equal(stats.statusBreakdown.pending, 1);
  assert.equal(stats.levelBreakdown.beginner, 1);
  assert.equal(stats.levelBreakdown.kid, 1);
});

test('exports transactions to UTF-8 BOM CSV with escaped quotes', () => {
  const csv = exportTransactionsToCsv([
    {
      id: 't1',
      type: 'income',
      category: 'piano',
      amount: 4500,
      date: '2026-11-22',
      studentName: 'Анна "С."',
      description: 'Урок; пробный',
      format: 'studio',
    },
  ]);

  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"Анна ""С."""'));
  assert.ok(csv.includes('4500'));
});
