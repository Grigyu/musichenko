import {
  collection,
  doc,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import { db, auth } from './config';
import {
  BookingRecord,
  StudentProfile,
  LessonRecord,
  FinancialTransactionRecord,
  LessonStatus,
} from './types';
import { handleFirestoreError, OperationType } from './errorHandling';

const BOOKINGS_COLLECTION = 'bookings';
const STUDENTS_COLLECTION = 'students';
const LESSONS_COLLECTION = 'lessons';
const TRANSACTIONS_COLLECTION = 'transactions';

function clip(value: string | undefined, max: number): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, max);
}

export async function createBookingInFirestore(
  booking: Omit<BookingRecord, 'id'>
): Promise<string> {
  try {
    const payload: Record<string, unknown> = {
      studentName: (booking.studentName || '').trim().slice(0, 100),
      contactMethod: booking.contactMethod,
      contactValue: (booking.contactValue || '').trim().slice(0, 100),
      discipline: booking.discipline,
      format: booking.format,
      status: 'pending' as LessonStatus,
      createdAt: new Date().toISOString(),
    };

    if (booking.skillLevel) payload.skillLevel = booking.skillLevel;
    const preferredTime = clip(booking.preferredTime, 200);
    if (preferredTime) payload.preferredTime = preferredTime;
    const scheduledDate = clip(booking.scheduledDate, 50);
    if (scheduledDate) payload.scheduledDate = scheduledDate;
    const notes = clip(booking.notes, 1000);
    if (notes) payload.notes = notes;
    if (typeof booking.amount === 'number' && booking.amount >= 0) {
      payload.amount = Math.min(booking.amount, 1000000);
    }
    if (booking.studentId) payload.studentId = booking.studentId;

    const docRef = await addDoc(collection(db, BOOKINGS_COLLECTION), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, BOOKINGS_COLLECTION);
  }
}

