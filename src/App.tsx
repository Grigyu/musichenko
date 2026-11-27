import React, { useState } from 'react';
import { Header } from './components/Header';
import { HeroCard } from './components/HeroCard';
import { InteractivePianoKeys } from './components/InteractivePianoKeys';
import { QuickLinksHub } from './components/QuickLinksHub';
import { DirectionsSection } from './components/DirectionsSection';
import { LeadMagnetBanner } from './components/LeadMagnetBanner';
import { ReviewsSection } from './components/ReviewsSection';
import { StudioSection } from './components/StudioSection';
import { BookingModal } from './components/BookingModal';
import { Footer } from './components/Footer';
import { BookingRequest, formatUrlForCopy } from './utils/booking';
import { Calendar, Send, Check } from 'lucide-react';
import { PROFILE_INFO } from './data/profileData';

export default function App() {
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedDiscipline, setSelectedDiscipline] = useState<BookingRequest['discipline']>('piano');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const handleOpenBooking = (discipline: BookingRequest['discipline'] = 'piano') => {
    setSelectedDiscipline(discipline);
    setIsBookingOpen(true);
  };

  const handleCloseBooking = () => {
    setIsBookingOpen(false);
  };

  const handleCopyLink = () => {
    const url = formatUrlForCopy('musichenko');
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(url);
    }
    setToastMessage('Ссылка на визитку скопирована: syncmusic.ru/musichenko/');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3500);
  };

  return (
    <div className="min-h-screen bg-[#0c0e12] text-slate-100 flex flex-col font-sans selection:bg-[#d4af37]/30 selection:text-white pb-20 sm:pb-0">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-20 right-4 z-50 flex items-center gap-2 bg-[#1b212d] border border-[#d4af37]/50 text-white text-xs px-4 py-3 rounded-xl shadow-2xl animate-fade-in">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation Top Bar */}
      <Header onOpenBooking={() => handleOpenBooking('consultation')} />

      {/* Main Content Area */}
      <main className="flex-1">
        {/* Hero Digital Business Card */}
        <HeroCard
          onOpenBooking={() => handleOpenBooking('piano')}
          onCopyLink={handleCopyLink}
        />

        {/* Interactive Piano Experience */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-12">
          <InteractivePianoKeys />
        </div>

        {/* All Requested Links & Profiles Directory */}
        <QuickLinksHub />

        {/* Learning Disciplines */}
        <DirectionsSection onSelectDirection={(disc) => handleOpenBooking(disc)} />

        {/* Lead Magnet: Diagnostic / Trial Lesson */}
        <LeadMagnetBanner onOpenBooking={() => handleOpenBooking('consultation')} />

        {/* Social Proof & Reviews */}
        <ReviewsSection />

        {/* Studio on Krasnopresnenskaya Embankment */}
        <StudioSection onOpenBooking={() => handleOpenBooking('piano')} />
      </main>

      {/* Footer */}
      <Footer onCopyLink={handleCopyLink} />

      {/* Floating Slim Mobile Action Bar (Strictly < 15% mobile viewport cap) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0c0e12]/95 backdrop-blur-md border-t border-white/10 px-4 py-2.5 flex items-center gap-2 shadow-2xl">
        <button
          onClick={() => handleOpenBooking('consultation')}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-slate-950 bg-[#d4af37] active:scale-[0.98] rounded-xl shadow-md cursor-pointer"
        >
          <Calendar className="w-4 h-4" />
          <span>Записаться на урок</span>
        </button>

        <a
          href={PROFILE_INFO.contacts.telegramPersonal}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-white bg-sky-600 active:scale-[0.98] rounded-xl shadow-md"
        >
          <Send className="w-4 h-4" />
          <span>Telegram</span>
        </a>
      </div>

      {/* High-Converting Interactive Booking Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={handleCloseBooking}
        initialDiscipline={selectedDiscipline}
      />
    </div>
  );
}
