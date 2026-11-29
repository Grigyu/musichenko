import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CalendarCheck,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Clock,
  Database,
  Download,
  ExternalLink,
  FolderOpen,
  LayoutGrid,
  ListTodo,
  LogIn,
  LogOut,
  Moon,
  Music2,
  Plus,
  Search,
  Server,
  Sparkles,
  Square,
  Sun,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
  Volume2,
  Wallet,
  XCircle,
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
import { PROFILE_INFO } from '../data/profileData';
import {
  calculateFinancialSummary,
  calculateSchoolStats,
  exportTransactionsToCsv,
  FinancialTransaction,
  formatCurrency,
  formatPercent,
} from '../utils/finance';
import { DISCIPLINE_LABELS } from '../utils/booking';
import { playLyricalArpeggio, playPianoNote } from '../utils/audioPiano';
import { HostingGuideModal } from './HostingGuideModal';

type WorkspaceTab = 'overview' | 'bookings' | 'students' | 'finance';
type MicaTheme = 'light' | 'dark';

interface StudioBackendProps {
  initialTab?: WorkspaceTab;
  onExitWorkspace: () => void;
}

interface StudioTodoItem {
  id: string;
  text: string;
  done: boolean;
}

const DEFAULT_STUDIO_TODOS: StudioTodoItem[] = [
  { id: 'td-1', text: 'Настроить педаль рояля перед субботним вечером', done: false },
  { id: 'td-2', text: 'Отправить ноты Эйнауди ученице Виктории', done: false },
  { id: 'td-3', text: 'Напомнить Елене о продлении абонемента', done: true },
];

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

const STATUS_STYLE: Record<LessonStatus, { label: string; light: string; dark: string }> = {
  pending: {
    label: 'Ожидает',
    light: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
    dark: 'bg-amber-500/20 text-amber-200 border-amber-400/30',
  },
  confirmed: {
    label: 'Подтверждён',
    light: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]',
    dark: 'bg-sky-500/20 text-sky-200 border-sky-400/30',
  },
  completed: {
    label: 'Проведён',
    light: 'bg-[#ECF8ED] text-[#008A05] border-[#CBE9CE]',
    dark: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
  },
  cancelled: {
    label: 'Отменён',
    light: 'bg-[#FFF0F3] text-[#C13515] border-[#FFCCD5]',
    dark: 'bg-rose-500/20 text-rose-200 border-rose-400/30',
  },
};

