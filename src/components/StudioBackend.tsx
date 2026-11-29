import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  LogIn,
  LogOut,
  Plus,
  Search,
  Server,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
  XCircle,
  BookOpen,
  Check,
  AlertCircle,
  Database,
} from 'lucide-react';
import {
  BookingRecord,
  DisciplineType,
  FinancialTransactionRecord,
  FormatType,
  LessonRecord,
  LessonStatus,
  SkillLevelType,
  StudentProfile,
  TransactionCategory,
} from '../firebase/types';
import {
  checkIsStudioAdmin,
  PRIMARY_ADMIN_EMAIL,
  signInWithGoogle,
  signOutUser,
  subscribeToAuthState,
} from '../firebase/authService';
import {
  createLessonRecord,
  createStudentProfile,
  createTransactionRecord,
  deleteBookingRecord,
  deleteLessonRecord,
  deleteStudentProfile,
  deleteTransactionRecord,
  seedStudioDemoData,
  subscribeToStudioData,
  updateBookingStatus,
  updateLessonRecord,
  updateStudentProfile,
} from '../firebase/studioService';
import {
  DEMO_BOOKINGS,
  DEMO_LESSONS,
  DEMO_STUDENTS,
  DEMO_TRANSACTIONS,
} from '../data/studioDemoData';
import {
  calculateFinancialSummary,
  calculateSchoolStats,
  exportTransactionsToCsv,
  FinancialTransaction,
  formatCurrency,
  formatPercent,
} from '../utils/finance';
import { DISCIPLINE_LABELS } from '../utils/booking';
import { HostingGuideModal } from './HostingGuideModal';

type WorkspaceTab = 'overview' | 'bookings' | 'students' | 'finance';

interface StudioBackendProps {
  initialTab?: WorkspaceTab;
  onExitWorkspace: () => void;
}

const DISCIPLINE_SHORT: Record<DisciplineType, string> = {
  piano: 'Фортепиано',
  vocal: 'Вокал',
  combo: 'Вокал + Рояль',
  consultation: 'Пробный урок',
};

const LEVEL_SHORT: Record<SkillLevelType, string> = {
  beginner: 'С нуля',
  intermediate: 'Продолжающий',
  advanced: 'Продвинутый',
  kid: 'Ребенок',
};

const CATEGORY_LABELS: Record<TransactionCategory, string> = {
  piano: 'Уроки фортепиано',
  vocal: 'Уроки вокала',
  combo: 'Вокал + Рояль',
  consultation: 'Пробные уроки',
  studio_rent: 'Аренда студии',
  piano_tuning: 'Настройка рояля',
  marketing: 'Маркетинг',
  other: 'Прочее',
};

const STATUS_STYLE: Record<LessonStatus, { label: string; badge: string }> = {
  pending: {
    label: 'Ожидает',
    badge: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  },
  confirmed: {
    label: 'Подтверждён',
    badge: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]',
  },
  completed: {
    label: 'Проведён',
    badge: 'bg-[#ECF8ED] text-[#008A05] border-[#CBE9CE]',
  },
  cancelled: {
    label: 'Отменён',
    badge: 'bg-[#FFF0F3] text-[#C13515] border-[#FFCCD5]',
  },
};

