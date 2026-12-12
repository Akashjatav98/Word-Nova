import React from 'react';
import { Award, Calendar, LayoutGrid, Play, Settings } from 'lucide-react';
import type { TranslationStrings } from '../data/locales';

export type NavTab = 'home' | 'levels' | 'daily' | 'awards' | 'settings';

interface BottomNavProps {
  activeTab: NavTab;
  dailyDot: boolean;
  strings: TranslationStrings;
  onSelect: (tab: NavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  dailyDot,
  strings,
  onSelect,
}) => {
  const items: { id: NavTab; label: string; icon: React.ReactNode; badge?: boolean }[] = [
    { id: 'home', label: strings.navHome, icon: <Play className="h-5 w-5" /> },
    { id: 'levels', label: strings.navLevels, icon: <LayoutGrid className="h-5 w-5" /> },
    { id: 'daily', label: strings.navDaily, icon: <Calendar className="h-5 w-5" />, badge: dailyDot },
    { id: 'awards', label: strings.navAwards, icon: <Award className="h-5 w-5" /> },
    { id: 'settings', label: strings.navSettings, icon: <Settings className="h-5 w-5" /> },
  ];

  return (
    <nav
      aria-label="Main navigation"
      className="shrink-0 w-full border-t backdrop-blur-md z-30"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="max-w-xl mx-auto grid grid-cols-5 h-15">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className="relative min-w-0 overflow-hidden flex flex-col items-center justify-center gap-0.5 min-h-[48px] px-0.5 transition-colors"
              style={{
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
              }}
            >
              <span className="relative">
                {item.icon}
                {item.badge && (
                  <span
                    className="absolute -top-0.5 -right-1 h-2 w-2 rounded-full"
                    style={{ backgroundColor: 'var(--gold)' }}
                  />
                )}
              </span>
              <span className={`max-w-full truncate text-[10px] tracking-tight whitespace-nowrap ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
              {isActive && (
                <span
                  className="absolute top-0 h-0.5 w-8 rounded-full"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
