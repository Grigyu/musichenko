import React, { useState } from 'react';
import { Volume2, Sparkles } from 'lucide-react';
import { playPianoNote, playLyricalArpeggio } from '../utils/audioPiano';

interface PianoKey {
  note: string;
  name: string;
  isBlack?: boolean;
}

const KEYS: PianoKey[] = [
  { note: 'C4', name: 'До' },
  { note: 'D4', name: 'Ре' },
  { note: 'E4', name: 'Ми' },
  { note: 'F4', name: 'Фа' },
  { note: 'G4', name: 'Соль' },
  { note: 'A4', name: 'Ля' },
  { note: 'B4', name: 'Си' },
  { note: 'C5', name: 'До²' },
];

export const InteractivePianoKeys: React.FC = () => {
  const [activeNote, setActiveNote] = useState<string | null>(null);

  const handleKeyClick = (note: string) => {
    setActiveNote(note);
    playPianoNote(note);
    setTimeout(() => setActiveNote(null), 300);
  };

  const handlePlayDemo = () => {
    playLyricalArpeggio();
    // Flash sequence visually
    const notes = ['C4', 'G4', 'C5', 'E5', 'G5'];
    notes.forEach((n, idx) => {
      setTimeout(() => {
        setActiveNote(n);
        setTimeout(() => setActiveNote(null), 250);
      }, idx * 200);
    });
  };

  return (
    <div className="w-full bg-[#13171f]/80 border border-white/10 rounded-2xl p-4 sm:p-5 backdrop-blur-md">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#d4af37] font-semibold">
            <Volume2 className="w-4 h-4" />
            <span>Интерактивный акустический рояль</span>
          </div>
          <p className="text-sm text-slate-300 mt-0.5">
            Нажмите на клавиши или послушайте звучание инструмента
          </p>
        </div>

        <button
          onClick={handlePlayDemo}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#d4af37] hover:text-[#fff] bg-[#d4af37]/10 hover:bg-[#d4af37]/20 border border-[#d4af37]/30 rounded-lg transition-colors cursor-pointer shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Послушать аккорд</span>
        </button>
      </div>

      {/* Piano Keys Strip */}
      <div className="relative flex justify-center items-stretch h-24 sm:h-28 gap-1 bg-[#090b0e] p-2 rounded-xl border border-white/5 select-none overflow-hidden">
        {KEYS.map((k) => {
          const isActive = activeNote === k.note;
          return (
            <button
              key={k.note}
              type="button"
              onClick={() => handleKeyClick(k.note)}
              aria-label={`Клавиша фортепиано ${k.name} (${k.note})`}
              className={`flex-1 flex flex-col justify-end items-center pb-2 rounded-md transition-all duration-100 cursor-pointer ${
                isActive
                  ? 'bg-[#e6c352] text-slate-950 scale-[0.98] shadow-inner'
                  : 'bg-white hover:bg-slate-100 text-slate-700 shadow-sm'
              }`}
            >
              <span className="text-[11px] font-semibold tracking-tight">{k.name}</span>
              <span className="text-[9px] text-slate-400 font-mono opacity-80">{k.note}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-2.5 text-center text-xs text-slate-400">
        Уроки в студии проходят за настоящим концертным роялем на Краснопресненской
      </div>
    </div>
  );
};
