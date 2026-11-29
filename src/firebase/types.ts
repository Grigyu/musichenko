export type LessonStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type DisciplineType = 'piano' | 'vocal' | 'combo' | 'consultation';
export type FormatType = 'studio' | 'online';
export type SkillLevelType = 'beginner' | 'intermediate' | 'advanced' | 'kid';
export type TransactionCategory =
  | 'piano'
  | 'vocal'
  | 'combo'
  | 'consultation'
  | 'studio_rent'
  | 'piano_tuning'
  | 'marketing'
  | 'other';

export interface StudentProfile {
  id?: string;
  userId?: string;
  fullName: string;
  phone?: string;
  telegram?: string;
  email?: string;
  level: SkillLevelType;
  preferredDiscipline: DisciplineType;
  preferredFormat: FormatType;
  balanceLessons?: number;
  lessonRate?: number;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface BookingRecord {
  id?: string;
  studentId?: string;
  studentName: string;
  contactMethod: 'telegram' | 'whatsapp' | 'phone';
  contactValue: string;
  discipline: DisciplineType;
  format: FormatType;
  skillLevel?: SkillLevelType;
  status: LessonStatus;
  preferredTime?: string;
  scheduledDate?: string;
  amount?: number;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface LessonRecord {
  id?: string;
  bookingId?: string;
  studentId?: string;
  studentName: string;
  discipline: DisciplineType;
  format: FormatType;
  lessonDate: string;
  lessonTime?: string;
  durationMinutes: number;
  price?: number;
  isPaid?: boolean;
  status: LessonStatus;
  homework?: string;
  teacherNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface FinancialTransactionRecord {
  id?: string;
  type: 'income' | 'expense';
  category: TransactionCategory;
  amount: number;
  date: string;
  studentId?: string;
  studentName?: string;
  lessonId?: string;
  description: string;
  format?: FormatType;
  paymentMethod?: 'card' | 'cash' | 'transfer';
  createdAt: string;
  updatedAt?: string;
}
