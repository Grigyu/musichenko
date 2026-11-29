import React, { useState } from 'react';
import { Volume2, Play, Music2 } from 'lucide-react';
import { NOTE_FREQUENCIES, playPianoNote, playLyricalArpeggio } from '../utils/audioPiano';

interface WhiteKeyDef {
  note: string;
  label: string;
  sharpAfter?: { note: string; label: string };
}

const PIANO_OCTAVE_KEYS: WhiteKeyDef[] = [
  { note: 'C4', label: 'До', sharpAfter: { note: 'C#4', label: 'C#' } },
  { note: 'D4', label: 'Ре', sharpAfter: { note: 'D#4', label: 'D#' } },
  { note: 'E4', label: 'Ми' },
  { note: 'F4', label: 'Фа', sharpAfter: { note: 'F#4', label: 'F#' } },
  { note: 'G4', label: 'Соль', sharpAfter: { note: 'G#4', label: 'G#' } },
  { note: 'A4', label: 'Ля', sharpAfter: { note: 'A#4', label: 'A#' } },
  { note: 'B4', label: 'Си' },
  { note: 'C5', label: 'До', sharpAfter: { note: 'C#5', label: 'C#' } },
  { note: 'D5', label: 'Ре', sharpAfter: { note: 'D#5', label: 'D#' } },
  { note: 'E5', label: 'Ми' },
  { note: 'F5', label: 'Фа', sharpAfter: { note: 'F#5', label: 'F#' } },
  { note: 'G5', label: 'Соль' },
];

export const InteractivePianoKeys: React.FC = () => {
  const [activeNote, setActiveNote] = useState<string | null>(null);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);

  const handlePressNote = (note: string) => {
    setActiveNote(note);
    playPianoNote(note, 2.2, 0.24);
    setTimeout(() => {
      setActiveNote((prev) => (prev === note ? null : prev));
    }, 320);
  };

  const handlePlayArpeggio = () => {
    if (isPlayingDemo) return;
    setIsPlayingDemo(true);
    playLyricalArpeggio();
    const seq = [
      { note: 'C4', delay: 0 },
      { note: 'G4', delay: 160 },
      { note: 'D#5', delay: 320 },
      { note: 'G5', delay: 480 },
      { note: 'F5', delay: 720 },
      { note: 'D#5', delay: 960 },
      { note: 'C5', delay: 1200 },
    ];
    seq.forEach(({ note, delay }) => {
      setTimeout(() => setActiveNote(note), delay);
    });
    setTimeout(() => {
      setActiveNote(null);
      setIsPlayingDemo(false);
    }, 1650);
  };

  const activeFreq = activeNote ? NOTE_FREQUENCIES[activeNote] : null;

  return (
    <div className="bg-[#F7F7F7] border border-[#DDDDDD] rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white border border-[#DDDDDD] flex items-center justify-center text-[#FF385C] shrink-0">
            <Music2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#222222]">
              Сыграйте прямо на рояле студии
            </h3>
            <p className="text-xs text-[#6A6A6A]">
              {activeNote && activeFreq ? (
                <span className="font-mono-num text-[#222222] font-semibold">
                  Звучит {activeNote} · {activeFreq.toFixed(2)} Гц
                </span>
              ) : (
                'Нажмите на белые или чёрные клавиши · Ми первой октавы (E4) = 329.63 Гц'
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePlayArpeggio}
          disabled={isPlayingDemo}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-[#F0F0F0] border border-[#222222] text-xs font-semibold text-[#222222] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          {isPlayingDemo ? (
            <Volume2 className="w-3.5 h-3.5 text-[#FF385C] animate-pulse" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-[#222222]" />
          )}
          <span>{isPlayingDemo ? 'Звучит пассаж...' : 'Прослушать арпеджио'}</span>
        </button>
      </div>

      {/* Playable Grand Keyboard with White + Black Keys */}
      <div className="relative select-none bg-[#222222] p-2.5 rounded-xl shadow-inner">
        <div className="grid grid-cols-12 gap-1 relative h-32 sm:h-36">
          {PIANO_OCTAVE_KEYS.map((key) => {
            const isWhiteActive = activeNote === key.note;
            const sharp = key.sharpAfter;
            const isSharpActive = sharp && activeNote === sharp.note;

            return (
              <div key={key.note} className="relative h-full">
                {/* White Key */}
                <button
                  type="button"
                  onMouseDown={() => handlePressNote(key.note)}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    handlePressNote(key.note);
                  }}
                  aria-label={`Нота ${key.label} ${key.note}`}
                  className={`w-full h-full rounded-b-lg flex flex-col items-center justify-end pb-2 transition-all duration-75 cursor-pointer border-b-4 ${
                    isWhiteActive
                      ? 'bg-[#FFE4E9] border-[#FF385C] translate-y-0.5 text-[#FF385C]'
                      : 'bg-white border-[#D4D4D4] hover:bg-[#FAFAFA] text-[#6A6A6A]'
                  }`}
                >
                  <span className="text-[10px] sm:text-[11px] font-bold leading-none">
                    {key.label}
                  </span>
                  <span className="text-[9px] font-mono-num opacity-70 mt-0.5 hidden sm:inline">
                    {key.note}
                  </span>
                </button>

                {/* Black Sharp Key */}
                {sharp && (
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      handlePressNote(sharp.note);
                    }}
                    onTouchStart={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handlePressNote(sharp.note);
                    }}
                    aria-label={`Нота ${sharp.note}`}
                    className={`absolute top-0 -right-[28%] w-[56%] h-[60%] z-10 rounded-b-md border-b-4 transition-all duration-75 cursor-pointer shadow-md ${
                      isSharpActive
                        ? 'bg-[#FF385C] border-[#BD1E59] translate-y-0.5'
                        : 'bg-[#222222] border-black hover:bg-[#3A3A3A]'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
