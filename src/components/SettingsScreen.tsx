import React, { useState } from 'react';
import {
  Bell,
  Clock,
  Globe,
  HelpCircle,
  Info,
  RotateCcw,
  Share2,
  ShieldCheck,
  Sparkles,
  Type,
  Vibrate,
  Volume2,
  X,
} from 'lucide-react';
import { LANGUAGES, type TranslationStrings } from '../data/locales';
import type { GameSettings, LanguageCode, ThemeId } from '../types/game';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsScreenProps {
  settings: GameSettings;
  strings: TranslationStrings;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onToggleDailyReminder: (enabled: boolean, hour: number, minute: number) => void;
  onTestReminder: () => void;
  onOpenHowTo: () => void;
  onShare: () => void;
  onResetProgress: () => void;
}

const THEMES: { id: ThemeId; swatch: string }[] = [
  { id: 'paper', swatch: '#3b4fe4' },
  { id: 'forest', swatch: '#059669' },
  { id: 'ocean', swatch: '#0284c7' },
  { id: 'clay', swatch: '#ea580c' },
  { id: 'contrast', swatch: '#000000' },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  strings,
  onUpdateSettings,
  onToggleDailyReminder,
  onTestReminder,
  onOpenHowTo,
  onShare,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const handleResetTap = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
    } else {
      setConfirmReset(false);
      onResetProgress();
    }
  };

  const timeValue = `${String(settings.dailyReminderHour).padStart(2, '0')}:${String(
    settings.dailyReminderMinute,
  ).padStart(2, '0')}`;

  return (
    <div className="h-full w-full min-w-0 max-w-2xl mx-auto px-3.5 sm:px-5 pt-3 pb-4 flex flex-col overflow-hidden">
      <header className="flex items-center justify-between min-h-[44px] shrink-0">
        <h1 className="font-display text-xl font-bold tracking-tight truncate">
          {strings.settings}
        </h1>
        <span className="text-xs font-mono-num font-semibold shrink-0" style={{ color: 'var(--text-secondary)' }}>
          v1.0.0
        </span>
      </header>

      <div className="mt-3 flex-1 min-w-0 overflow-y-auto overflow-x-hidden space-y-4 pb-2">
        {/* Daily Challenge Notifications */}
        <section className="w-full min-w-0 space-y-1.5">
          <h2 className="px-1 text-xs font-bold tracking-wide truncate" style={{ color: 'var(--text-secondary)' }}>
            {strings.sectionNotifications}
          </h2>
          <div
            className="w-full min-w-0 rounded-2xl divide-y overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <ToggleRow
              icon={<Bell className="h-4.5 w-4.5" />}
              label={strings.dailyNotifications}
              checked={settings.dailyReminderEnabled}
              onToggle={() =>
                onToggleDailyReminder(
                  !settings.dailyReminderEnabled,
                  settings.dailyReminderHour,
                  settings.dailyReminderMinute,
                )
              }
            />
            <div
              className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-3"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Clock className="h-4.5 w-4.5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
                <label htmlFor="reminder-time" className="text-sm font-semibold truncate">
                  {strings.reminderTime}
                </label>
              </div>
              <div className="flex items-center gap-2 shrink-0 ms-auto">
                <input
                  id="reminder-time"
                  type="time"
                  value={timeValue}
                  onChange={(e) => {
                    const [hStr, mStr] = e.target.value.split(':');
                    const h = Number(hStr);
                    const m = Number(mStr);
                    if (!Number.isNaN(h) && !Number.isNaN(m)) {
                      onUpdateSettings({ dailyReminderHour: h, dailyReminderMinute: m });
                      if (settings.dailyReminderEnabled) {
                        onToggleDailyReminder(true, h, m);
                      }
                    }
                  }}
                  className="min-h-[36px] rounded-xl px-2.5 text-xs sm:text-sm font-mono-num font-semibold outline-none"
                  style={{
                    backgroundColor: 'var(--bg-cell)',
                    color: 'var(--text-primary)',
                  }}
                />
                <button
                  type="button"
                  onClick={onTestReminder}
                  className="min-h-[36px] rounded-xl px-3 text-xs font-semibold whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                  }}
                >
                  {strings.testNotification}
                </button>
              </div>
            </div>
            <div
              className="px-3.5 py-2.5 text-[11px] leading-relaxed"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              {strings.dailyReminderHint}
            </div>
          </div>
        </section>

        {/* Gameplay & Accessibility */}
        <section className="w-full min-w-0 space-y-1.5">
          <h2 className="px-1 text-xs font-bold tracking-wide truncate" style={{ color: 'var(--text-secondary)' }}>
            {strings.sectionGameplay}
          </h2>
          <div
            className="w-full min-w-0 rounded-2xl divide-y overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <ToggleRow
              icon={<Volume2 className="h-4.5 w-4.5" />}
              label={strings.sound}
              checked={settings.soundEnabled}
              onToggle={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            />
            <ToggleRow
              icon={<Vibrate className="h-4.5 w-4.5" />}
              label={strings.haptics}
              checked={settings.hapticsEnabled}
              onToggle={() => onUpdateSettings({ hapticsEnabled: !settings.hapticsEnabled })}
            />
            <ToggleRow
              icon={<Type className="h-4.5 w-4.5" />}
              label={strings.largeText}
              checked={settings.largeText}
              onToggle={() => onUpdateSettings({ largeText: !settings.largeText })}
            />
            <ToggleRow
              icon={<Clock className="h-4.5 w-4.5" />}
              label={strings.showTimer}
              checked={settings.timerVisible}
              onToggle={() => onUpdateSettings({ timerVisible: !settings.timerVisible })}
            />
            <ToggleRow
              icon={<Sparkles className="h-4.5 w-4.5" />}
              label={strings.matchEffects}
              checked={settings.animationsEnabled}
              onToggle={() => onUpdateSettings({ animationsEnabled: !settings.animationsEnabled })}
            />
          </div>
        </section>

        {/* Board Themes */}
        <section className="w-full min-w-0 space-y-1.5">
          <h2 className="px-1 text-xs font-bold tracking-wide truncate" style={{ color: 'var(--text-secondary)' }}>
            {strings.boardTheme}
          </h2>
          <div
            className="w-full min-w-0 rounded-2xl p-3.5 flex flex-col gap-2 overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="grid grid-cols-5 gap-1.5 w-full min-w-0">
              {THEMES.map((th) => {
                const active = settings.boardTheme === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => onUpdateSettings({ boardTheme: th.id })}
                    className="min-w-0 min-h-[52px] flex flex-col items-center justify-center gap-1 rounded-xl p-1 transition-transform active:scale-95 overflow-hidden"
                    style={{
                      backgroundColor: 'var(--bg-cell)',
                      outline: active ? '2px solid var(--accent)' : 'none',
                      outlineOffset: '-2px',
                    }}
                  >
                    <span
                      className="h-4.5 w-4.5 rounded-full border border-white/30 shrink-0"
                      style={{ backgroundColor: th.swatch }}
                    />
                    <span className="text-[10px] font-semibold truncate w-full text-center">
                      {strings.themeNames[th.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Worldwide Languages */}
        <section className="w-full min-w-0 space-y-1.5">
          <h2 className="px-1 text-xs font-bold tracking-wide truncate" style={{ color: 'var(--text-secondary)' }}>
            {strings.sectionLanguage}
          </h2>
          <div
            className="w-full min-w-0 rounded-2xl divide-y overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div
              className="flex items-center justify-between gap-2.5 px-3.5 py-3 min-w-0"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Globe className="h-4.5 w-4.5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
                <label htmlFor="ui-lang" className="text-sm font-semibold truncate">
                  {strings.uiLanguage}
                </label>
              </div>
              <select
                id="ui-lang"
                value={settings.uiLang}
                onChange={(e) => {
                  const lang = e.target.value as LanguageCode;
                  onUpdateSettings({ uiLang: lang, wordLang: lang });
                }}
                className="min-h-[36px] max-w-[135px] sm:max-w-[180px] rounded-xl px-2.5 py-1 text-xs sm:text-sm font-semibold outline-none shrink-0"
                style={{
                  backgroundColor: 'var(--bg-cell)',
                  color: 'var(--text-primary)',
                }}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName}
                  </option>
                ))}
              </select>
            </div>

            <div
              className="flex items-center justify-between gap-2.5 px-3.5 py-3 min-w-0"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Type className="h-4.5 w-4.5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
                <label htmlFor="word-lang" className="text-sm font-semibold truncate">
                  {strings.puzzleLanguage}
                </label>
              </div>
              <select
                id="word-lang"
                value={settings.wordLang}
                onChange={(e) => onUpdateSettings({ wordLang: e.target.value as LanguageCode })}
                className="min-h-[36px] max-w-[135px] sm:max-w-[180px] rounded-xl px-2.5 py-1 text-xs sm:text-sm font-semibold outline-none shrink-0"
                style={{
                  backgroundColor: 'var(--bg-cell)',
                  color: 'var(--text-primary)',
                }}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Support, How to Play, Store Compliance */}
        <section className="w-full min-w-0 space-y-2">
          <h2 className="px-1 text-xs font-bold tracking-wide truncate" style={{ color: 'var(--text-secondary)' }}>
            {strings.sectionSupport}
          </h2>

          <PWAInstallButton
            installLabel={strings.installApp}
            iosLabel={strings.installIOS}
            iosSteps={strings.installIOSSteps}
            closeLabel={strings.close}
          />

          <div
            className="w-full min-w-0 rounded-2xl divide-y overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <button
              type="button"
              onClick={onOpenHowTo}
              className="w-full min-h-[46px] flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold text-start"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <HelpCircle className="h-4.5 w-4.5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
              <span className="truncate">{strings.howToPlay}</span>
            </button>

            <button
              type="button"
              onClick={onShare}
              className="w-full min-h-[46px] flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold text-start"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <Share2 className="h-4.5 w-4.5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
              <span className="truncate">{strings.shareGame}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="w-full min-h-[46px] flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold text-start"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <ShieldCheck className="h-4.5 w-4.5 shrink-0" style={{ color: 'var(--text-secondary)' }} />
              <span className="truncate">{strings.privacyPolicy}</span>
            </button>

            <div
              className="flex items-center gap-3 px-3.5 py-2.5 text-xs"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              <Info className="h-4 w-4 shrink-0" />
              <span className="truncate">{strings.versionLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetTap}
            className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-rose-500"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span className="truncate">{confirmReset ? strings.resetConfirm : strings.resetProgress}</span>
          </button>
        </section>
      </div>

      {showPrivacy && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setShowPrivacy(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-modal-title"
        >
          <div
            className="w-full max-w-lg max-h-[85dvh] rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <h2 id="privacy-modal-title" className="font-display text-lg sm:text-xl font-bold truncate">
                  {strings.privacyPolicy}
                </h2>
                <p className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>
                  {strings.privacyUpdated}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPrivacy(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl shrink-0"
                aria-label={strings.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3.5 flex-1 min-h-0 overflow-y-auto overflow-x-hidden space-y-3 pr-1">
              <p
                className="text-xs sm:text-sm leading-relaxed rounded-xl p-3 font-medium"
                style={{
                  backgroundColor: 'var(--bg-cell)',
                  color: 'var(--text-primary)',
                }}
              >
                {strings.privacySummary}
              </p>

              {strings.privacySections.map((sec) => (
                <div key={sec.heading} className="space-y-1">
                  <h3 className="text-xs sm:text-sm font-bold">{sec.heading}</h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {sec.body}
                  </p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowPrivacy(false)}
              className="mt-4 w-full min-h-[44px] rounded-xl text-sm font-bold shrink-0"
              style={{
                background: 'var(--cta-bg)',
                color: 'var(--cta-ink)',
              }}
            >
              {strings.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface ToggleRowProps {
  icon: React.ReactNode;
  label: string;
  checked: boolean;
  onToggle: () => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ icon, label, checked, onToggle }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={onToggle}
    className="w-full min-w-0 min-h-[48px] flex items-center justify-between gap-2.5 px-3.5 py-2.5 text-start"
    style={{ borderColor: 'var(--border-subtle)' }}
  >
    <span className="flex items-center gap-2.5 min-w-0">
      <span className="shrink-0" style={{ color: 'var(--text-secondary)' }}>{icon}</span>
      <span className="text-sm font-semibold truncate">{label}</span>
    </span>
    <span
      className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors"
      style={{
        backgroundColor: checked ? 'var(--accent)' : 'var(--bg-muted)',
      }}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </span>
  </button>
);
