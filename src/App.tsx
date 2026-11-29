import React, { useEffect, useState } from 'react';
import { Award, Calendar, Check, Music, Send, Video } from 'lucide-react';
import { Header } from './components/Header';
import { HeroGallery } from './components/HeroGallery';
import { StickyBookingCard } from './components/StickyBookingCard';
import { InteractivePianoKeys } from './components/InteractivePianoKeys';
import { DirectionsSection } from './components/DirectionsSection';
import { QuickLinksHub } from './components/QuickLinksHub';
import { LeadMagnetBanner } from './components/LeadMagnetBanner';
import { ReviewsSection } from './components/ReviewsSection';
import { StudioSection } from './components/StudioSection';
import { BookingModal } from './components/BookingModal';
import { Footer } from './components/Footer';
import { StudioBackend } from './components/StudioBackend';
import { PROFILE_INFO } from './data/profileData';
import { BookingRequest, formatUrlForCopy } from './utils/booking';

type ViewMode = 'public' | 'studio';
type WorkspaceTab = 'overview' | 'bookings' | 'students' | 'finance';

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('public');
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('overview');
  const [selectedDiscipline, setSelectedDiscipline] =
    useState<BookingRequest['discipline']>('piano');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const openWorkspace = (tab: WorkspaceTab = 'overview') => {
    setWorkspaceTab(tab);
    setViewMode('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyLink = () => {
    const url = formatUrlForCopy('musichenko');
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(url);
    }
    setToastMessage('Ссылка на визитку скопирована: syncmusic.ru/musichenko/');
    setTimeout(() => setToastMessage(null), 3200);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.ctrlKey || e.metaKey;
      if (isCmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setWorkspaceTab('overview');
        setViewMode((prev) => (prev === 'studio' ? 'public' : 'studio'));
      } else if (isCmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setWorkspaceTab('bookings');
        setViewMode((prev) => (prev === 'studio' ? 'public' : 'studio'));
      }
    };

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('dashboard') === '1' || params.get('stats') === '1') {
        setWorkspaceTab('overview');
        setViewMode('studio');
      } else if (params.get('admin') === '1') {
        setWorkspaceTab('bookings');
        setViewMode('studio');
      }
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, []);

  if (viewMode === 'studio') {
    return (
      <StudioBackend
        initialTab={workspaceTab}
        onExitWorkspace={() => setViewMode('public')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#222222] flex flex-col pb-16 sm:pb-0">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 right-4 z-50 flex items-center gap-2 bg-[#222222] text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg">
          <Check className="w-4 h-4 text-[#008A05] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navigation (Strict 3-Zone Contract) */}
      <Header
        onOpenBooking={() => setIsBookingModalOpen(true)}
        onOpenStudioWorkspace={() => openWorkspace('overview')}
      />

      <main className="flex-1">
        {/* Listing Title + 5-Photo Editorial Mosaic */}
        <HeroGallery onCopyLink={handleCopyLink} />

        {/* Classic Airbnb 2-Column Listing Split */}
        <div className="max-w-6xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1.55fr)_380px] gap-10 lg:gap-12 items-start">
          {/* Left Editorial Content Column */}
          <div className="min-w-0">
            {/* Host Introduction Strip */}
            <div className="pb-7 border-b border-[#EBEBEB] flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#222222] tracking-tight">
                  Индивидуальные занятия и концерты · Ведёт {PROFILE_INFO.name}
                </h2>
                <p className="text-sm text-[#6A6A6A] mt-1">
                  {PROFILE_INFO.experienceYears} лет опыта · {PROFILE_INFO.studentsCount} учеников · Рояль Steinway · Вокал & Самоаккомпанемент
                </p>
              </div>
              <img
                src={PROFILE_INFO.images.avatar}
                alt={PROFILE_INFO.name}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-full object-cover object-top border border-[#DDDDDD] shrink-0"
              />
            </div>

            {/* 3 Airbnb Feature Highlights */}
            <div className="py-7 border-b border-[#EBEBEB] space-y-5">
              <div className="flex items-start gap-4">
                <Award className="w-6 h-6 text-[#222222] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#222222]">
                    Суперпедагог 5.0 на Профи.ру и Яндекс.Картах
                  </h3>
                  <p className="text-sm text-[#6A6A6A] mt-0.5">
                    Бережная авторская методика: постановка свободных рук и голоса без скучных гамм и мышечных зажимов.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Music className="w-6 h-6 text-[#222222] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#222222]">
                    Акустический рояль на Краснопресненской наб., 2/1
                  </h3>
                  <p className="text-sm text-[#6A6A6A] mt-0.5">
                    Студия «i Play Piano» в центре Москвы с панорамными окнами на Москва-реку и профессиональным звуком.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Video className="w-6 h-6 text-[#222222] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#222222]">
                    Живые онлайн-уроки по всему миру
                  </h3>
                  <p className="text-sm text-[#6A6A6A] mt-0.5">
                    Две студийные камеры (крупный план рук на клавиатуре + педагог) и конденсаторный микрофон без задержек звука.
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Playable Piano Widget */}
            <div className="py-8">
              <InteractivePianoKeys />
            </div>

            {/* Learning Programs & Pricing */}
            <DirectionsSection
              selectedDiscipline={selectedDiscipline}
              onSelectDirection={(disc) => {
                setSelectedDiscipline(disc);
                if (window.innerWidth < 1024) {
                  setIsBookingModalOpen(true);
                }
              }}
            />

            {/* Complete 12-Link Directory Hub */}
            <QuickLinksHub />
          </div>

          {/* Right Sticky Airbnb Reservation Card */}
          <aside className="lg:sticky lg:top-24">
            <StickyBookingCard
              selectedDiscipline={selectedDiscipline}
              onDisciplineChange={setSelectedDiscipline}
            />
          </aside>
        </div>

        {/* High-Conversion Trial Banner */}
        <LeadMagnetBanner onOpenBooking={() => setIsBookingModalOpen(true)} />

        {/* Verified Reviews & 5.0 Sub-Category Bars */}
        <ReviewsSection />

        {/* Studio Location & Maps */}
        <StudioSection
          onOpenBooking={() => {
            setSelectedDiscipline('piano');
            setIsBookingModalOpen(true);
          }}
        />
      </main>

      {/* Airbnb Light Footer */}
      <Footer
        onCopyLink={handleCopyLink}
        onOpenStudioWorkspace={() => openWorkspace('overview')}
      />

      {/* Compact Mobile Bottom Action Bar (< 15% mobile height) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DDDDDD] px-4 py-2.5 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setIsBookingModalOpen(true)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl airbnb-cta-gradient text-white text-xs font-semibold cursor-pointer"
        >
          <Calendar className="w-4 h-4" />
          <span>Записаться</span>
        </button>

        <a
          href={PROFILE_INFO.contacts.telegramPersonal}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#222222] text-white text-xs font-semibold"
        >
          <Send className="w-4 h-4" />
          <span>Telegram</span>
        </a>
      </div>

      {/* Interactive Booking Modal for Header & Mobile CTAs */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        initialDiscipline={selectedDiscipline}
      />
    </div>
  );
}