export async function getRecentBookings(): Promise<BookingRecord[]> {
  try {
    const q = query(
      collection(db, BOOKINGS_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<BookingRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, BOOKINGS_COLLECTION);
  }
}

export async function updateBookingStatus(
  bookingId: string,
  newStatus: LessonStatus,
  extras?: { scheduledDate?: string; notes?: string; amount?: number }
): Promise<void> {
  const path = `${BOOKINGS_COLLECTION}/${bookingId}`;
  try {
    const ref = doc(db, BOOKINGS_COLLECTION, bookingId);
    const updateData: Record<string, unknown> = {
      status: newStatus,
      updatedAt: new Date().toISOString(),
    };
    if (extras?.scheduledDate !== undefined) {
      updateData.scheduledDate = extras.scheduledDate.slice(0, 50);
    }
    if (extras?.notes !== undefined) {
      updateData.notes = extras.notes.slice(0, 1000);
    }
    if (extras?.amount !== undefined) {
      updateData.amount = Math.max(0, Math.min(extras.amount, 1000000));
    }
    await updateDoc(ref, updateData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBookingRecord(bookingId: string): Promise<void> {
  const path = `${BOOKINGS_COLLECTION}/${bookingId}`;
  try {
    await deleteDoc(doc(db, BOOKINGS_COLLECTION, bookingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createStudentProfile(
  student: Omit<StudentProfile, 'id'>
): Promise<string> {
  try {
    const payload: Record<string, unknown> = {
      fullName: student.fullName.trim().slice(0, 100),
      level: student.level,
      preferredDiscipline: student.preferredDiscipline,
      preferredFormat: student.preferredFormat,
      balanceLessons: typeof student.balanceLessons === 'number' ? student.balanceLessons : 0,
      lessonRate: typeof student.lessonRate === 'number' ? student.lessonRate : 4500,
      createdAt: student.createdAt || new Date().toISOString(),
    };
    const phone = clip(student.phone, 30);
    if (phone) payload.phone = phone;
    const telegram = clip(student.telegram, 60);
    if (telegram) payload.telegram = telegram;
    const email = clip(student.email, 100);
    if (email) payload.email = email;
    const notes = clip(student.notes, 1000);
    if (notes) payload.notes = notes;
    if (student.userId) payload.userId = student.userId;

    const docRef = await addDoc(collection(db, STUDENTS_COLLECTION), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, STUDENTS_COLLECTION);
  }
}

export async function updateStudentProfile(
  studentId: string,
  updates: Partial<Omit<StudentProfile, 'id' | 'createdAt'>>
): Promise<void> {
  const path = `${STUDENTS_COLLECTION}/${studentId}`;
  try {
    const payload: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
    };
    if (updates.fullName !== undefined) payload.fullName = updates.fullName.trim().slice(0, 100);
    if (updates.level !== undefined) payload.level = updates.level;
    if (updates.preferredDiscipline !== undefined) payload.preferredDiscipline = updates.preferredDiscipline;
    if (updates.preferredFormat !== undefined) payload.preferredFormat = updates.preferredFormat;
    if (updates.phone !== undefined) payload.phone = updates.phone.trim().slice(0, 30);
    if (updates.telegram !== undefined) payload.telegram = updates.telegram.trim().slice(0, 60);
    if (updates.email !== undefined) payload.email = updates.email.trim().slice(0, 100);
    if (updates.notes !== undefined) payload.notes = updates.notes.trim().slice(0, 1000);
    if (typeof updates.balanceLessons === 'number') {
      payload.balanceLessons = Math.max(-20, Math.min(500, updates.balanceLessons));
    }
    if (typeof updates.lessonRate === 'number') {
      payload.lessonRate = Math.max(0, Math.min(100000, updates.lessonRate));
    }
    await updateDoc(doc(db, STUDENTS_COLLECTION, studentId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudentProfile(studentId: string): Promise<void> {
  const path = `${STUDENTS_COLLECTION}/${studentId}`;
  try {
    await deleteDoc(doc(db, STUDENTS_COLLECTION, studentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createLessonRecord(
  lesson: Omit<LessonRecord, 'id'>
): Promise<string> {
  try {
    const payload: Record<string, unknown> = {
      studentName: lesson.studentName.trim().slice(0, 100),
      discipline: lesson.discipline,
      format: lesson.format,
      lessonDate: lesson.lessonDate.slice(0, 50),
      durationMinutes: Math.max(15, Math.min(360, lesson.durationMinutes || 60)),
      status: lesson.status,
      isPaid: Boolean(lesson.isPaid),
      price: typeof lesson.price === 'number' ? Math.max(0, Math.min(500000, lesson.price)) : 4500,
      createdAt: lesson.createdAt || new Date().toISOString(),
    };
    if (lesson.bookingId) payload.bookingId = lesson.bookingId;
    if (lesson.studentId) payload.studentId = lesson.studentId;
    const lessonTime = clip(lesson.lessonTime, 20);
    if (lessonTime) payload.lessonTime = lessonTime;
    const homework = clip(lesson.homework, 1000);
    if (homework) payload.homework = homework;
    const teacherNotes = clip(lesson.teacherNotes, 1000);
    if (teacherNotes) payload.teacherNotes = teacherNotes;

    const docRef = await addDoc(collection(db, LESSONS_COLLECTION), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, LESSONS_COLLECTION);
  }
}

export async function updateLessonRecord(
  lessonId: string,
  updates: Partial<Omit<LessonRecord, 'id' | 'createdAt'>>
): Promise<void> {
  const path = `${LESSONS_COLLECTION}/${lessonId}`;
  try {
    const payload: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
    };
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.lessonDate !== undefined) payload.lessonDate = updates.lessonDate.slice(0, 50);
    if (updates.lessonTime !== undefined) payload.lessonTime = updates.lessonTime.slice(0, 20);
    if (updates.durationMinutes !== undefined) {
      payload.durationMinutes = Math.max(15, Math.min(360, updates.durationMinutes));
    }
    if (updates.price !== undefined) {
      payload.price = Math.max(0, Math.min(500000, updates.price));
    }
    if (updates.isPaid !== undefined) payload.isPaid = Boolean(updates.isPaid);
    if (updates.homework !== undefined) payload.homework = updates.homework.slice(0, 1000);
    if (updates.teacherNotes !== undefined) payload.teacherNotes = updates.teacherNotes.slice(0, 1000);

    await updateDoc(doc(db, LESSONS_COLLECTION, lessonId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLessonRecord(lessonId: string): Promise<void> {
  const path = `${LESSONS_COLLECTION}/${lessonId}`;
  try {
    await deleteDoc(doc(db, LESSONS_COLLECTION, lessonId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createTransactionRecord(
  tx: Omit<FinancialTransactionRecord, 'id'>
): Promise<string> {
  try {
    const payload: Record<string, unknown> = {
      type: tx.type,
      category: tx.category,
      amount: Math.max(1, Math.min(10000000, Math.round(tx.amount))),
      date: tx.date.slice(0, 30),
      description: tx.description.trim().slice(0, 300),
      createdAt: tx.createdAt || new Date().toISOString(),
    };
    if (tx.studentId) payload.studentId = tx.studentId;
    const studentName = clip(tx.studentName, 100);
    if (studentName) payload.studentName = studentName;
    if (tx.lessonId) payload.lessonId = tx.lessonId;
    if (tx.format) payload.format = tx.format;
    if (tx.paymentMethod) payload.paymentMethod = tx.paymentMethod;

    const docRef = await addDoc(collection(db, TRANSACTIONS_COLLECTION), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, TRANSACTIONS_COLLECTION);
  }
}

export async function deleteTransactionRecord(txId: string): Promise<void> {
  const path = `${TRANSACTIONS_COLLECTION}/${txId}`;
  try {
    await deleteDoc(doc(db, TRANSACTIONS_COLLECTION, txId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface StudioSubscriptionHandlers {
  onBookings: (items: BookingRecord[]) => void;
  onStudents: (items: StudentProfile[]) => void;
  onLessons: (items: LessonRecord[]) => void;
  onTransactions: (items: FinancialTransactionRecord[]) => void;
  onError: (err: Error) => void;
}

export function subscribeToStudioData(handlers: StudioSubscriptionHandlers): () => void {
  if (!auth.currentUser) {
    return () => {};
  }

  const unsubs: Unsubscribe[] = [];

  const qBookings = query(collection(db, BOOKINGS_COLLECTION), orderBy('createdAt', 'desc'), limit(150));
  unsubs.push(
    onSnapshot(
      qBookings,
      (snap) => {
        handlers.onBookings(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) }))
        );
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, BOOKINGS_COLLECTION);
        } catch (wrapped) {
          handlers.onError(wrapped as Error);
        }
      }
    )
  );

  const qStudents = query(collection(db, STUDENTS_COLLECTION), orderBy('createdAt', 'desc'), limit(150));
  unsubs.push(
    onSnapshot(
      qStudents,
      (snap) => {
        handlers.onStudents(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StudentProfile, 'id'>) }))
        );
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, STUDENTS_COLLECTION);
        } catch (wrapped) {
          handlers.onError(wrapped as Error);
        }
      }
    )
  );

  const qLessons = query(collection(db, LESSONS_COLLECTION), orderBy('lessonDate', 'desc'), limit(200));
  unsubs.push(
    onSnapshot(
      qLessons,
      (snap) => {
        handlers.onLessons(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LessonRecord, 'id'>) }))
        );
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, LESSONS_COLLECTION);
        } catch (wrapped) {
          handlers.onError(wrapped as Error);
        }
      }
    )
  );

  const qTransactions = query(
    collection(db, TRANSACTIONS_COLLECTION),
    orderBy('date', 'desc'),
    limit(250)
  );
  unsubs.push(
    onSnapshot(
      qTransactions,
      (snap) => {
        handlers.onTransactions(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<FinancialTransactionRecord, 'id'>),
          }))
        );
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, TRANSACTIONS_COLLECTION);
        } catch (wrapped) {
          handlers.onError(wrapped as Error);
        }
      }
    )
  );

  return () => {
    unsubs.forEach((u) => u());
  };
}

export async function seedStudioDemoData(
  demoStudents: Omit<StudentProfile, 'id'>[],
  demoLessons: Omit<LessonRecord, 'id'>[],
  demoTransactions: Omit<FinancialTransactionRecord, 'id'>[],
  demoBookings: Omit<BookingRecord, 'id'>[]
): Promise<void> {
  await Promise.all([
    ...demoStudents.map((s) => createStudentProfile(s)),
    ...demoLessons.map((l) => createLessonRecord(l)),
    ...demoTransactions.map((t) => createTransactionRecord(t)),
    ...demoBookings.map((b) => createBookingInFirestore(b)),
  ]);
}
