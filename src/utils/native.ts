import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

let audioCtx: AudioContext | null = null;
const DAILY_NOTIFICATION_ID = 1001;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor) {
      audioCtx = new Ctor();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration = 0.09,
  type: OscillatorType = 'triangle',
  volume = 0.08,
  delay = 0,
) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors
  }
}

export const soundFx = {
  selectStep(enabled: boolean, stepCount: number) {
    if (!enabled) return;
    const scale = [330, 370, 415, 440, 494, 554, 587, 659, 740, 830];
    const freq = scale[Math.min(scale.length - 1, Math.max(0, stepCount - 1))];
    playTone(freq, 0.06, 'sine', 0.06);
  },
  wordFound(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.12, 'triangle', 0.09, 0);
    playTone(659.25, 0.14, 'triangle', 0.09, 0.06);
    playTone(783.99, 0.2, 'triangle', 0.09, 0.12);
  },
  hint(enabled: boolean) {
    if (!enabled) return;
    playTone(698.46, 0.12, 'sine', 0.08, 0);
    playTone(880, 0.18, 'sine', 0.08, 0.08);
  },
  miss(enabled: boolean) {
    if (!enabled) return;
    playTone(210, 0.08, 'sine', 0.05, 0);
  },
  victory(enabled: boolean) {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => playTone(n, 0.24, 'triangle', 0.1, idx * 0.08));
  },
};

export const haptics = {
  async light(enabled: boolean) {
    if (!enabled) return;
    try {
      if (Capacitor.isNativePlatform()) {
        await Haptics.impact({ style: ImpactStyle.Light });
      } else if (navigator.vibrate) {
        navigator.vibrate(12);
      }
    } catch {
      // Ignore
    }
  },
  async success(enabled: boolean) {
    if (!enabled) return;
    try {
      if (Capacitor.isNativePlatform()) {
        await Haptics.notification({ type: NotificationType.Success });
      } else if (navigator.vibrate) {
        navigator.vibrate([24, 30, 36]);
      }
    } catch {
      // Ignore
    }
  },
};

export async function initNativeShell(isDark: boolean, bgColor?: string) {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
    if (Capacitor.getPlatform() === 'android') {
      await StatusBar.setBackgroundColor({
        color: bgColor ?? (isDark ? '#0a0e1c' : '#f4f1ea'),
      });
    }
  } catch {
    // Ignore
  }
  try {
    await SplashScreen.hide();
  } catch {
    // Ignore
  }
}

export function registerNativeBackHandler(onBack: () => boolean) {
  if (!Capacitor.isNativePlatform()) return () => {};
  let removed = false;
  const listenerPromise = CapApp.addListener('backButton', () => {
    const handled = onBack();
    if (!handled) {
      CapApp.exitApp().catch(() => {});
    }
  });
  return () => {
    if (removed) return;
    removed = true;
    listenerPromise.then((handle) => handle.remove()).catch(() => {});
  };
}

export function registerAppResumeHandler(onResume: () => void) {
  let active = true;
  const onVis = () => {
    if (active && document.visibilityState === 'visible') {
      onResume();
    }
  };
  document.addEventListener('visibilitychange', onVis);

  let nativeHandlePromise: Promise<{ remove: () => Promise<void> }> | null = null;
  if (Capacitor.isNativePlatform()) {
    nativeHandlePromise = CapApp.addListener('appStateChange', ({ isActive }) => {
      if (active && isActive) {
        onResume();
      }
    });
  }

  return () => {
    active = false;
    document.removeEventListener('visibilitychange', onVis);
    if (nativeHandlePromise) {
      nativeHandlePromise.then((h) => h.remove()).catch(() => {});
    }
  };
}

interface NotificationSlot {
  hour: number;
  minute: number;
  kind: 'custom' | 'afternoon' | 'evening';
}

function buildDailyNotificationSlots(customHour: number, customMinute: number): NotificationSlot[] {
  const toMins = (h: number, m: number) => h * 60 + m;
  const customTotal = toMins(customHour, customMinute);
  const slots: NotificationSlot[] = [{ hour: customHour, minute: customMinute, kind: 'custom' }];

  // Prime evening slot (7:45 PM — inside user's 7:39–8:00 PM free-time window)
  const eveningTotal = toMins(19, 45);
  if (Math.abs(customTotal - eveningTotal) >= 60) {
    slots.push({ hour: 19, minute: 45, kind: 'evening' });
  }

  // Midday slot (1:30 PM) to keep 2–3 well-spaced reminders per day
  const afternoonTotal = toMins(13, 30);
  if (
    Math.abs(customTotal - afternoonTotal) >= 90 &&
    slots.every((s) => Math.abs(toMins(s.hour, s.minute) - afternoonTotal) >= 90)
  ) {
    slots.push({ hour: 13, minute: 30, kind: 'afternoon' });
  }

  return slots.sort((a, b) => toMins(a.hour, a.minute) - toMins(b.hour, b.minute));
}

async function cancelAllScheduledNotifications() {
  try {
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel({
        notifications: pending.notifications.map((n) => ({ id: n.id })),
      });
    } else {
      await LocalNotifications.cancel({ notifications: [{ id: DAILY_NOTIFICATION_ID }] });
    }
  } catch {
    // Ignore cancellation errors
  }
}