export const StudioBackend: React.FC<StudioBackendProps> = ({
  initialTab = 'overview',
  onExitWorkspace,
}) => {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  // Studio datasets (live Firestore when authenticated as admin; interactive Demo otherwise)
  const [bookings, setBookings] = useState<BookingRecord[]>(DEMO_BOOKINGS);
  const [students, setStudents] = useState<StudentProfile[]>(DEMO_STUDENTS);
  const [lessons, setLessons] = useState<LessonRecord[]>(DEMO_LESSONS);
  const [transactions, setTransactions] =
    useState<FinancialTransactionRecord[]>(DEMO_TRANSACTIONS);

  // Filters & search
  const [bookingFilter, setBookingFilter] = useState<'all' | LessonStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [txTypeFilter, setTxTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);
  const [showHostingGuide, setShowHostingGuide] = useState(false);

  // Forms / modals state
  const [showStudentForm, setShowStudentForm] = useState(false);
  const [newStudent, setNewStudent] = useState({
    fullName: '',
    telegram: '',
    phone: '',
    level: 'beginner' as SkillLevelType,
    preferredDiscipline: 'piano' as DisciplineType,
    preferredFormat: 'studio' as FormatType,
    lessonRate: 4500,
    balanceLessons: 4,
    notes: '',
  });

  const [showTxForm, setShowTxForm] = useState(false);
  const [newTx, setNewTx] = useState({
    type: 'income' as 'income' | 'expense',
    category: 'piano' as TransactionCategory,
    amount: 4500,
    date: new Date().toISOString().slice(0, 10),
    studentName: '',
    description: '',
    format: 'studio' as FormatType,
    paymentMethod: 'card' as 'card' | 'cash' | 'transfer',
  });

  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonHomeworkDraft, setLessonHomeworkDraft] = useState('');
  const [lessonNotesDraft, setLessonNotesDraft] = useState('');

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = subscribeToAuthState(async (u) => {
      setUser(u);
      const adminFlag = await checkIsStudioAdmin(u);
      setIsAdmin(adminFlag);
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  // Attach live Firestore listeners ONLY when authenticated admin
  useEffect(() => {
    if (!user || !isAdmin) {
      setBookings(DEMO_BOOKINGS);
      setStudents(DEMO_STUDENTS);
      setLessons(DEMO_LESSONS);
      setTransactions(DEMO_TRANSACTIONS);
      return;
    }

    setSyncError(null);
    const unsub = subscribeToStudioData({
      onBookings: (items) => setBookings(items),
      onStudents: (items) => setStudents(items),
      onLessons: (items) => setLessons(items),
      onTransactions: (items) => setTransactions(items),
      onError: (err) => setSyncError(err.message),
    });

    return unsub;
  }, [user, isAdmin]);

  const isLiveMode = Boolean(user && isAdmin);

  const normalizedTx: FinancialTransaction[] = useMemo(
    () =>
      transactions.map((t, idx) => ({
        id: t.id || `tx-${idx}`,
        type: t.type,
        category: t.category,
        amount: t.amount,
        date: t.date,
        studentName: t.studentName,
        description: t.description,
        format: t.format,
        paymentMethod: t.paymentMethod,
      })),
    [transactions]
  );

  const finance = useMemo(
    () => calculateFinancialSummary(normalizedTx, 112000),
    [normalizedTx]
  );

  const schoolStats = useMemo(
    () => calculateSchoolStats(bookings, students, lessons),
    [bookings, students, lessons]
  );

  const pendingBookings = useMemo(
    () => bookings.filter((b) => b.status === 'pending'),
    [bookings]
  );

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Не удалось войти через Google'
      );
    }
  };

  const handleSeedDatabase = async () => {
    if (!isLiveMode) return;
    setIsSeeding(true);
    try {
      await seedStudioDemoData(
        DEMO_STUDENTS.map(({ id: _id, ...rest }) => rest),
        DEMO_LESSONS.map(({ id: _id, ...rest }) => rest),
        DEMO_TRANSACTIONS.map(({ id: _id, ...rest }) => rest),
        DEMO_BOOKINGS.map(({ id: _id, ...rest }) => rest)
      );
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Ошибка загрузки стартовых данных');
    } finally {
      setIsSeeding(false);
    }
  };

  const handleUpdateBooking = async (booking: BookingRecord, status: LessonStatus) => {
    if (!booking.id) return;
    if (isLiveMode) {
      await updateBookingStatus(booking.id, status);
      if (status === 'confirmed') {
        await createLessonRecord({
          bookingId: booking.id,
          studentName: booking.studentName,
          discipline: booking.discipline,
          format: booking.format,
          lessonDate: new Date().toISOString().slice(0, 10),
          lessonTime: '19:00',
          durationMinutes: booking.discipline === 'combo' ? 75 : 60,
          price: booking.amount || 4500,
          isPaid: false,
          status: 'confirmed',
          teacherNotes: booking.preferredTime ? `Пожелание: ${booking.preferredTime}` : undefined,
          createdAt: new Date().toISOString(),
        });
      }
    } else {
      setBookings((prev) =>
        prev.map((b) => (b.id === booking.id ? { ...b, status } : b))
      );
      if (status === 'confirmed') {
        const createdLesson: LessonRecord = {
          id: `ls-${Date.now()}`,
          bookingId: booking.id,
          studentName: booking.studentName,
          discipline: booking.discipline,
          format: booking.format,
          lessonDate: new Date().toISOString().slice(0, 10),
          lessonTime: '19:00',
          durationMinutes: booking.discipline === 'combo' ? 75 : 60,
          price: booking.amount || 4500,
          isPaid: false,
          status: 'confirmed',
          createdAt: new Date().toISOString(),
        };
        setLessons((prev) => [createdLesson, ...prev]);
      }
    }
  };

  const handleDeleteBooking = async (bookingId?: string) => {
    if (!bookingId) return;
    if (isLiveMode) {
      await deleteBookingRecord(bookingId);
    } else {
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    }
  };

  const handleCompleteAndPayLesson = async (lesson: LessonRecord) => {
    if (!lesson.id) return;
    const price = lesson.price || 4500;
    const txPayload: Omit<FinancialTransactionRecord, 'id'> = {
      type: 'income',
      category: lesson.discipline,
      amount: price,
      date: lesson.lessonDate || new Date().toISOString().slice(0, 10),
      studentName: lesson.studentName,
      lessonId: lesson.id,
      description: `Оплата урока: ${DISCIPLINE_SHORT[lesson.discipline]}`,
      format: lesson.format,
      paymentMethod: 'transfer',
      createdAt: new Date().toISOString(),
    };

    if (isLiveMode) {
      await updateLessonRecord(lesson.id, { status: 'completed', isPaid: true });
      if (!lesson.isPaid) {
        await createTransactionRecord(txPayload);
      }
    } else {
      setLessons((prev) =>
        prev.map((l) =>
          l.id === lesson.id ? { ...l, status: 'completed', isPaid: true } : l
        )
      );
      if (!lesson.isPaid) {
        setTransactions((prev) => [
          { id: `tx-${Date.now()}`, ...txPayload },
          ...prev,
        ]);
      }
    }
  };

  const handleSaveLessonNotes = async (lessonId: string) => {
    if (isLiveMode) {
      await updateLessonRecord(lessonId, {
        homework: lessonHomeworkDraft,
        teacherNotes: lessonNotesDraft,
      });
    } else {
      setLessons((prev) =>
        prev.map((l) =>
          l.id === lessonId
            ? { ...l, homework: lessonHomeworkDraft, teacherNotes: lessonNotesDraft }
            : l
        )
      );
    }
    setEditingLessonId(null);
  };

  const handleAdjustStudentBalance = async (student: StudentProfile, delta: number) => {
    if (!student.id) return;
    const nextBalance = Math.max(-10, (student.balanceLessons || 0) + delta);
    if (isLiveMode) {
      await updateStudentProfile(student.id, { balanceLessons: nextBalance });
    } else {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === student.id ? { ...s, balanceLessons: nextBalance } : s
        )
      );
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newStudent.fullName.trim().length < 2) return;
    const payload: Omit<StudentProfile, 'id'> = {
      ...newStudent,
      fullName: newStudent.fullName.trim(),
      telegram: newStudent.telegram.trim() || undefined,
      phone: newStudent.phone.trim() || undefined,
      notes: newStudent.notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    if (isLiveMode) {
      await createStudentProfile(payload);
    } else {
      setStudents((prev) => [{ id: `st-${Date.now()}`, ...payload }, ...prev]);
    }
    setNewStudent({
      fullName: '',
      telegram: '',
      phone: '',
      level: 'beginner',
      preferredDiscipline: 'piano',
      preferredFormat: 'studio',
      lessonRate: 4500,
      balanceLessons: 4,
      notes: '',
    });
    setShowStudentForm(false);
  };

  const handleCreateTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTx.description.trim() || newTx.amount <= 0) return;
    const payload: Omit<FinancialTransactionRecord, 'id'> = {
      ...newTx,
      description: newTx.description.trim(),
      studentName: newTx.studentName.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    if (isLiveMode) {
      await createTransactionRecord(payload);
    } else {
      setTransactions((prev) => [{ id: `tx-${Date.now()}`, ...payload }, ...prev]);
    }

    setNewTx({
      type: 'income',
      category: 'piano',
      amount: 4500,
      date: new Date().toISOString().slice(0, 10),
      studentName: '',
      description: '',
      format: 'studio',
      paymentMethod: 'card',
    });
    setShowTxForm(false);
  };

  const handleDownloadCsv = () => {
    const csv = exportTransactionsToCsv(normalizedTx);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `iplaypiano-finance-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (bookingFilter !== 'all' && b.status !== bookingFilter) return false;
      if (!q) return true;
      return (
        b.studentName.toLowerCase().includes(q) ||
        b.contactValue.toLowerCase().includes(q) ||
        (b.notes || '').toLowerCase().includes(q)
      );
    });
  }, [bookings, bookingFilter, searchQuery]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        (s.telegram || '').toLowerCase().includes(q) ||
        (s.phone || '').toLowerCase().includes(q)
    );
  }, [students, searchQuery]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return normalizedTx.filter((t) => {
      if (txTypeFilter !== 'all' && t.type !== txTypeFilter) return false;
      if (!q) return true;
      return (
        t.description.toLowerCase().includes(q) ||
        (t.studentName || '').toLowerCase().includes(q)
      );
    });
  }, [normalizedTx, txTypeFilter, searchQuery]);

  const maxChartValue = Math.max(
    1,
    ...finance.monthlySeries.flatMap((m) => [m.income, m.expenses])
  );

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] flex flex-col">
      {/* Airbnb Host Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EBEBEB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onExitWorkspace}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#DDDDDD] hover:border-[#222222] text-xs font-semibold text-[#222222] transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>На сайт</span>
            </button>
            <span className="hidden xl:inline text-sm font-bold text-[#222222] whitespace-nowrap">
              Кабинет i Play Piano
            </span>
          </div>

          {/* Airbnb Underlined Host Tabs */}
          <nav className="hidden lg:flex items-center gap-6 h-full">
            {(
              [
                { id: 'overview', label: 'Обзор' },
                { id: 'bookings', label: `Заявки и уроки (${bookings.length})` },
                { id: 'students', label: `Ученики (${students.length})` },
                { id: 'finance', label: 'Финансы' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`h-full inline-flex items-center text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#222222] text-[#222222]'
                      : 'border-transparent text-[#6A6A6A] hover:text-[#222222]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right Auth / Utility Zone */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowHostingGuide(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#DDDDDD] hover:border-[#222222] text-xs font-semibold text-[#222222] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Server className="w-3.5 h-3.5 text-[#FF385C]" />
              <span>sweb.ru</span>
            </button>

            {authLoading ? (
              <span className="text-xs text-[#6A6A6A]">Проверка...</span>
            ) : user ? (
              <div className="flex items-center gap-2">
                <span className="hidden xl:inline text-xs font-medium text-[#6A6A6A] max-w-[150px] truncate">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F7F7F7] hover:bg-[#EBEBEB] text-xs font-semibold text-[#222222] whitespace-nowrap cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Выйти</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Войти (Google)</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Tab Bar */}
        <div className="lg:hidden border-t border-[#EBEBEB] px-4 py-2 flex items-center gap-2 overflow-x-auto bg-white">
          {(
            [
              { id: 'overview', label: 'Обзор' },
              { id: 'bookings', label: 'Заявки и уроки' },
              { id: 'students', label: 'Ученики' },
              { id: 'finance', label: 'Финансы' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#222222] text-white'
                  : 'bg-[#F7F7F7] text-[#6A6A6A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Live Sync vs Demo Banner */}
        {!isLiveMode ? (
          <div className="bg-white border border-[#DDDDDD] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FFF0F3] text-[#FF385C] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-[#222222]">
                  Интерактивный демо-режим рабочей панели
                </div>
                <p className="text-xs text-[#6A6A6A] mt-0.5">
                  {user && !isAdmin
                    ? `Вы вошли как ${user.email}, но права администратора настроены для ${PRIMARY_ADMIN_EMAIL}.`
                    : `Войдите через Google (${PRIMARY_ADMIN_EMAIL}), чтобы синхронизироваться с реальной базой Firestore.`}
                </p>
                {authError && (
                  <p className="text-xs text-[#C13515] mt-1">{authError}</p>
                )}
              </div>
            </div>
            {!user && (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="px-4 py-2.5 rounded-xl bg-[#222222] hover:bg-black text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Подключить живую базу Firestore
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white border border-[#CBE9CE] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-[#008A05] font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Подключено к живой базе Firestore (обновление в реальном времени)</span>
            </div>
            {bookings.length === 0 && students.length === 0 && transactions.length === 0 && (
              <button
                type="button"
                onClick={handleSeedDatabase}
                disabled={isSeeding}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#222222] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{isSeeding ? 'Загрузка...' : 'Загрузить стартовые данные'}</span>
              </button>
            )}
          </div>
        )}

        {syncError && (
          <div className="bg-[#FFF0F3] border border-[#FFCCD5] rounded-2xl p-4 flex items-center gap-2.5 text-xs text-[#C13515]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Ошибка синхронизации: {syncError}</span>
          </div>
        )}

        {/* TAB 1: OVERVIEW & TODAY */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* 4 Key Studio KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#DDDDDD] rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#6A6A6A] mb-2">
                  <span>Чистая прибыль</span>
                  <Wallet className="w-4 h-4 text-[#FF385C]" />
                </div>
                <div className="text-2xl font-bold text-[#222222] font-mono-num">
                  {formatCurrency(finance.netProfit)}
                </div>
                <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#008A05]">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span className="font-mono-num">
                    Рентабельность {finance.profitMarginPercent.toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="bg-white border border-[#DDDDDD] rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#6A6A6A] mb-2">
                  <span>Валовая выручка</span>
                  <TrendingUp className="w-4 h-4 text-[#008A05]" />
                </div>
                <div className="text-2xl font-bold text-[#222222] font-mono-num">
                  {formatCurrency(finance.totalIncome)}
                </div>
                <div
                  className={`mt-2 inline-flex items-center gap-1 text-xs font-semibold ${
                    finance.monthlyComparison.growthPercent >= 0
                      ? 'text-[#008A05]'
                      : 'text-[#C13515]'
                  }`}
                >
                  {finance.monthlyComparison.growthPercent >= 0 ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  <span className="font-mono-num">
                    {formatPercent(finance.monthlyComparison.growthPercent)} к прошлому месяцу
                  </span>
                </div>
              </div>

              <div className="bg-white border border-[#DDDDDD] rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#6A6A6A] mb-2">
                  <span>Активные ученики</span>
                  <Users className="w-4 h-4 text-[#222222]" />
                </div>
                <div className="text-2xl font-bold text-[#222222] font-mono-num">
                  {schoolStats.activeStudentsCount}
                </div>
                <div className="mt-2 text-xs text-[#6A6A6A] font-mono-num">
                  Предоплачено уроков: <strong className="text-[#222222]">{schoolStats.prepaidLessonsTotal}</strong>
                </div>
              </div>

              <div className="bg-white border border-[#DDDDDD] rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#6A6A6A] mb-2">
                  <span>Загрузка и конверсия</span>
                  <CalendarCheck className="w-4 h-4 text-[#008A05]" />
                </div>
                <div className="text-2xl font-bold text-[#222222] font-mono-num">
                  {schoolStats.studioOccupancyRatePercent}%
                </div>
                <div className="mt-2 text-xs text-[#6A6A6A] font-mono-num">
                  Конверсия заявок: <strong className="text-[#222222]">{schoolStats.conversionRatePercent}%</strong>
                </div>
              </div>
            </div>

            {/* Chart + Pending Bookings Split */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Interactive Cashflow SVG Bar Chart */}
              <div className="lg:col-span-2 bg-white border border-[#DDDDDD] rounded-2xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div>
                    <h3 className="text-base font-bold text-[#222222]">
                      Динамика выручки и расходов студии
                    </h3>
                    <p className="text-xs text-[#6A6A6A]">
                      Наведите на столбец месяца для детализации прибыли
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#222222]" />
                      Выручка
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#FF385C]" />
                      Расходы
                    </span>
                  </div>
                </div>

                {finance.monthlySeries.length === 0 ? (
                  <div className="h-52 flex items-center justify-center text-sm text-[#6A6A6A]">
                    Добавьте финансовые операции для построения графика
                  </div>
                ) : (
                  <div className="relative">
                    <div className="h-56 flex items-end justify-between gap-3 pt-6 pb-2 border-b border-[#EBEBEB]">
                      {finance.monthlySeries.map((pt, idx) => {
                        const incPct = Math.max(8, Math.round((pt.income / maxChartValue) * 100));
                        const expPct = Math.max(4, Math.round((pt.expenses / maxChartValue) * 100));
                        const isHovered = hoveredMonthIdx === idx;
                        return (
                          <div
                            key={pt.monthKey}
                            onMouseEnter={() => setHoveredMonthIdx(idx)}
                            onMouseLeave={() => setHoveredMonthIdx(null)}
                            className="flex-1 h-full flex flex-col items-center justify-end gap-2 relative cursor-pointer"
                          >
                            {isHovered && (
                              <div className="absolute -top-2 z-20 bg-[#222222] text-white text-[11px] px-2.5 py-1.5 rounded-lg shadow-lg whitespace-nowrap font-mono-num">
                                <div>+{formatCurrency(pt.income)}</div>
                                <div className="text-[#FF8DA1]">−{formatCurrency(pt.expenses)}</div>
                                <div className="border-t border-white/20 mt-0.5 pt-0.5 font-bold">
                                  Итог: {formatCurrency(pt.net)}
                                </div>
                              </div>
                            )}
                            <div className="w-full max-w-[56px] h-[82%] flex items-end justify-center gap-1.5">
                              <div
                                className={`w-1/2 rounded-t-md transition-all duration-200 ${
                                  isHovered ? 'bg-black' : 'bg-[#222222]'
                                }`}
                                style={{ height: `${incPct}%` }}
                              />
                              <div
                                className={`w-1/2 rounded-t-md transition-all duration-200 ${
                                  isHovered ? 'bg-[#E00B41]' : 'bg-[#FF385C]'
                                }`}
                                style={{ height: `${expPct}%` }}
                              />
                            </div>
                            <span className="text-xs font-medium text-[#6A6A6A]">
                              {pt.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Discipline Mix & Studio vs Online Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6 pt-5 border-t border-[#EBEBEB]">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#6A6A6A] mb-3">
                      Выручка по направлениям
                    </div>
                    <div className="space-y-2.5">
                      {(['piano', 'vocal', 'combo', 'consultation'] as DisciplineType[]).map(
                        (disc) => {
                          const val = finance.incomeByDiscipline[disc] || 0;
                          const pct =
                            finance.totalIncome > 0
                              ? Math.round((val / finance.totalIncome) * 100)
                              : 0;
                          return (
                            <div key={disc} className="text-xs">
                              <div className="flex justify-between mb-1">
                                <span className="font-medium text-[#222222]">
                                  {DISCIPLINE_SHORT[disc]}
                                </span>
                                <span className="font-mono-num text-[#6A6A6A]">
                                  {formatCurrency(val)} ({pct}%)
                                </span>
                              </div>
                              <div className="h-1.5 rounded-full bg-[#EBEBEB] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#222222]"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#6A6A6A] mb-3">
                      Форматы и уровень учеников
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 mb-3">
                      <div className="p-3 rounded-xl bg-[#F7F7F7] border border-[#EBEBEB]">
                        <div className="text-[11px] text-[#6A6A6A]">Студия (МСК)</div>
                        <div className="text-sm font-bold text-[#222222] font-mono-num mt-0.5">
                          {formatCurrency(finance.incomeByFormat.studio)}
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-[#F7F7F7] border border-[#EBEBEB]">
                        <div className="text-[11px] text-[#6A6A6A]">Онлайн</div>
                        <div className="text-sm font-bold text-[#222222] font-mono-num mt-0.5">
                          {formatCurrency(finance.incomeByFormat.online)}
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-[#6A6A6A] flex flex-wrap gap-x-3 gap-y-1">
                      <span>С нуля: <strong className="text-[#222222] font-mono-num">{schoolStats.levelBreakdown.beginner}</strong></span>
                      <span>Средний: <strong className="text-[#222222] font-mono-num">{schoolStats.levelBreakdown.intermediate}</strong></span>
                      <span>Профи: <strong className="text-[#222222] font-mono-num">{schoolStats.levelBreakdown.advanced}</strong></span>
                      <span>Дети: <strong className="text-[#222222] font-mono-num">{schoolStats.levelBreakdown.kid}</strong></span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Airbnb Host Action Queue: Pending Bookings */}
              <div className="bg-white border border-[#DDDDDD] rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-[#222222]">
                      Требуют ответа ({pendingBookings.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('bookings')}
                      className="text-xs font-semibold text-[#FF385C] hover:underline cursor-pointer"
                    >
                      Все заявки
                    </button>
                  </div>

                  {pendingBookings.length === 0 ? (
                    <div className="py-10 text-center text-sm text-[#6A6A6A]">
                      Все новые заявки обработаны
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {pendingBookings.slice(0, 4).map((b) => (
                        <div
                          key={b.id}
                          className="p-4 rounded-xl bg-[#F7F7F7] border border-[#EBEBEB] space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-bold text-[#222222]">
                                {b.studentName}
                              </div>
                              <div className="text-xs text-[#6A6A6A]">
                                {DISCIPLINE_SHORT[b.discipline]} ·{' '}
                                {b.format === 'studio' ? 'Студия' : 'Онлайн'}
                              </div>
                            </div>
                            <span className="text-xs font-mono-num font-bold text-[#222222]">
                              {formatCurrency(b.amount || 4500)}
                            </span>
                          </div>

                          {b.preferredTime && (
                            <div className="text-xs text-[#484848] flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-[#6A6A6A] shrink-0" />
                              <span>{b.preferredTime}</span>
                            </div>
                          )}

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => handleUpdateBooking(b, 'confirmed')}
                              className="flex-1 py-2 px-3 rounded-lg bg-[#222222] hover:bg-black text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              Подтвердить
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateBooking(b, 'cancelled')}
                              className="py-2 px-3 rounded-lg bg-white border border-[#DDDDDD] hover:border-[#C13515] text-xs font-semibold text-[#6A6A6A] hover:text-[#C13515] transition-colors cursor-pointer"
                            >
                              Отклонить
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-[#EBEBEB] flex items-center justify-between text-xs text-[#6A6A6A]">
                  <span>Средний чек</span>
                  <span className="font-mono-num font-bold text-[#222222]">
                    {formatCurrency(finance.averageCheck)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BOOKINGS & LESSONS SCHEDULE */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            {/* Search & Status Filters */}
            <div className="bg-white border border-[#DDDDDD] rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-2 overflow-x-auto">
                {(
                  [
                    { id: 'all', label: 'Все заявки' },
                    { id: 'pending', label: 'Ожидают' },
                    { id: 'confirmed', label: 'Подтверждены' },
                    { id: 'completed', label: 'Проведены' },
                    { id: 'cancelled', label: 'Отменены' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setBookingFilter(st.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border ${
                      bookingFilter === st.id
                        ? 'bg-[#222222] text-white border-[#222222]'
                        : 'bg-white text-[#6A6A6A] border-[#DDDDDD] hover:border-[#222222]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-[#6A6A6A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск по имени или контакту..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DDDDDD] text-xs focus:outline-none focus:border-[#222222]"
                />
              </div>
            </div>

            {/* Bookings List */}
            <div className="bg-white border border-[#DDDDDD] rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
                <h3 className="text-base font-bold text-[#222222]">
                  Журнал входящих заявок ({filteredBookings.length})
                </h3>
              </div>
              <div className="divide-y divide-[#EBEBEB]">
                {filteredBookings.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#6A6A6A]">
                    Заявок по выбранному фильтру пока нет
                  </div>
                ) : (
                  filteredBookings.map((b) => {
                    const st = STATUS_STYLE[b.status];
                    return (
                      <div
                        key={b.id}
                        className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#FAFAFA]"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-sm font-bold text-[#222222]">
                              {b.studentName}
                            </span>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${st.badge}`}
                            >
                              {st.label}
                            </span>
                            <span className="text-xs font-mono-num font-semibold text-[#222222]">
                              {formatCurrency(b.amount || 4500)}
                            </span>
                          </div>
                          <div className="text-xs text-[#6A6A6A]">
                            {DISCIPLINE_LABELS[b.discipline]} ·{' '}
                            {b.format === 'studio' ? 'Студия (МСК)' : 'Онлайн'} ·{' '}
                            <strong className="text-[#222222]">{b.contactValue}</strong> (
                            {b.contactMethod})
                          </div>
                          {(b.preferredTime || b.notes) && (
                            <p className="text-xs text-[#484848]">
                              {b.preferredTime ? `Время: ${b.preferredTime}. ` : ''}
                              {b.notes || ''}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {b.contactMethod === 'telegram' && (
                            <a
                              href={`https://t.me/${b.contactValue.replace('@', '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DDDDDD] hover:border-[#222222] text-xs font-semibold text-[#222222]"
                            >
                              <span>Telegram</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {b.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateBooking(b, 'confirmed')}
                              className="px-3 py-1.5 rounded-lg bg-[#222222] hover:bg-black text-white text-xs font-semibold cursor-pointer"
                            >
                              Подтвердить + Урок
                            </button>
                          )}
                          {b.status === 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateBooking(b, 'completed')}
                              className="px-3 py-1.5 rounded-lg bg-[#008A05] text-white text-xs font-semibold cursor-pointer"
                            >
                              Отметить проведённым
                            </button>
                          )}
                          {b.status !== 'cancelled' && b.status !== 'completed' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateBooking(b, 'cancelled')}
                              className="p-1.5 rounded-lg border border-[#DDDDDD] hover:border-[#C13515] text-[#6A6A6A] hover:text-[#C13515] cursor-pointer"
                              title="Отменить"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteBooking(b.id)}
                            className="p-1.5 rounded-lg border border-[#DDDDDD] hover:border-[#C13515] text-[#6A6A6A] hover:text-[#C13515] cursor-pointer"
                            title="Удалить заявку"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Scheduled Lessons & Homework Log */}
            <div className="bg-white border border-[#DDDDDD] rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#222222]">
                    Расписание уроков и домашние задания ({lessons.length})
                  </h3>
                  <p className="text-xs text-[#6A6A6A]">
                    Отмечайте проведение занятия — оплата автоматически отразится в финансовой кассе
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#EBEBEB]">
                {lessons.map((lesson) => {
                  const st = STATUS_STYLE[lesson.status];
                  const isEditing = editingLessonId === lesson.id;
                  return (
                    <div key={lesson.id} className="p-5 space-y-3">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-sm font-bold text-[#222222]">
                              {lesson.studentName}
                            </span>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${st.badge}`}
                            >
                              {st.label}
                            </span>
                            <span className="text-xs font-mono-num text-[#6A6A6A]">
                              {lesson.lessonDate} {lesson.lessonTime || ''} ·{' '}
                              {lesson.durationMinutes} мин
                            </span>
                            <span
                              className={`text-xs font-semibold ${
                                lesson.isPaid ? 'text-[#008A05]' : 'text-[#B45309]'
                              }`}
                            >
                              {lesson.isPaid
                                ? `Оплачено (${formatCurrency(lesson.price || 4500)})`
                                : `Ожидает оплаты (${formatCurrency(lesson.price || 4500)})`}
                            </span>
                          </div>
                          {!isEditing && (lesson.homework || lesson.teacherNotes) && (
                            <div className="text-xs text-[#484848] flex items-start gap-1.5 pt-1">
                              <BookOpen className="w-3.5 h-3.5 text-[#FF385C] shrink-0 mt-0.5" />
                              <span>
                                {lesson.homework || ''}
                                {lesson.homework && lesson.teacherNotes ? ' · ' : ''}
                                {lesson.teacherNotes || ''}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {lesson.status !== 'completed' && (
                            <button
                              type="button"
                              onClick={() => handleCompleteAndPayLesson(lesson)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#008A05] hover:bg-[#007304] text-white text-xs font-semibold cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Провести и зачислить оплату</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditing) {
                                setEditingLessonId(null);
                              } else {
                                setEditingLessonId(lesson.id || null);
                                setLessonHomeworkDraft(lesson.homework || '');
                                setLessonNotesDraft(lesson.teacherNotes || '');
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg border border-[#DDDDDD] hover:border-[#222222] text-xs font-semibold text-[#222222] cursor-pointer"
                          >
                            {isEditing ? 'Отмена' : 'Заметки / ДЗ'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (!lesson.id) return;
                              if (isLiveMode) {
                                deleteLessonRecord(lesson.id);
                              } else {
                                setLessons((prev) => prev.filter((l) => l.id !== lesson.id));
                              }
                            }}
                            className="p-1.5 rounded-lg border border-[#DDDDDD] hover:border-[#C13515] text-[#6A6A6A] hover:text-[#C13515] cursor-pointer"
                            title="Удалить урок"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {isEditing && lesson.id && (
                        <div className="p-4 rounded-xl bg-[#F7F7F7] border border-[#DDDDDD] grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-[#222222] mb-1">
                              Домашнее задание
                            </label>
                            <input
                              type="text"
                              value={lessonHomeworkDraft}
                              onChange={(e) => setLessonHomeworkDraft(e.target.value)}
                              className="w-full px-3 py-2 rounded-lg border border-[#B0B0B0] bg-white text-xs"
                              placeholder="Произведение, такты, упражнения..."
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-[#222222] mb-1">
                              Заметка педагога
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={lessonNotesDraft}
                                onChange={(e) => setLessonNotesDraft(e.target.value)}
                                className="flex-1 px-3 py-2 rounded-lg border border-[#B0B0B0] bg-white text-xs"
                                placeholder="Динамика, посадка, тембр..."
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveLessonNotes(lesson.id!)}
                                className="px-4 py-2 rounded-lg bg-[#222222] text-white text-xs font-semibold cursor-pointer"
                              >
                                Сохранить
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: STUDENTS CRM */}
        {activeTab === 'students' && (
          <div className="space-y-6">
            <div className="bg-white border border-[#DDDDDD] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#6A6A6A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск ученика по имени, телефону или Telegram..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DDDDDD] text-xs focus:outline-none focus:border-[#222222]"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowStudentForm((prev) => !prev)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить ученика</span>
              </button>
            </div>

            {showStudentForm && (
              <form
                onSubmit={handleCreateStudent}
                className="bg-white border border-[#DDDDDD] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Имя и фамилия *
                  </label>
                  <input
                    type="text"
                    required
                    value={newStudent.fullName}
                    onChange={(e) =>
                      setNewStudent({ ...newStudent, fullName: e.target.value })
                    }
                    placeholder="Иван Петров"
                    className="w-full px-3 py-2 rounded-xl border border-[#B0B0B0] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Telegram
                  </label>
                  <input
                    type="text"
                    value={newStudent.telegram}
                    onChange={(e) =>
                      setNewStudent({ ...newStudent, telegram: e.target.value })
                    }
                    placeholder="@username"
                    className="w-full px-3 py-2 rounded-xl border border-[#B0B0B0] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Направление
                  </label>
                  <select
                    value={newStudent.preferredDiscipline}
                    onChange={(e) =>
                      setNewStudent({
                        ...newStudent,
                        preferredDiscipline: e.target.value as DisciplineType,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#B0B0B0] text-xs bg-white"
                  >
                    <option value="piano">Фортепиано</option>
                    <option value="vocal">Вокал</option>
                    <option value="combo">Вокал + Рояль</option>
                    <option value="consultation">Консультация</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Уровень и абонемент
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={newStudent.level}
                      onChange={(e) =>
                        setNewStudent({
                          ...newStudent,
                          level: e.target.value as SkillLevelType,
                        })
                      }
                      className="px-2 py-2 rounded-xl border border-[#B0B0B0] text-xs bg-white"
                    >
                      <option value="beginner">С нуля</option>
                      <option value="intermediate">Средний</option>
                      <option value="advanced">Профи</option>
                      <option value="kid">Ребенок</option>
                    </select>
                    <input
                      type="number"
                      value={newStudent.balanceLessons}
                      onChange={(e) =>
                        setNewStudent({
                          ...newStudent,
                          balanceLessons: Number(e.target.value),
                        })
                      }
                      className="px-2 py-2 rounded-xl border border-[#B0B0B0] text-xs font-mono-num"
                      placeholder="Уроков"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <input
                    type="text"
                    value={newStudent.notes}
                    onChange={(e) =>
                      setNewStudent({ ...newStudent, notes: e.target.value })
                    }
                    placeholder="Репертуар, цели и особенности..."
                    className="w-full px-3 py-2 rounded-xl border border-[#B0B0B0] text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowStudentForm(false)}
                    className="px-4 py-2 rounded-xl border border-[#DDDDDD] text-xs font-semibold cursor-pointer"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#222222] text-white text-xs font-semibold cursor-pointer"
                  >
                    Создать профиль
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredStudents.map((st) => {
                const balance = st.balanceLessons ?? 0;
                return (
                  <div
                    key={st.id}
                    className="bg-white border border-[#DDDDDD] rounded-2xl p-5 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-base font-bold text-[#222222]">
                            {st.fullName}
                          </h4>
                          <div className="text-xs text-[#6A6A6A] mt-0.5">
                            {DISCIPLINE_SHORT[st.preferredDiscipline]} ·{' '}
                            {LEVEL_SHORT[st.level]} ·{' '}
                            {st.preferredFormat === 'studio' ? 'Студия' : 'Онлайн'}
                          </div>
                        </div>
                        <span className="text-xs font-mono-num font-bold text-[#222222]">
                          {formatCurrency(st.lessonRate || 4500)}
                        </span>
                      </div>

                      <div className="mt-3 text-xs text-[#484848] space-y-1">
                        {st.telegram && <div>Telegram: {st.telegram}</div>}
                        {st.phone && <div>Телефон: {st.phone}</div>}
                        {st.notes && (
                          <p className="text-[#6A6A6A] pt-1 leading-relaxed">
                            {st.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#EBEBEB] flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] text-[#6A6A6A]">Баланс уроков</div>
                        <div
                          className={`text-sm font-bold font-mono-num ${
                            balance <= 0 ? 'text-[#C13515]' : 'text-[#008A05]'
                          }`}
                        >
                          {balance} ур.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAdjustStudentBalance(st, -1)}
                          className="w-8 h-8 rounded-lg border border-[#DDDDDD] hover:border-[#222222] text-sm font-bold text-[#222222] cursor-pointer"
                          title="Списать 1 занятие"
                        >
                          −1
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustStudentBalance(st, 1)}
                          className="w-8 h-8 rounded-lg border border-[#DDDDDD] hover:border-[#222222] text-sm font-bold text-[#222222] cursor-pointer"
                          title="Добавить 1 занятие"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!st.id) return;
                            if (isLiveMode) {
                              deleteStudentProfile(st.id);
                            } else {
                              setStudents((prev) => prev.filter((x) => x.id !== st.id));
                            }
                          }}
                          className="w-8 h-8 rounded-lg border border-[#DDDDDD] hover:border-[#C13515] text-[#6A6A6A] hover:text-[#C13515] flex items-center justify-center cursor-pointer"
                          title="Удалить профиль"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: FINANCE & CASHFLOW LEDGER */}
        {activeTab === 'finance' && (
          <div className="space-y-6">
            {/* Top Finance Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-[#DDDDDD] rounded-2xl p-5">
                <div className="text-xs font-semibold text-[#6A6A6A]">
                  Всего поступлений
                </div>
                <div className="text-2xl font-bold text-[#008A05] font-mono-num mt-1">
                  +{formatCurrency(finance.totalIncome)}
                </div>
              </div>
              <div className="bg-white border border-[#DDDDDD] rounded-2xl p-5">
                <div className="text-xs font-semibold text-[#6A6A6A]">
                  Расходы на студию и рекламу
                </div>
                <div className="text-2xl font-bold text-[#C13515] font-mono-num mt-1">
                  −{formatCurrency(finance.totalExpenses)}
                </div>
              </div>
              <div className="bg-white border border-[#DDDDDD] rounded-2xl p-5">
                <div className="text-xs font-semibold text-[#6A6A6A]">
                  Чистый результат (EBITDA)
                </div>
                <div className="text-2xl font-bold text-[#222222] font-mono-num mt-1">
                  {formatCurrency(finance.netProfit)}
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="bg-white border border-[#DDDDDD] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(
                  [
                    { id: 'all', label: 'Все операции' },
                    { id: 'income', label: 'Доходы' },
                    { id: 'expense', label: 'Расходы' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTxTypeFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                      txTypeFilter === f.id
                        ? 'bg-[#222222] text-white border-[#222222]'
                        : 'bg-white text-[#6A6A6A] border-[#DDDDDD]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DDDDDD] hover:border-[#222222] text-xs font-semibold text-[#222222] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Экспорт CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTxForm((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Добавить операцию</span>
                </button>
              </div>
            </div>

            {showTxForm && (
              <form
                onSubmit={handleCreateTransaction}
                className="bg-white border border-[#DDDDDD] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Тип операции
                  </label>
                  <select
                    value={newTx.type}
                    onChange={(e) =>
                      setNewTx({
                        ...newTx,
                        type: e.target.value as 'income' | 'expense',
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#B0B0B0] text-xs bg-white"
                  >
                    <option value="income">Доход (поступление)</option>
                    <option value="expense">Расход (затраты)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Категория
                  </label>
                  <select
                    value={newTx.category}
                    onChange={(e) =>
                      setNewTx({
                        ...newTx,
                        category: e.target.value as TransactionCategory,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#B0B0B0] text-xs bg-white"
                  >
                    {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => (
                      <option key={k} value={k}>
                        {lbl}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Сумма (₽) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newTx.amount}
                    onChange={(e) =>
                      setNewTx({ ...newTx, amount: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#B0B0B0] text-xs font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Дата
                  </label>
                  <input
                    type="date"
                    value={newTx.date}
                    onChange={(e) => setNewTx({ ...newTx, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#B0B0B0] text-xs font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Ученик / Контрагент
                  </label>
                  <input
                    type="text"
                    value={newTx.studentName}
                    onChange={(e) =>
                      setNewTx({ ...newTx, studentName: e.target.value })
                    }
                    placeholder="Необязательно"
                    className="w-full px-3 py-2 rounded-xl border border-[#B0B0B0] text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#222222] mb-1">
                    Назначение платежа *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTx.description}
                    onChange={(e) =>
                      setNewTx({ ...newTx, description: e.target.value })
                    }
                    placeholder="Например: Абонемент на 8 занятий фортепиано"
                    className="w-full px-3 py-2 rounded-xl border border-[#B0B0B0] text-xs"
                  />
                </div>
                <div className="flex items-end justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowTxForm(false)}
                    className="px-4 py-2 rounded-xl border border-[#DDDDDD] text-xs font-semibold cursor-pointer"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#222222] text-white text-xs font-semibold cursor-pointer"
                  >
                    Провести
                  </button>
                </div>
              </form>
            )}

            {/* Ledger Table */}
            <div className="bg-white border border-[#DDDDDD] rounded-2xl overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-[#EBEBEB] text-[11px] font-bold uppercase tracking-wider text-[#6A6A6A]">
                    <th className="py-3.5 px-5">Дата</th>
                    <th className="py-3.5 px-4">Категория</th>
                    <th className="py-3.5 px-4">Описание / Ученик</th>
                    <th className="py-3.5 px-4">Формат</th>
                    <th className="py-3.5 px-5 text-right">Сумма</th>
                    <th className="py-3.5 px-4 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBEBEB] text-xs">
                  {filteredTransactions.map((t) => (
                    <tr key={t.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-3.5 px-5 font-mono-num text-[#6A6A6A] whitespace-nowrap">
                        {t.date}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#222222]">
                        {CATEGORY_LABELS[t.category] || t.category}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[#222222]">
                          {t.description}
                        </div>
                        {t.studentName && (
                          <div className="text-[#6A6A6A]">{t.studentName}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#6A6A6A]">
                        {t.format === 'online'
                          ? 'Онлайн'
                          : t.format === 'studio'
                            ? 'Студия'
                            : '—'}
                      </td>
                      <td
                        className={`py-3.5 px-5 text-right font-mono-num font-bold whitespace-nowrap ${
                          t.type === 'income' ? 'text-[#008A05]' : 'text-[#C13515]'
                        }`}
                      >
                        {t.type === 'income' ? '+' : '−'}
                        {formatCurrency(t.amount)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            if (isLiveMode) {
                              deleteTransactionRecord(t.id);
                            } else {
                              setTransactions((prev) =>
                                prev.filter((x) => x.id !== t.id)
                              );
                            }
                          }}
                          className="p-1.5 rounded-lg text-[#6A6A6A] hover:text-[#C13515] cursor-pointer"
                          title="Удалить операцию"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <HostingGuideModal
        isOpen={showHostingGuide}
        onClose={() => setShowHostingGuide(false)}
      />
    </div>
  );
};
