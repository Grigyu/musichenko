import React from 'react';
import {
  Send,
  MessageSquareHeart,
  Youtube,
  Instagram,
  Music,
  Globe,
  Award,
  MapPin,
  Star,
  ArrowUpRight,
  AlertTriangle,
  Share2,
} from 'lucide-react';
import { PROFILE_INFO } from '../data/profileData';

interface DirectoryItem {
  title: string;
  subtitle: string;
  href: string;
  icon: React.ReactNode;
  note?: string;
}

export const QuickLinksHub: React.FC = () => {
  const { contacts } = PROFILE_INFO;

  const items: DirectoryItem[] = [
    {
      title: 'Telegram-канал Маргариты',
      subtitle: contacts.telegramUsername + ' · Запись и заметки',
      href: contacts.telegramPersonal,
      icon: <Send className="w-4 h-4 text-[#0088CC]" />,
    },
    {
      title: 'Канал с отзывами в Telegram',
      subtitle: '@musichenko_otzyvy · Живые истории',
      href: contacts.telegramReviews,
      icon: <MessageSquareHeart className="w-4 h-4 text-[#FF385C]" />,
    },
    {
      title: 'Профи.ру — Фортепиано',
      subtitle: 'Профиль MuzychenkoMM · Оценка 5.0',
      href: contacts.profiPiano,
      icon: <Award className="w-4 h-4 text-[#222222]" />,
    },
    {
      title: 'Профи.ру — Вокал',
      subtitle: 'Профиль DirektorenkoYV · Отзывы',
      href: contacts.profiVocal,
      icon: <Award className="w-4 h-4 text-[#222222]" />,
    },
    {
      title: 'YouTube @iplaypianoru',
      subtitle: 'Концертные выступления и разборы',
      href: contacts.youtube,
      icon: <Youtube className="w-4 h-4 text-[#FF0000]" />,
    },
    {
      title: 'Instagram @iplaypianoru',
      subtitle: 'Закулисье студии и короткие ролики',
      href: contacts.instagram,
      icon: <Instagram className="w-4 h-4 text-[#E1306C]" />,
    },
    {
      title: 'TikTok @margarita.musichenko',
      subtitle: 'Лайфхаки по ритму и технике игры',
      href: contacts.tiktok,
      icon: <Music className="w-4 h-4 text-[#222222]" />,
    },
    {
      title: 'ВКонтакте · vk.ru/iplaypiano',
      subtitle: 'Сообщество студии и анонсы концертов',
      href: contacts.vk,
      icon: <Share2 className="w-4 h-4 text-[#0077FF]" />,
    },
    {
      title: 'Facebook · Студия и события',
      subtitle: 'Официальная страница Маргариты',
      href: contacts.facebook,
      icon: <Globe className="w-4 h-4 text-[#1877F2]" />,
    },
    {
      title: 'Яндекс.Карты — Студия',
      subtitle: 'Краснопресненская наб., 2/1 · Рейтинг 5.0',
      href: contacts.yandexMaps,
      icon: <MapPin className="w-4 h-4 text-[#FF385C]" />,
    },
    {
      title: 'Отзывы на Google Картах',
      subtitle: 'Проверенные отзывы учеников',
      href: contacts.googleMaps,
      icon: <Star className="w-4 h-4 text-[#008A05]" />,
    },
    {
      title: 'Официальный сайт iplaypiano.ru',
      subtitle: 'http://iplaypiano.ru',
      href: contacts.website,
      icon: <Globe className="w-4 h-4 text-[#6A6A6A]" />,
      note: 'Не открывается в РФ с октября без VPN',
    },
  ];

  return (
    <section id="contacts" className="py-10 border-t border-[#EBEBEB]">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-[#222222]">
          Все контакты, каналы и профили
        </h2>
        <p className="text-sm text-[#6A6A6A] mt-1">
          Переходите в удобный канал или читайте независимые отзывы на картах и Профи.ру
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {items.map((item) => (
          <a
            key={item.title}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group p-4 rounded-xl bg-white border border-[#DDDDDD] hover:border-[#222222] hover:bg-[#F7F7F7] transition-all flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#F7F7F7] group-hover:bg-white border border-[#EBEBEB] flex items-center justify-center shrink-0 mt-0.5">
                {item.icon}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#222222] truncate">
                  {item.title}
                </div>
                <div className="text-xs text-[#6A6A6A] truncate mt-0.5">
                  {item.subtitle}
                </div>
                {item.note && (
                  <div className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B45309] mt-1.5">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span>{item.note}</span>
                  </div>
                )}
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#6A6A6A] group-hover:text-[#222222] shrink-0 mt-1 transition-colors" />
          </a>
        ))}
      </div>
    </section>
  );
};
