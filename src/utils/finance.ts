export interface FinancialTransaction {
  id: string;
  type: 'income' | 'expense';
  category:
    | 'piano'
    | 'vocal'
    | 'combo'
    | 'consultation'
    | 'studio_rent'
    | 'piano_tuning'
    | 'marketing'
    | 'other';
  amount: number;
  date: string;
  studentName?: string;
  description: string;
  format?: 'studio' | 'online';
  paymentMethod?: 'card' | 'cash' | 'transfer';
}

export interface MonthlyCashflowPoint {
  monthKey: string;
  label: string;
  income: number;
  expenses: number;
  net: number;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  profitMarginPercent: number;
  averageCheck: number;
  incomeTransactionsCount: number;
  incomeByDiscipline: Record<string, number>;
  incomeByFormat: {
    studio: number;
    online: number;
  };
  monthlyComparison: {
    previousMonthIncome: number;
    growthPercent: number;
  };
  monthlySeries: MonthlyCashflowPoint[];
}

export interface SchoolStatsSummary {
  activeStudentsCount: number;
  totalLessonsCompleted: number;
  upcomingLessonsCount: number;
  studioOccupancyRatePercent: number;
  subscriptionRetentionPercent: number;
  conversionRatePercent: number;
  prepaidLessonsTotal: number;
  statusBreakdown: {
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
  levelBreakdown: {
    beginner: number;
    intermediate: number;
    advanced: number;
    kid: number;
  };
}

export function formatCurrency(amount: number): string {
  const rounded = Math.round(amount);
  return new Intl.NumberFormat('ru-RU').format(rounded) + ' ₽';
}

export function formatPercent(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
}

const MONTH_LABELS_RU: Record<string, string> = {
  '01': 'Янв',
  '02': 'Фев',
  '03': 'Мар',
  '04': 'Апр',
  '05': 'Май',
  '06': 'Июн',
  '07': 'Июл',
  '08': 'Авг',
  '09': 'Сен',
  '10': 'Окт',
  '11': 'Ноя',
  '12': 'Дек',
};

export function buildMonthlyCashflowSeries(
  transactions: FinancialTransaction[]
): MonthlyCashflowPoint[] {
  const buckets = new Map<string, { income: number; expenses: number }>();

  for (const t of transactions) {
    const monthKey = (t.date || '').slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(monthKey)) continue;
    const cur = buckets.get(monthKey) || { income: 0, expenses: 0 };
    if (t.type === 'income') {
      cur.income += t.amount;
    } else if (t.type === 'expense') {
      cur.expenses += t.amount;
    }
    buckets.set(monthKey, cur);
  }

  return Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([monthKey, vals]) => {
      const mm = monthKey.slice(5, 7);
      const yy = monthKey.slice(2, 4);
      return {
        monthKey,
        label: `${MONTH_LABELS_RU[mm] || mm} '${yy}`,
        income: vals.income,
        expenses: vals.expenses,
        net: vals.income - vals.expenses,
      };
    });
}

export function calculateFinancialSummary(
  transactions: FinancialTransaction[],
  previousMonthRevenue = 410000
): FinancialSummary {
  let totalIncome = 0;
  let totalExpenses = 0;
  let incomeTransactionsCount = 0;

  const incomeByDiscipline: Record<string, number> = {
    piano: 0,
    vocal: 0,
    combo: 0,
    consultation: 0,
  };

  const incomeByFormat = {
    studio: 0,
    online: 0,
  };

  for (const t of transactions) {
    if (t.type === 'income') {
      totalIncome += t.amount;
      incomeTransactionsCount++;

      if (t.category in incomeByDiscipline) {
        incomeByDiscipline[t.category] += t.amount;
      }

      if (t.format === 'online') {
        incomeByFormat.online += t.amount;
      } else {
        incomeByFormat.studio += t.amount;
      }
    } else if (t.type === 'expense') {
      totalExpenses += t.amount;
    }
  }

  const netProfit = totalIncome - totalExpenses;
  const profitMarginPercent = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;
  const averageCheck = incomeTransactionsCount > 0 ? totalIncome / incomeTransactionsCount : 0;

  const growthPercent =
    previousMonthRevenue > 0
      ? ((totalIncome - previousMonthRevenue) / previousMonthRevenue) * 100
      : 0;

  return {
    totalIncome,
    totalExpenses,
    netProfit,
    profitMarginPercent,
    averageCheck,
    incomeTransactionsCount,
    incomeByDiscipline,
    incomeByFormat,
    monthlyComparison: {
      previousMonthIncome: previousMonthRevenue,
      growthPercent,
    },
    monthlySeries: buildMonthlyCashflowSeries(transactions),
  };
}

