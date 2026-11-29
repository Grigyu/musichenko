import React, { useState } from 'react';
import { X, Server, Check, Copy, FolderTree } from 'lucide-react';

interface HostingGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HostingGuideModal: React.FC<HostingGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copiedCmd, setCopiedCmd] = useState(false);

  if (!isOpen) return null;

  const copyBuildCommand = () => {
    navigator.clipboard?.writeText('npm run build');
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-[#DDDDDD] rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-6">
        <div className="px-6 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Server className="w-5 h-5 text-[#FF385C]" />
            <div>
              <h2 className="text-base font-bold text-[#222222]">
                Перенос на хостинг sweb.ru (syncmusic.ru/musichenko/)
              </h2>
              <p className="text-xs text-[#6A6A6A]">
                Инструкция публикации статической сборки в подпапку
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#F7F7F7] text-[#222222] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-sm text-[#222222]">
          <div className="p-4 rounded-xl bg-[#F7F7F7] border border-[#DDDDDD]">
            <div className="text-xs font-bold uppercase tracking-wider text-[#6A6A6A] mb-1.5">
              1. Сборка проекта
            </div>
            <p className="text-xs text-[#484848] mb-3">
              В конфигурации <code>vite.config.ts</code> уже включён <code>base: './'</code> и копирование изображений в <code>dist/src/assets/</code>.
            </p>
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#222222] text-white font-mono text-xs">
              <span>npm run build</span>
              <button
                type="button"
                onClick={copyBuildCommand}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 text-white text-[11px] cursor-pointer"
              >
                {copiedCmd ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCmd ? 'Скопировано' : 'Копировать'}</span>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-[#DDDDDD] space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6A6A6A]">
              <FolderTree className="w-4 h-4 text-[#FF385C]" />
              <span>2. Загрузка на SpaceWeb (sweb.ru)</span>
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#484848] leading-relaxed">
              <li>Откройте панель управления <strong>sweb.ru → Файловый менеджер</strong> (или SFTP).</li>
              <li>Перейдите в корневую директорию домена <code>syncmusic.ru/public_html/</code>.</li>
              <li>Создайте папку <code>musichenko</code> (если ещё не создана).</li>
              <li>Загрузите всё содержимое папки <code>dist/</code> (включая <code>index.html</code>, <code>assets/</code> и <code>src/assets/</code>) внутрь <code>/public_html/musichenko/</code>.</li>
            </ol>
          </div>

          <div className="p-4 rounded-xl bg-[#ECF8ED] border border-[#CBE9CE] text-xs text-[#1E4620]">
            <strong>3. Firebase Auth:</strong> чтобы вход администратора через Google работал на боевом домене, добавьте домен <code>syncmusic.ru</code> в Firebase Console → Authentication → Settings → Authorized domains.
          </div>
        </div>
      </div>
    </div>
  );
};