export async function scheduleDailyChallengeNotification({
  enabled,
  hour,
  minute,
  title,
  body,
  afternoonBody,
  eveningBody,
  skipToday = true,
  silentPermissionCheck = false,
}: {
  enabled: boolean;
  hour: number;
  minute: number;
  title: string;
  body: string;
  afternoonBody?: string;
  eveningBody?: string;
  skipToday?: boolean;
  silentPermissionCheck?: boolean;
}): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    try {
      await cancelAllScheduledNotifications();
      if (!enabled) return true;

      const perm = silentPermissionCheck
        ? await LocalNotifications.checkPermissions()
        : await LocalNotifications.requestPermissions();
      if (perm.display !== 'granted') return false;

      if (Capacitor.getPlatform() === 'android') {
        await LocalNotifications.createChannel({
          id: 'daily_challenge',
          name: 'Daily Challenge',
          description: 'Daily word search challenge reminders',
          importance: 4,
          visibility: 1,
        });
      }

      const slots = buildDailyNotificationSlots(hour, minute);
      const now = new Date();
      const startDayOffset = skipToday ? 1 : 0;
      const notifications: {
        id: number;
        title: string;
        body: string;
        channelId: string;
        schedule: { at: Date; allowWhileIdle: boolean };
      }[] = [];

      // Schedule rolling 7-day window; when app is opened today (skipToday=true),
      // zero notifications fire for the rest of today and resume tomorrow onwards.
      for (let dayOffset = startDayOffset; dayOffset <= 7; dayOffset++) {
        slots.forEach((slot, slotIdx) => {
          const triggerAt = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate() + dayOffset,
            slot.hour,
            slot.minute,
            0,
            0,
          );
          if (triggerAt.getTime() <= Date.now() + 30_000) return;

          const slotBody =
            slot.kind === 'evening'
              ? eveningBody || body
              : slot.kind === 'afternoon'
                ? afternoonBody || body
                : body;

          notifications.push({
            id: 2000 + dayOffset * 10 + slotIdx,
            title,
            body: slotBody,
            channelId: 'daily_challenge',
            schedule: {
              at: triggerAt,
              allowWhileIdle: true,
            },
          });
        });
      }

      if (notifications.length > 0) {
        await LocalNotifications.schedule({ notifications });
      }
      return true;
    } catch {
      return false;
    }
  }

  // Web / PWA Notification fallback
  if (!enabled) return true;
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  try {
    let permission = Notification.permission;
    if (permission === 'default' && !silentPermissionCheck) {
      permission = await Notification.requestPermission();
    }
    return permission === 'granted';
  } catch {
    return false;
  }
}

export async function sendTestDailyNotification(title: string, body: string): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    try {
      const perm = await LocalNotifications.requestPermissions();
      if (perm.display !== 'granted') return false;
      await LocalNotifications.schedule({
        notifications: [
          {
            id: 1002,
            title,
            body,
            schedule: { at: new Date(Date.now() + 1500) },
          },
        ],
      });
      return true;
    } catch {
      return false;
    }
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
      let permission = Notification.permission;
      if (permission === 'default') {
        permission = await Notification.requestPermission();
      }
      if (permission === 'granted') {
        new Notification(title, { body, icon: '/pwa-192x192.png' });
        return true;
      }
    } catch {
      // Ignore
    }
  }
  return false;
}

export async function shareGameNative(
  title: string,
  text: string,
): Promise<'shared' | 'copied' | 'cancelled'> {
  try {
    if (Capacitor.isNativePlatform()) {
      await Share.share({
        title,
        text,
        dialogTitle: title,
      });
      return 'shared';
    }
    if (navigator.share) {
      await navigator.share({ title, text, url: window.location.origin });
      return 'shared';
    }
  } catch {
    // Fallback below
  }
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${text} ${window.location.origin}`);
      return 'copied';
    }
  } catch {
    // Ignore
  }
  return 'cancelled';
}

export function launchCelebration(canvas: HTMLCanvasElement | null) {
  if (!canvas) return () => {};
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return () => {};
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  const colors = ['#5b73ff', '#f59e0b', '#10b981', '#ec4899', '#06b6d4', '#8b5cf6'];
  const particles = Array.from({ length: 56 }, (_, i) => ({
    x: w * 0.5 + (Math.random() - 0.5) * 140,
    y: h * 0.42,
    vx: (Math.random() - 0.5) * 11,
    vy: -Math.random() * 10 - 3,
    size: 5 + Math.random() * 5,
    color: colors[i % colors.length],
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.25,
    alpha: 1,
  }));

  let rafId = 0;
  const tick = () => {
    ctx.clearRect(0, 0, w, h);
    let alive = 0;
    for (const p of particles) {
      p.vy += 0.28;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      p.alpha -= 0.011;
      if (p.alpha > 0 && p.y < h + 40) {
        alive++;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        ctx.restore();
      }
    }
    if (alive > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, w, h);
    }
  };
  rafId = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(rafId);
    ctx.clearRect(0, 0, w, h);
  };
}