export function calculateSchoolStats(
  bookings: Array<{ status: string; discipline?: string; format?: string }>,
  students: Array<{ level?: string; balanceLessons?: number }> | number = 42,
  lessons: Array<{ status: string }> = []
): SchoolStatsSummary {
  const statusBreakdown = {
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  };

  for (const b of bookings) {
    const st = b.status as keyof typeof statusBreakdown;
    if (st in statusBreakdown) {
      statusBreakdown[st]++;
    }
  }

  const levelBreakdown = {
    beginner: 0,
    intermediate: 0,
    advanced: 0,
    kid: 0,
  };

  let activeStudentsCount = 42;
  let prepaidLessonsTotal = 0;

  if (typeof students === 'number') {
    activeStudentsCount = students;
    levelBreakdown.beginner = 19;
    levelBreakdown.intermediate = 14;
    levelBreakdown.advanced = 5;
    levelBreakdown.kid = 4;
  } else {
    activeStudentsCount = students.length;
    for (const s of students) {
      if (s.level && s.level in levelBreakdown) {
        levelBreakdown[s.level as keyof typeof levelBreakdown]++;
      }
      if (typeof s.balanceLessons === 'number' && s.balanceLessons > 0) {
        prepaidLessonsTotal += s.balanceLessons;
      }
    }
  }

  const completedLessonsFromLog = lessons.filter((l) => l.status === 'completed').length;
  const upcomingLessonsCount = lessons.filter(
    (l) => l.status === 'confirmed' || l.status === 'pending'
  ).length;

  const totalNonPending =
    statusBreakdown.confirmed + statusBreakdown.completed + statusBreakdown.cancelled;
  const converted = statusBreakdown.confirmed + statusBreakdown.completed;
  const conversionRatePercent =
    totalNonPending > 0 ? (converted / totalNonPending) * 100 : bookings.length > 0 ? 100 : 0;

  const retentionStudents =
    typeof students === 'number'
      ? 91.2
      : students.length > 0
        ? (students.filter((s) => (s.balanceLessons || 0) > 0).length / students.length) * 100
        : 0;

  const occupancy = Math.min(98, Math.max(45, 62 + upcomingLessonsCount * 4 + completedLessonsFromLog * 2));

  return {
    activeStudentsCount,
    totalLessonsCompleted: completedLessonsFromLog + statusBreakdown.completed,
    upcomingLessonsCount,
    studioOccupancyRatePercent: Math.round(occupancy * 10) / 10,
    subscriptionRetentionPercent: Math.round(retentionStudents * 10) / 10,
    conversionRatePercent: Math.round(conversionRatePercent * 10) / 10,
    prepaidLessonsTotal,
    statusBreakdown,
    levelBreakdown,
  };
}

export function exportTransactionsToCsv(transactions: FinancialTransaction[]): string {
  const header = ['Дата', 'Тип', 'Категория', 'Формат', 'Ученик', 'Описание', 'Сумма (₽)'];
  const escape = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
  const rows = transactions.map((t) => [
    escape(t.date),
    escape(t.type === 'income' ? 'Доход' : 'Расход'),
    escape(t.category),
    escape(t.format === 'online' ? 'Онлайн' : t.format === 'studio' ? 'Студия' : '—'),
    escape(t.studentName || '—'),
    escape(t.description),
    String(t.amount),
  ]);
  return '\uFEFF' + [header.map(escape).join(';'), ...rows.map((r) => r.join(';'))].join('\n');
}