interface DeskBoxContainerProps {
  id: string;
  title: string;
  subtitle?: string;
  countBadge?: string | number;
  icon: React.ReactNode;
  isDark: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const DeskBoxContainer: React.FC<DeskBoxContainerProps> = ({
  title,
  subtitle,
  countBadge,
  icon,
  isDark,
  collapsed,
  onToggleCollapse,
  rightSlot,
  children,
  className = '',
}) => {
  return (
    <section
      className={`rounded-[14px] transition-all duration-200 ${
        isDark ? 'deskbox-acrylic-dark text-[#F3F4F6]' : 'deskbox-acrylic-light text-[#1F2328]'
      } ${className}`}
    >
      {/* WinUI 3 DeskBox Window Title Bar */}
      <div
        className={`px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 border-b ${
          collapsed ? 'border-transparent' : isDark ? 'border-white/10' : 'border-black/8'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              isDark ? 'bg-[#60CDFF]/15 text-[#60CDFF]' : 'bg-[#0067C0]/10 text-[#0067C0]'
            }`}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-tight truncate">{title}</h3>
              {countBadge !== undefined && (
                <span
                  className={`text-[11px] font-mono-num font-semibold px-1.5 py-0.5 rounded-md ${
                    isDark ? 'bg-white/10 text-white/80' : 'bg-black/6 text-[#4B5563]'
                  }`}
                >
                  {countBadge}
                </span>
              )}
            </div>
            {subtitle && !collapsed && (
              <p className={`text-[11px] truncate ${isDark ? 'text-white/60' : 'text-[#57606A]'}`}>
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {rightSlot}
          <button
            type="button"
            onClick={onToggleCollapse}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isDark ? 'hover:bg-white/10 text-white/70' : 'hover:bg-black/5 text-[#57606A]'
            }`}
            title={collapsed ? 'Развернуть бокс' : 'Свернуть в заголовок'}
            aria-label={collapsed ? `Развернуть ${title}` : `Свернуть ${title}`}
          >
            {collapsed ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronUp className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {!collapsed && <div className="p-4 sm:p-5">{children}</div>}
    </section>
  );
};

export const StudioBackend: React.FC<StudioBackendProps> = ({
  initialTab = 'overview',
  onExitWorkspace,
}) => {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);
  const [micaTheme, setMicaTheme] = useState<MicaTheme>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('deskbox_mica_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return 'light';
  });
  const isDark = micaTheme === 'dark';

  const [collapsedBoxes, setCollapsedBoxes] = useState<Record<string, boolean>>({});
  const toggleBox = (id: string) =>
    setCollapsedBoxes((prev) => ({ ...prev, [id]: !prev[id] }));

  // Auth & Sync states
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  // Studio datasets
  const [bookings, setBookings] = useState<BookingRecord[]>(DEMO_BOOKINGS);
  const [students, setStudents] = useState<StudentProfile[]>(DEMO_STUDENTS);
  const [lessons, setLessons] = useState<LessonRecord[]>(DEMO_LESSONS);
  const [transactions, setTransactions] =
    useState<FinancialTransactionRecord[]>(DEMO_TRANSACTIONS);

  // DeskBox Utility Widgets state (Todo + Quick Notes + Sound Fork)
  const [todos, setTodos] = useState<StudioTodoItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem('deskbox_studio_todos');
        if (raw) return JSON.parse(raw);
      } catch {
        // Fallback
      }
    }
    return DEFAULT_STUDIO_TODOS;
  });
  const [newTodoText, setNewTodoText] = useState('');
  const [quickNote, setQuickNote] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return (
        window.localStorage.getItem('deskbox_studio_note') ||
        'В пятницу репетиция программы Шопена и Эйнауди к камерному вечеру.'
      );
    }
    return '';
  });
  const [playingTone, setPlayingTone] = useState<string | null>(null);

  // Filters & search
  const [bookingFilter, setBookingFilter] = useState<'all' | LessonStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [txTypeFilter, setTxTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);
  const [showHostingGuide, setShowHostingGuide] = useState(false);

  // Forms state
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

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('deskbox_mica_theme', micaTheme);
    }
  }, [micaTheme]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('deskbox_studio_todos', JSON.stringify(todos));
    }
  }, [todos]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('deskbox_studio_note', quickNote);
    }
  }, [quickNote]);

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
      setSyncError(
        err instanceof Error ? err.message : 'Ошибка загрузки стартовых данных'
      );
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
          teacherNotes: booking.preferredTime
            ? `Пожелание: ${booking.preferredTime}`
            : undefined,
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

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newTodoText.trim();
    if (!text) return;
    setTodos((prev) => [{ id: `td-${Date.now()}`, text, done: false }, ...prev]);
    setNewTodoText('');
  };

  const handlePlayTone = (note: string) => {
    setPlayingTone(note);
    if (note === 'arp') {
      playLyricalArpeggio();
      setTimeout(() => setPlayingTone(null), 1500);
    } else {
      playPianoNote(note, 2.0, 0.25);
      setTimeout(() => setPlayingTone(null), 800);
    }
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

  // Fluent subtle color tokens
  const accentBtn = isDark
    ? 'bg-[#60CDFF] hover:bg-[#4CC2FF] text-[#111318]'
    : 'bg-[#0067C0] hover:bg-[#005A9E] text-white';
  const secondarySurface = isDark
    ? 'bg-white/6 border-white/10 text-white'
    : 'bg-white/75 border-black/8 text-[#1F2328]';
  const mutedText = isDark ? 'text-white/65' : 'text-[#57606A]';
  const inputSurface = isDark
    ? 'bg-black/25 border-white/15 text-white placeholder:text-white/40 focus:border-[#60CDFF]'
    : 'bg-white/90 border-black/15 text-[#1F2328] placeholder:text-[#6E7781] focus:border-[#0067C0]';

  return (
    <div
      className={`min-h-screen relative flex flex-col pb-24 transition-colors duration-300 ${
        isDark ? 'bg-[#12141A] text-[#F3F4F6]' : 'bg-[#EAEEF5] text-[#1F2328]'
      }`}
    >
      {/* DeskBox Desktop Panorama Backdrop */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <img
          src={PROFILE_INFO.images.heroBg}
          alt=""
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover scale-105 blur-2xl transition-opacity duration-500 ${
            isDark ? 'opacity-25' : 'opacity-22'
          }`}
        />
        <div
          className={`absolute inset-0 ${
            isDark
              ? 'bg-gradient-to-br from-[#141720]/90 via-[#181B24]/88 to-[#0F1117]/94'
              : 'bg-gradient-to-br from-[#EEF3FA]/88 via-[#F4F6FA]/85 to-[#E5ECF6]/90'
          }`}
        />
      </div>

      {/* DeskBox Top Task / Shell Bar (3-Zone Contract) */}
      <header
        className={`sticky top-0 z-40 border-b transition-colors ${
          isDark
            ? 'bg-[#1B1D24]/80 border-white/10 backdrop-blur-2xl'
            : 'bg-white/75 border-black/8 backdrop-blur-2xl'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Back & DeskBox Title */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onExitWorkspace}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isDark
                  ? 'border-white/15 bg-white/6 hover:bg-white/12 text-white'
                  : 'border-black/12 bg-white/80 hover:bg-white text-[#1F2328]'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>На сайт</span>
            </button>
            <div className="hidden md:flex items-center gap-2 whitespace-nowrap">
              <span className="text-sm font-bold tracking-tight">DeskBox</span>
              <span className={`text-xs ${mutedText}`}>· i Play Piano</span>
            </div>
          </div>

          {/* Zone 2: DeskBox Spotlight Search */}
          <div className="flex-1 max-w-md hidden sm:block">
            <div className="relative">
              <Search
                className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Быстрый поиск по ученикам, заявкам и кассе..."
                className={`w-full pl-9 pr-3 py-1.5 rounded-lg border text-xs focus:outline-none transition-colors ${inputSurface}`}
              />
            </div>
          </div>

          {/* Zone 3: Mica Theme + Hosting + Google Auth */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMicaTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isDark
                  ? 'border-white/15 bg-white/6 hover:bg-white/12 text-white'
                  : 'border-black/12 bg-white/80 hover:bg-white text-[#1F2328]'
              }`}
              title="Переключить Светлую / Тёмную Mica"
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-amber-300" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#0067C0]" />
              )}
              <span className="hidden lg:inline">{isDark ? 'Светлая Mica' : 'Тёмная Mica'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHostingGuide(true)}
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isDark
                  ? 'border-white/15 bg-white/6 hover:bg-white/12 text-white'
                  : 'border-black/12 bg-white/80 hover:bg-white text-[#1F2328]'
              }`}
            >
              <Server className="w-3.5 h-3.5 text-[#FF385C]" />
              <span>sweb.ru</span>
            </button>

            {authLoading ? (
              <span className={`text-xs ${mutedText}`}>Проверка...</span>
            ) : user ? (
              <button
                type="button"
                onClick={signOutUser}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  isDark
                    ? 'border-white/15 bg-white/10 hover:bg-white/16 text-white'
                    : 'border-black/12 bg-white hover:bg-[#F3F4F6] text-[#1F2328]'
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Выйти</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${accentBtn}`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Войти (Google)</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main DeskBox Desktop Widgets Canvas */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Auth / Local-First Banner */}
        {!isLiveMode ? (
          <div
            className={`rounded-[14px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              isDark ? 'deskbox-acrylic-dark' : 'deskbox-acrylic-light'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  isDark ? 'bg-[#60CDFF]/15 text-[#60CDFF]' : 'bg-[#0067C0]/10 text-[#0067C0]'
                }`}
              >
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold">
                  Локальный режим рабочего стола (DeskBox Preview)
                </div>
                <p className={`text-xs mt-0.5 ${mutedText}`}>
                  {user && !isAdmin
                    ? `Вы вошли как ${user.email}, но права администратора настроены для ${PRIMARY_ADMIN_EMAIL}.`
                    : `Войдите через Google (${PRIMARY_ADMIN_EMAIL}) для живой синхронизации с облаком Firestore.`}
                </p>
                {authError && (
                  <p className="text-xs text-rose-500 mt-1">{authError}</p>
                )}
              </div>
            </div>
            {!user && (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${accentBtn}`}
              >
                Синхронизировать с Firestore
              </button>
            )}
          </div>
        ) : (
          <div
            className={`rounded-[14px] px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
              isDark ? 'deskbox-acrylic-dark' : 'deskbox-acrylic-light'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Подключено к живой базе Firestore ({user?.email})</span>
            </div>
            {bookings.length === 0 && students.length === 0 && transactions.length === 0 && (
              <button
                type="button"
                onClick={handleSeedDatabase}
                disabled={isSeeding}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${accentBtn}`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>{isSeeding ? 'Загрузка...' : 'Заполнить стартовые боксы'}</span>
              </button>
            )}
          </div>
        )}

        {syncError && (
          <div className="rounded-[14px] bg-rose-500/15 border border-rose-500/30 p-3.5 flex items-center gap-2 text-xs text-rose-600">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Ошибка Firestore: {syncError}</span>
          </div>
        )}

        {/* VIEW 1: DESKBOX DESKTOP ORGANIZER (OVERVIEW + MODULAR BOXES) */}
        {activeTab === 'overview' && (
          <div className="space-y-5">
            {/* Top 4 Compact DeskBox Metric Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div
                className={`rounded-[14px] p-4 ${
                  isDark ? 'deskbox-acrylic-dark' : 'deskbox-acrylic-light'
                }`}
              >
                <div className={`flex items-center justify-between text-xs font-semibold ${mutedText} mb-1.5`}>
                  <span>Чистая прибыль</span>
                  <Wallet className="w-4 h-4 text-[#FF385C]" />
                </div>
                <div className="text-2xl font-bold font-mono-num">
                  {formatCurrency(finance.netProfit)}
                </div>
                <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A]">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span className="font-mono-num">
                    Рентабельность {finance.profitMarginPercent.toFixed(1)}%
                  </span>
                </div>
              </div>

              <div
                className={`rounded-[14px] p-4 ${
                  isDark ? 'deskbox-acrylic-dark' : 'deskbox-acrylic-light'
                }`}
              >
                <div className={`flex items-center justify-between text-xs font-semibold ${mutedText} mb-1.5`}>
                  <span>Валовая выручка</span>
                  <TrendingUp className="w-4 h-4 text-[#16A34A]" />
                </div>
                <div className="text-2xl font-bold font-mono-num">
                  {formatCurrency(finance.totalIncome)}
                </div>
                <div
                  className={`mt-1.5 inline-flex items-center gap-1 text-xs font-semibold ${
                    finance.monthlyComparison.growthPercent >= 0
                      ? 'text-[#16A34A]'
                      : 'text-[#DC2626]'
                  }`}
                >
                  {finance.monthlyComparison.growthPercent >= 0 ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  <span className="font-mono-num">
                    {formatPercent(finance.monthlyComparison.growthPercent)} к прошлому мес.
                  </span>
                </div>
              </div>

              <div
                className={`rounded-[14px] p-4 ${
                  isDark ? 'deskbox-acrylic-dark' : 'deskbox-acrylic-light'
                }`}
              >
                <div className={`flex items-center justify-between text-xs font-semibold ${mutedText} mb-1.5`}>
                  <span>Папки учеников</span>
                  <Users className={`w-4 h-4 ${isDark ? 'text-[#60CDFF]' : 'text-[#0067C0]'}`} />
                </div>
                <div className="text-2xl font-bold font-mono-num">
                  {schoolStats.activeStudentsCount}
                </div>
                <div className={`mt-1.5 text-xs font-mono-num ${mutedText}`}>
                  Абонементов в запасе: <strong>{schoolStats.prepaidLessonsTotal} ур.</strong>
                </div>
              </div>

              <div
                className={`rounded-[14px] p-4 ${
                  isDark ? 'deskbox-acrylic-dark' : 'deskbox-acrylic-light'
                }`}
              >
                <div className={`flex items-center justify-between text-xs font-semibold ${mutedText} mb-1.5`}>
                  <span>Загрузка студии</span>
                  <CalendarCheck className="w-4 h-4 text-[#16A34A]" />
                </div>
                <div className="text-2xl font-bold font-mono-num">
                  {schoolStats.studioOccupancyRatePercent}%
                </div>
                <div className={`mt-1.5 text-xs font-mono-num ${mutedText}`}>
                  Конверсия заявок: <strong>{schoolStats.conversionRatePercent}%</strong>
                </div>
              </div>
            </div>

            {/* Bento Desktop Boxes Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left 8 Columns: Finance Box + Schedule Box */}
              <div className="lg:col-span-8 space-y-5">
                <DeskBoxContainer
                  id="box-finance-chart"
                  title="Финансовый монитор студии"
                  subtitle="Динамика выручки и расходов + структура направлений"
                  countBadge={finance.monthlySeries.length + ' мес.'}
                  icon={<Wallet className="w-4 h-4" />}
                  isDark={isDark}
                  collapsed={Boolean(collapsedBoxes['box-finance-chart'])}
                  onToggleCollapse={() => toggleBox('box-finance-chart')}
                  rightSlot={
                    <button
                      type="button"
                      onClick={() => setActiveTab('finance')}
                      className={`text-xs font-semibold hover:underline cursor-pointer ${
                        isDark ? 'text-[#60CDFF]' : 'text-[#0067C0]'
                      }`}
                    >
                      Открыть кассу
                    </button>
                  }
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4 text-xs">
                    <span className={mutedText}>
                      Наведите на столбец для детализации по месяцу
                    </span>
                    <div className="flex items-center gap-4 font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className={`w-2.5 h-2.5 rounded-sm ${
                            isDark ? 'bg-[#60CDFF]' : 'bg-[#0067C0]'
                          }`}
                        />
                        Выручка
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm bg-[#FF385C]" />
                        Расходы
                      </span>
                    </div>
                  </div>

                  <div className="h-48 flex items-end justify-between gap-3 pt-6 pb-2 border-b border-black/8 dark:border-white/10">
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
                            <div className="absolute -top-2 z-20 bg-[#1F2328] text-white text-[11px] px-2.5 py-1.5 rounded-lg shadow-lg whitespace-nowrap font-mono-num">
                              <div>+{formatCurrency(pt.income)}</div>
                              <div className="text-[#FF8DA1]">−{formatCurrency(pt.expenses)}</div>
                              <div className="border-t border-white/20 mt-0.5 pt-0.5 font-bold">
                                Итог: {formatCurrency(pt.net)}
                              </div>
                            </div>
                          )}
                          <div className="w-full max-w-[52px] h-[82%] flex items-end justify-center gap-1.5">
                            <div
                              className={`w-1/2 rounded-t-md transition-all duration-200 ${
                                isDark ? 'bg-[#60CDFF]' : 'bg-[#0067C0]'
                              }`}
                              style={{ height: `${incPct}%` }}
                            />
                            <div
                              className="w-1/2 rounded-t-md bg-[#FF385C] transition-all duration-200"
                              style={{ height: `${expPct}%` }}
                            />
                          </div>
                          <span className={`text-xs font-medium ${mutedText}`}>
                            {pt.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Discipline & Format Splits */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
                    <div className="space-y-2">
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
                                <span className="font-medium">{DISCIPLINE_SHORT[disc]}</span>
                                <span className={`font-mono-num ${mutedText}`}>
                                  {formatCurrency(val)} ({pct}%)
                                </span>
                              </div>
                              <div
                                className={`h-1.5 rounded-full overflow-hidden ${
                                  isDark ? 'bg-white/10' : 'bg-black/8'
                                }`}
                              >
                                <div
                                  className={`h-full rounded-full ${
                                    isDark ? 'bg-[#60CDFF]' : 'bg-[#0067C0]'
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 content-start">
                      <div className={`p-3 rounded-xl border ${secondarySurface}`}>
                        <div className={`text-[11px] ${mutedText}`}>Студия (МСК)</div>
                        <div className="text-sm font-bold font-mono-num mt-0.5">
                          {formatCurrency(finance.incomeByFormat.studio)}
                        </div>
                      </div>
                      <div className={`p-3 rounded-xl border ${secondarySurface}`}>
                        <div className={`text-[11px] ${mutedText}`}>Онлайн</div>
                        <div className="text-sm font-bold font-mono-num mt-0.5">
                          {formatCurrency(finance.incomeByFormat.online)}
                        </div>
                      </div>
                      <div className={`col-span-2 p-3 rounded-xl border ${secondarySurface} flex items-center justify-between text-xs`}>
                        <span className={mutedText}>Средний чек транзакции</span>
                        <strong className="font-mono-num">{formatCurrency(finance.averageCheck)}</strong>
                      </div>
                    </div>
                  </div>
                </DeskBoxContainer>

                {/* DeskBox Upcoming Lessons Folder Box */}
                <DeskBoxContainer
                  id="box-schedule"
                  title="Ближайшие уроки и журнал"
                  subtitle="Подтверждённые и проведённые занятия"
                  countBadge={lessons.length}
                  icon={<CalendarCheck className="w-4 h-4" />}
                  isDark={isDark}
                  collapsed={Boolean(collapsedBoxes['box-schedule'])}
                  onToggleCollapse={() => toggleBox('box-schedule')}
                  rightSlot={
                    <button
                      type="button"
                      onClick={() => setActiveTab('bookings')}
                      className={`text-xs font-semibold hover:underline cursor-pointer ${
                        isDark ? 'text-[#60CDFF]' : 'text-[#0067C0]'
                      }`}
                    >
                      Все уроки
                    </button>
                  }
                >
                  <div className="space-y-2.5">
                    {lessons.slice(0, 4).map((l) => {
                      const st = STATUS_STYLE[l.status];
                      return (
                        <div
                          key={l.id}
                          className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${secondarySurface}`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold truncate">{l.studentName}</span>
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                                  isDark ? st.dark : st.light
                                }`}
                              >
                                {st.label}
                              </span>
                            </div>
                            <div className={`text-[11px] font-mono-num mt-0.5 ${mutedText}`}>
                              {l.lessonDate} {l.lessonTime || ''} · {DISCIPLINE_SHORT[l.discipline]} · {formatCurrency(l.price || 4500)}
                            </div>
                          </div>

                          {l.status !== 'completed' ? (
                            <button
                              type="button"
                              onClick={() => handleCompleteAndPayLesson(l)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] font-semibold cursor-pointer"
                            >
                              Провести и оплатить
                            </button>
                          ) : (
                            <span className="text-[11px] font-semibold text-[#16A34A]">
                              Зачислено в кассу
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </DeskBoxContainer>
              </div>

              {/* Right 4 Columns: Inbox Box + DeskBox Todo Box + Quick Notes + Studio Sound Capsule */}
              <div className="lg:col-span-4 space-y-5">
                {/* Box: Pending Bookings */}
                <DeskBoxContainer
                  id="box-inbox"
                  title="Входящие заявки"
                  countBadge={pendingBookings.length}
                  icon={<FolderOpen className="w-4 h-4" />}
                  isDark={isDark}
                  collapsed={Boolean(collapsedBoxes['box-inbox'])}
                  onToggleCollapse={() => toggleBox('box-inbox')}
                >
                  {pendingBookings.length === 0 ? (
                    <div className={`py-6 text-center text-xs ${mutedText}`}>
                      Все заявки обработаны
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {pendingBookings.slice(0, 3).map((b) => (
                        <div
                          key={b.id}
                          className={`p-3 rounded-xl border space-y-2 ${secondarySurface}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-xs font-bold">{b.studentName}</div>
                              <div className={`text-[11px] ${mutedText}`}>
                                {DISCIPLINE_SHORT[b.discipline]} · {b.format === 'studio' ? 'Студия' : 'Онлайн'}
                              </div>
                            </div>
                            <span className="text-xs font-mono-num font-bold">
                              {formatCurrency(b.amount || 4500)}
                            </span>
                          </div>
                          {b.preferredTime && (
                            <div className={`text-[11px] flex items-center gap-1 ${mutedText}`}>
                              <Clock className="w-3 h-3 shrink-0" />
                              <span className="truncate">{b.preferredTime}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1.5 pt-0.5">
                            <button
                              type="button"
                              onClick={() => handleUpdateBooking(b, 'confirmed')}
                              className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer ${accentBtn}`}
                            >
                              Подтвердить
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateBooking(b, 'cancelled')}
                              className={`py-1.5 px-2.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                                isDark
                                  ? 'border-white/15 hover:border-rose-400 text-white/70'
                                  : 'border-black/12 hover:border-rose-500 text-[#57606A]'
                              }`}
                            >
                              Откл.
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </DeskBoxContainer>

                {/* Box: DeskBox Signature Todo + Quick Note Widget */}
                <DeskBoxContainer
                  id="box-todo"
                  title="Задачи и быстрые заметки"
                  countBadge={todos.filter((t) => !t.done).length}
                  icon={<ListTodo className="w-4 h-4" />}
                  isDark={isDark}
                  collapsed={Boolean(collapsedBoxes['box-todo'])}
                  onToggleCollapse={() => toggleBox('box-todo')}
                >
                  <form onSubmit={handleAddTodo} className="flex gap-1.5 mb-3">
                    <input
                      type="text"
                      value={newTodoText}
                      onChange={(e) => setNewTodoText(e.target.value)}
                      placeholder="Добавить задачу студии..."
                      className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs focus:outline-none ${inputSurface}`}
                    />
                    <button
                      type="submit"
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${accentBtn}`}
                      aria-label="Добавить задачу"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </form>

                  <div className="space-y-1.5 mb-4">
                    {todos.map((td) => (
                      <div
                        key={td.id}
                        className="flex items-center justify-between gap-2 text-xs py-1"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setTodos((prev) =>
                              prev.map((x) =>
                                x.id === td.id ? { ...x, done: !x.done } : x
                              )
                            )
                          }
                          className="flex items-center gap-2 text-left min-w-0 cursor-pointer"
                        >
                          {td.done ? (
                            <CheckSquare className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                          ) : (
                            <Square className={`w-3.5 h-3.5 shrink-0 ${mutedText}`} />
                          )}
                          <span
                            className={`truncate ${
                              td.done ? `line-through ${mutedText}` : ''
                            }`}
                          >
                            {td.text}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setTodos((prev) => prev.filter((x) => x.id !== td.id))
                          }
                          className={`p-1 hover:text-rose-500 cursor-pointer ${mutedText}`}
                          aria-label="Удалить задачу"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${mutedText}`}>
                      Стикер-заметка (Quick Capture)
                    </label>
                    <textarea
                      rows={2}
                      value={quickNote}
                      onChange={(e) => setQuickNote(e.target.value)}
                      className={`w-full px-2.5 py-2 rounded-lg border text-xs resize-none focus:outline-none ${inputSurface}`}
                    />
                  </div>
                </DeskBoxContainer>

                {/* Box: DeskBox Studio Tuning / Audio Widget */}
                <DeskBoxContainer
                  id="box-sound"
                  title="Камертон и распевка"
                  subtitle="Быстрая настройка перед уроком"
                  icon={<Music2 className="w-4 h-4" />}
                  isDark={isDark}
                  collapsed={Boolean(collapsedBoxes['box-sound'])}
                  onToggleCollapse={() => toggleBox('box-sound')}
                >
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'E4', label: 'Ми (E4 · 329.6 Гц)' },
                      { id: 'A4', label: 'Ля (A4 · 440 Гц)' },
                      { id: 'C4', label: 'До (C4 · 261.6 Гц)' },
                      { id: 'arp', label: 'Арпеджио студии' },
                    ].map((btn) => (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => handlePlayTone(btn.id)}
                        className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                          playingTone === btn.id
                            ? isDark
                              ? 'bg-[#60CDFF]/25 border-[#60CDFF] text-[#60CDFF]'
                              : 'bg-[#0067C0]/15 border-[#0067C0] text-[#0067C0]'
                            : secondarySurface
                        }`}
                      >
                        <Volume2 className="w-3 h-3 shrink-0" />
                        <span className="truncate">{btn.label}</span>
                      </button>
                    ))}
                  </div>
                </DeskBoxContainer>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: BOOKINGS & LESSONS BOX */}
        {activeTab === 'bookings' && (
          <div className="space-y-5">
            <DeskBoxContainer
              id="box-bookings-list"
              title="Журнал входящих заявок"
              countBadge={filteredBookings.length}
              icon={<FolderOpen className="w-4 h-4" />}
              isDark={isDark}
              collapsed={Boolean(collapsedBoxes['box-bookings-list'])}
              onToggleCollapse={() => toggleBox('box-bookings-list')}
              rightSlot={
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {(
                    [
                      { id: 'all', label: 'Все' },
                      { id: 'pending', label: 'Ожидают' },
                      { id: 'confirmed', label: 'Подтв.' },
                      { id: 'completed', label: 'Провед.' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setBookingFilter(st.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                        bookingFilter === st.id
                          ? accentBtn
                          : isDark
                            ? 'bg-white/8 text-white/75'
                            : 'bg-black/5 text-[#57606A]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              }
            >
              <div className="space-y-2.5">
                {filteredBookings.length === 0 ? (
                  <div className={`py-8 text-center text-xs ${mutedText}`}>
                    Заявок по текущему фильтру не найдено
                  </div>
                ) : (
                  filteredBookings.map((b) => {
                    const st = STATUS_STYLE[b.status];
                    return (
                      <div
                        key={b.id}
                        className={`p-4 rounded-xl border flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${secondarySurface}`}
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold">{b.studentName}</span>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                                isDark ? st.dark : st.light
                              }`}
                            >
                              {st.label}
                            </span>
                            <span className="text-xs font-mono-num font-bold">
                              {formatCurrency(b.amount || 4500)}
                            </span>
                          </div>
                          <div className={`text-xs ${mutedText}`}>
                            {DISCIPLINE_LABELS[b.discipline]} · {b.format === 'studio' ? 'Студия' : 'Онлайн'} ·{' '}
                            <strong className={isDark ? 'text-white' : 'text-[#1F2328]'}>
                              {b.contactValue}
                            </strong>
                          </div>
                          {(b.preferredTime || b.notes) && (
                            <p className={`text-xs ${mutedText}`}>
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
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${secondarySurface}`}
                            >
                              <span>Telegram</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {b.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateBooking(b, 'confirmed')}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${accentBtn}`}
                            >
                              Подтвердить + Урок
                            </button>
                          )}
                          {b.status === 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateBooking(b, 'completed')}
                              className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
                            >
                              Завершить
                            </button>
                          )}
                          {b.status !== 'cancelled' && b.status !== 'completed' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateBooking(b, 'cancelled')}
                              className={`p-1.5 rounded-lg border cursor-pointer ${secondarySurface}`}
                              title="Отменить"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteBooking(b.id)}
                            className={`p-1.5 rounded-lg border hover:text-rose-500 cursor-pointer ${secondarySurface}`}
                            title="Удалить"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </DeskBoxContainer>

            <DeskBoxContainer
              id="box-lessons-log"
              title="Уроки и домашние задания"
              subtitle="Отмечайте проведение урока для автоматической проводки оплаты"
              countBadge={lessons.length}
              icon={<BookOpen className="w-4 h-4" />}
              isDark={isDark}
              collapsed={Boolean(collapsedBoxes['box-lessons-log'])}
              onToggleCollapse={() => toggleBox('box-lessons-log')}
            >
              <div className="space-y-3">
                {lessons.map((lesson) => {
                  const st = STATUS_STYLE[lesson.status];
                  const isEditing = editingLessonId === lesson.id;
                  return (
                    <div
                      key={lesson.id}
                      className={`p-4 rounded-xl border space-y-2.5 ${secondarySurface}`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold">{lesson.studentName}</span>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                                isDark ? st.dark : st.light
                              }`}
                            >
                              {st.label}
                            </span>
                            <span className={`text-xs font-mono-num ${mutedText}`}>
                              {lesson.lessonDate} {lesson.lessonTime || ''} · {lesson.durationMinutes} мин
                            </span>
                            <span
                              className={`text-xs font-semibold ${
                                lesson.isPaid ? 'text-[#16A34A]' : 'text-amber-600'
                              }`}
                            >
                              {lesson.isPaid
                                ? `Оплачено (${formatCurrency(lesson.price || 4500)})`
                                : `К оплате (${formatCurrency(lesson.price || 4500)})`}
                            </span>
                          </div>
                          {!isEditing && (lesson.homework || lesson.teacherNotes) && (
                            <div className={`text-xs ${mutedText}`}>
                              {lesson.homework || ''}
                              {lesson.homework && lesson.teacherNotes ? ' · ' : ''}
                              {lesson.teacherNotes || ''}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {lesson.status !== 'completed' && (
                            <button
                              type="button"
                              onClick={() => handleCompleteAndPayLesson(lesson)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Провести и оплатить</span>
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
                            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${secondarySurface}`}
                          >
                            {isEditing ? 'Отмена' : 'ДЗ / Заметки'}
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
                            className={`p-1.5 rounded-lg border hover:text-rose-500 cursor-pointer ${secondarySurface}`}
                            title="Удалить урок"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {isEditing && lesson.id && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-black/8 dark:border-white/10">
                          <input
                            type="text"
                            value={lessonHomeworkDraft}
                            onChange={(e) => setLessonHomeworkDraft(e.target.value)}
                            placeholder="Домашнее задание..."
                            className={`px-3 py-2 rounded-lg border text-xs ${inputSurface}`}
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={lessonNotesDraft}
                              onChange={(e) => setLessonNotesDraft(e.target.value)}
                              placeholder="Заметка педагога..."
                              className={`flex-1 px-3 py-2 rounded-lg border text-xs ${inputSurface}`}
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveLessonNotes(lesson.id!)}
                              className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${accentBtn}`}
                            >
                              Сохранить
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </DeskBoxContainer>
          </div>
        )}

        {/* VIEW 3: STUDENTS CRM FOLDER BOX */}
        {activeTab === 'students' && (
          <DeskBoxContainer
            id="box-students"
            title="Карточки учеников и абонементы"
            subtitle="Управляйте балансом предоплаченных занятий в один клик"
            countBadge={filteredStudents.length}
            icon={<Users className="w-4 h-4" />}
            isDark={isDark}
            collapsed={Boolean(collapsedBoxes['box-students'])}
            onToggleCollapse={() => toggleBox('box-students')}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowStudentForm((p) => !p)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${accentBtn}`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ученик</span>
              </button>
            }
          >
            {showStudentForm && (
              <form
                onSubmit={handleCreateStudent}
                className={`p-4 rounded-xl border mb-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 ${secondarySurface}`}
              >
                <input
                  type="text"
                  required
                  value={newStudent.fullName}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, fullName: e.target.value })
                  }
                  placeholder="Имя и фамилия *"
                  className={`px-3 py-2 rounded-lg border text-xs ${inputSurface}`}
                />
                <input
                  type="text"
                  value={newStudent.telegram}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, telegram: e.target.value })
                  }
                  placeholder="Telegram (@username)"
                  className={`px-3 py-2 rounded-lg border text-xs ${inputSurface}`}
                />
                <select
                  value={newStudent.preferredDiscipline}
                  onChange={(e) =>
                    setNewStudent({
                      ...newStudent,
                      preferredDiscipline: e.target.value as DisciplineType,
                    })
                  }
                  className={`px-3 py-2 rounded-lg border text-xs ${inputSurface}`}
                >
                  <option value="piano">Фортепиано</option>
                  <option value="vocal">Вокал</option>
                  <option value="combo">Вокал + Рояль</option>
                  <option value="consultation">Консультация</option>
                </select>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={newStudent.balanceLessons}
                    onChange={(e) =>
                      setNewStudent({
                        ...newStudent,
                        balanceLessons: Number(e.target.value),
                      })
                    }
                    className={`w-20 px-2.5 py-2 rounded-lg border text-xs font-mono-num ${inputSurface}`}
                    placeholder="Уроков"
                  />
                  <button
                    type="submit"
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${accentBtn}`}
                  >
                    Создать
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
                    className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 ${secondarySurface}`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold">{st.fullName}</h4>
                          <div className={`text-[11px] mt-0.5 ${mutedText}`}>
                            {DISCIPLINE_SHORT[st.preferredDiscipline]} · {LEVEL_SHORT[st.level]} ·{' '}
                            {st.preferredFormat === 'studio' ? 'Студия' : 'Онлайн'}
                          </div>
                        </div>
                        <span className="text-xs font-mono-num font-bold">
                          {formatCurrency(st.lessonRate || 4500)}
                        </span>
                      </div>

                      <div className={`mt-2.5 text-xs space-y-0.5 ${mutedText}`}>
                        {st.telegram && <div>Telegram: {st.telegram}</div>}
                        {st.phone && <div>Телефон: {st.phone}</div>}
                        {st.notes && <p className="pt-1 leading-relaxed">{st.notes}</p>}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-black/8 dark:border-white/10 flex items-center justify-between">
                      <div>
                        <div className={`text-[10px] ${mutedText}`}>Баланс уроков</div>
                        <div
                          className={`text-sm font-bold font-mono-num ${
                            balance <= 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'
                          }`}
                        >
                          {balance} ур.
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAdjustStudentBalance(st, -1)}
                          className={`w-7 h-7 rounded-lg border text-xs font-bold cursor-pointer ${secondarySurface}`}
                        >
                          −1
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdjustStudentBalance(st, 1)}
                          className={`w-7 h-7 rounded-lg border text-xs font-bold cursor-pointer ${secondarySurface}`}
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
                          className={`w-7 h-7 rounded-lg border flex items-center justify-center hover:text-rose-500 cursor-pointer ${secondarySurface}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </DeskBoxContainer>
        )}

        {/* VIEW 4: FINANCE LEDGER BOX */}
        {activeTab === 'finance' && (
          <DeskBoxContainer
            id="box-ledger"
            title="Касса и журнал операций"
            subtitle={`Доходы: +${formatCurrency(finance.totalIncome)} · Расходы: −${formatCurrency(finance.totalExpenses)} · Итог: ${formatCurrency(finance.netProfit)}`}
            countBadge={filteredTransactions.length}
            icon={<Wallet className="w-4 h-4" />}
            isDark={isDark}
            collapsed={Boolean(collapsedBoxes['box-ledger'])}
            onToggleCollapse={() => toggleBox('box-ledger')}
            rightSlot={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${secondarySurface}`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTxForm((p) => !p)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${accentBtn}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Операция</span>
                </button>
              </div>
            }
          >
            <div className="flex items-center gap-2 mb-4">
              {(
                [
                  { id: 'all', label: 'Все' },
                  { id: 'income', label: 'Доходы' },
                  { id: 'expense', label: 'Расходы' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTxTypeFilter(f.id)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    txTypeFilter === f.id
                      ? accentBtn
                      : isDark
                        ? 'bg-white/8 text-white/75'
                        : 'bg-black/5 text-[#57606A]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {showTxForm && (
              <form
                onSubmit={handleCreateTransaction}
                className={`p-4 rounded-xl border mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 ${secondarySurface}`}
              >
                <select
                  value={newTx.type}
                  onChange={(e) =>
                    setNewTx({ ...newTx, type: e.target.value as 'income' | 'expense' })
                  }
                  className={`px-3 py-2 rounded-lg border text-xs ${inputSurface}`}
                >
                  <option value="income">Доход</option>
                  <option value="expense">Расход</option>
                </select>
                <select
                  value={newTx.category}
                  onChange={(e) =>
                    setNewTx({
                      ...newTx,
                      category: e.target.value as TransactionCategory,
                    })
                  }
                  className={`px-3 py-2 rounded-lg border text-xs ${inputSurface}`}
                >
                  {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => (
                    <option key={k} value={k}>
                      {lbl}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  required
                  min={1}
                  value={newTx.amount}
                  onChange={(e) => setNewTx({ ...newTx, amount: Number(e.target.value) })}
                  className={`px-3 py-2 rounded-lg border text-xs font-mono-num ${inputSurface}`}
                  placeholder="Сумма ₽"
                />
                <input
                  type="date"
                  value={newTx.date}
                  onChange={(e) => setNewTx({ ...newTx, date: e.target.value })}
                  className={`px-3 py-2 rounded-lg border text-xs font-mono-num ${inputSurface}`}
                />
                <input
                  type="text"
                  value={newTx.studentName}
                  onChange={(e) => setNewTx({ ...newTx, studentName: e.target.value })}
                  placeholder="Ученик / контрагент"
                  className={`px-3 py-2 rounded-lg border text-xs ${inputSurface}`}
                />
                <input
                  type="text"
                  required
                  value={newTx.description}
                  onChange={(e) => setNewTx({ ...newTx, description: e.target.value })}
                  placeholder="Назначение платежа *"
                  className={`sm:col-span-2 px-3 py-2 rounded-lg border text-xs ${inputSurface}`}
                />
                <button
                  type="submit"
                  className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${accentBtn}`}
                >
                  Провести
                </button>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr
                    className={`border-b text-[11px] font-bold uppercase tracking-wider ${
                      isDark ? 'border-white/10 text-white/60' : 'border-black/8 text-[#57606A]'
                    }`}
                  >
                    <th className="py-2.5 px-3">Дата</th>
                    <th className="py-2.5 px-3">Категория</th>
                    <th className="py-2.5 px-3">Описание / Ученик</th>
                    <th className="py-2.5 px-3">Формат</th>
                    <th className="py-2.5 px-3 text-right">Сумма</th>
                    <th className="py-2.5 px-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/6 dark:divide-white/8 text-xs">
                  {filteredTransactions.map((t) => (
                    <tr
                      key={t.id}
                      className={isDark ? 'hover:bg-white/4' : 'hover:bg-black/3'}
                    >
                      <td className={`py-2.5 px-3 font-mono-num whitespace-nowrap ${mutedText}`}>
                        {t.date}
                      </td>
                      <td className="py-2.5 px-3 font-semibold">
                        {CATEGORY_LABELS[t.category] || t.category}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium">{t.description}</div>
                        {t.studentName && (
                          <div className={mutedText}>{t.studentName}</div>
                        )}
                      </td>
                      <td className={`py-2.5 px-3 ${mutedText}`}>
                        {t.format === 'online'
                          ? 'Онлайн'
                          : t.format === 'studio'
                            ? 'Студия'
                            : '—'}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono-num font-bold whitespace-nowrap ${
                          t.type === 'income' ? 'text-[#16A34A]' : 'text-[#DC2626]'
                        }`}
                      >
                        {t.type === 'income' ? '+' : '−'}
                        {formatCurrency(t.amount)}
                      </td>
                      <td className="py-2.5 px-2 text-right">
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
                          className={`p-1 hover:text-rose-500 cursor-pointer ${mutedText}`}
                          title="Удалить"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DeskBoxContainer>
        )}
      </main>

      {/* DeskBox Unified Floating Smart Capsule Dock */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[94vw]">
        <div
          className={`flex items-center gap-1 p-1.5 rounded-2xl shadow-2xl overflow-x-auto ${
            isDark ? 'deskbox-acrylic-dark' : 'deskbox-acrylic-light'
          }`}
        >
          {(
            [
              { id: 'overview', label: 'Рабочий стол', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
              {
                id: 'bookings',
                label: `Заявки (${bookings.length})`,
                icon: <FolderOpen className="w-3.5 h-3.5" />,
              },
              {
                id: 'students',
                label: `Ученики (${students.length})`,
                icon: <Users className="w-3.5 h-3.5" />,
              },
              { id: 'finance', label: 'Финансы', icon: <Wallet className="w-3.5 h-3.5" /> },
            ] as const
          ).map((cap) => {
            const active = activeTab === cap.id;
            return (
              <button
                key={cap.id}
                type="button"
                onClick={() => setActiveTab(cap.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? accentBtn
                    : isDark
                      ? 'text-white/75 hover:bg-white/10'
                      : 'text-[#4B5563] hover:bg-black/5'
                }`}
              >
                {cap.icon}
                <span>{cap.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <HostingGuideModal
        isOpen={showHostingGuide}
        onClose={() => setShowHostingGuide(false)}
      />
    </div>
  );
};
