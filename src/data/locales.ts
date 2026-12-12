import type { CategoryKey, LanguageCode } from '../types/game';

export interface LanguageMeta {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  rtl?: boolean;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish' },
  { code: 'fr', nativeName: 'Français', englishName: 'French' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian' },
  { code: 'tr', nativeName: 'Türkçe', englishName: 'Turkish' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', rtl: true },
];

export interface TranslationStrings {
  tagline: string;
  navHome: string;
  navLevels: string;
  navDaily: string;
  navAwards: string;
  navSettings: string;
  play: string;
  continueLevel: string;
  resumePuzzle: string;
  level: string;
  dailyChallenge: string;
  dailyDone: string;
  dailyReadyBadge: string;
  dailyReminderTitle: string;
  dailyReminderBody: string;
  dailyReminderAfternoon: string;
  dailyReminderEvening: string;
  dailyReminderHint: string;
  dailyNotifications: string;
  reminderTime: string;
  notificationsEnabledToast: string;
  notificationsDeniedToast: string;
  testNotification: string;
  zenMode: string;
  zenSubtitle: string;
  hardMode: string;
  hardSubtitle: string;
  levels: string;
  settings: string;
  howToPlay: string;
  howToRule1: string;
  howToRule2: string;
  howToRule3: string;
  gotIt: string;
  hint: string;
  revealWord: string;
  pauseGame: string;
  resumeGame: string;
  pausedTitle: string;
  notEnoughCoins: string;
  allHinted: string;
  victoryTitle: string;
  dailyVictoryTitle: string;
  zenVictoryTitle: string;
  hardVictoryTitle: string;
  timeUpTitle: string;
  timeUpDesc: string;
  tryAgain: string;
  nextLevel: string;
  newZenBoard: string;
  backHome: string;
  coins: string;
  streak: string;
  wordsFound: string;
  gamesWon: string;
  uiLanguage: string;
  puzzleLanguage: string;
  appearance: string;
  modeSystem: string;
  modeLight: string;
  modeDark: string;
  boardTheme: string;
  sound: string;
  haptics: string;
  largeText: string;
  showTimer: string;
  matchEffects: string;
  shareGame: string;
  linkCopied: string;
  resetProgress: string;
  resetConfirm: string;
  progressReset: string;
  installApp: string;
  installIOS: string;
  installIOSSteps: string;
  close: string;
  offlineBanner: string;
  privacyPolicy: string;
  privacySummary: string;
  privacyUpdated: string;
  privacySections: { heading: string; body: string }[];
  aboutApp: string;
  versionLabel: string;
  chapter: string;
  locked: string;
  completedToday: string;
  comeBackTomorrow: string;
  replayForFun: string;
  restartBoard: string;
  achievementsTitle: string;
  achievementUnlocked: string;
  sectionGameplay: string;
  sectionLanguage: string;
  sectionAppearance: string;
  sectionNotifications: string;
  sectionSupport: string;
  themeNames: Record<'paper' | 'forest' | 'ocean' | 'clay' | 'contrast', string>;
  categories: Record<CategoryKey, string>;
}

const en: TranslationStrings = {
  tagline: 'Find hidden words across infinite grids.',
  navHome: 'Play',
  navLevels: 'Levels',
  navDaily: 'Daily',
  navAwards: 'Awards',
  navSettings: 'Settings',
  play: 'Play Now',
  continueLevel: 'Continue',
  resumePuzzle: 'Resume Puzzle',
  level: 'Level',
  dailyChallenge: 'Daily',
  dailyDone: 'Done Today',
  dailyReadyBadge: 'New Today',
  dailyReminderTitle: 'WordNova Daily Challenge',
  dailyReminderBody: 'Today’s fresh word puzzle is ready! Keep your streak alive and earn bonus coins.',
  dailyReminderAfternoon: 'Quick brain break! Today’s Daily WordNova puzzle is waiting for you.',
  dailyReminderEvening: 'Evening wind-down time! Solve today’s Daily Challenge and claim +14 bonus coins.',
  dailyReminderHint: 'Sends up to 3 smart nudges (custom time, 1:30 PM & 7:45 PM) only on days you haven’t opened the app.',
  dailyNotifications: 'Daily Challenge Reminder',
  reminderTime: 'Reminder Time',
  notificationsEnabledToast: 'Daily reminders scheduled (skipped on days you open the app)',
  notificationsDeniedToast: 'Please allow notifications in device settings',
  testNotification: 'Test Reminder',
  zenMode: 'Relaxed',
  zenSubtitle: 'No timer',
  hardMode: 'Extreme',
  hardSubtitle: '12×12 · 3:00',
  levels: 'Levels',
  settings: 'Settings',
  howToPlay: 'How to Play',
  howToRule1: 'Swipe across letters in any straight line (horizontal, vertical, or diagonal) — or tap the first and last letter.',
  howToRule2: 'Words can run forwards or backwards and cross each other seamlessly.',
  howToRule3: 'Use Hint (5 coins) to highlight a letter, or Reveal (15 coins) to solve a full word.',
  gotIt: 'Got It',
  hint: 'Hint',
  revealWord: 'Reveal',
  pauseGame: 'Pause',
  resumeGame: 'Resume',
  pausedTitle: 'Game Paused',
  notEnoughCoins: 'Not enough coins',
  allHinted: 'All remaining words already have hints',
  victoryTitle: 'Level Complete!',
  dailyVictoryTitle: 'Daily Challenge Complete!',
  zenVictoryTitle: 'Puzzle Complete!',
  hardVictoryTitle: 'Extreme Mode Cleared!',
  timeUpTitle: 'Time’s Up!',
  timeUpDesc: 'The 3-minute timer ran out. Try a fresh Extreme grid!',
  tryAgain: 'Try Again',
  nextLevel: 'Next Level',
  newZenBoard: 'New Puzzle',
  backHome: 'Back to Home',
  coins: 'Coins',
  streak: 'Streak',
  wordsFound: 'Words Found',
  gamesWon: 'Puzzles Won',
  uiLanguage: 'App Language',
  puzzleLanguage: 'Word Language',
  appearance: 'Appearance',
  modeSystem: 'Auto',
  modeLight: 'Light',
  modeDark: 'Dark',
  boardTheme: 'Board Theme',
  sound: 'Sound Effects',
  haptics: 'Haptic Vibration',
  largeText: 'Large Grid Letters',
  showTimer: 'Show Timer',
  matchEffects: 'Sparkle & Neon Effects',
  shareGame: 'Share WordNova',
  linkCopied: 'Share message copied',
  resetProgress: 'Reset Progress',
  resetConfirm: 'Tap again to confirm reset',
  progressReset: 'Progress reset',
  installApp: 'Install App',
  installIOS: 'Install on iPhone / iPad',
  installIOSSteps: 'Tap Share in Safari, then choose "Add to Home Screen" for full-screen offline play.',
  close: 'Close',
  offlineBanner: 'Offline mode — all puzzles work without internet.',
  privacyPolicy: 'Privacy & Data',
  privacySummary: 'WordNova is built privacy-first for 100% offline play. Zero personal data is collected, tracked, or shared.',
  privacyUpdated: 'Effective Date: December 2026 · Package: com.wordnova.puzzle',
  privacySections: [
    {
      heading: '1. Zero Personal Data Collection',
      body: 'WordNova does not ask for an account, name, email, phone number, location, or contacts. All word puzzles run 100% locally on your device without external servers or analytics SDKs.',
    },
    {
      heading: '2. On-Device Storage Only',
      body: 'Your unlocked levels, star ratings, coin balance, daily streaks, achievements, and language/theme preferences are saved solely inside your device’s private local storage and never leave your phone.',
    },
    {
      heading: '3. Optional Notification Permission',
      body: 'If you enable Daily Challenge Reminders, WordNova uses Android/iOS local notifications (POST_NOTIFICATIONS) strictly to remind you about daily puzzles. Turning reminders off cancels all scheduled alerts immediately, and opening the app skips remaining alerts for that day.',
    },
    {
      heading: '4. No Ads, Trackers, or Third-Party Sharing',
      body: 'WordNova contains zero third-party ad networks, behavioral tracking, device fingerprinting, or data brokers. Nothing is sold or shared with any third party.',
    },
    {
      heading: '5. Age Requirement & Children’s Privacy (13+)',
      body: 'WordNova is intended for users aged 13 and older and is not directed at children under 13. We do not knowingly collect any personal information from anyone, including children under 13. If you contact support on behalf of a minor, write to akashzx989@gmail.com for immediate deletion.',
    },
    {
      heading: '6. Your Control & Data Deletion',
      body: 'You can erase all locally stored game progress anytime from Settings → Reset Progress, or by uninstalling the app. Developer support: akashzx989@gmail.com.',
    },
  ],
  aboutApp: 'About WordNova',
  versionLabel: 'Version 1.0.0 · Native Offline Engine',
  chapter: 'Chapter',
  locked: 'Locked',
  completedToday: 'Today’s puzzle finished',
  comeBackTomorrow: 'Come back tomorrow to extend your daily streak!',
  replayForFun: 'Play Again (Practice)',
  restartBoard: 'New Grid',
  achievementsTitle: 'Achievements',
  achievementUnlocked: 'Achievement Unlocked',
  sectionGameplay: 'Gameplay & Accessibility',
  sectionLanguage: 'Worldwide Languages',
  sectionAppearance: 'Color & Theme',
  sectionNotifications: 'Daily Challenge Alerts',
  sectionSupport: 'Help, Privacy & Data',
  themeNames: {
    paper: 'Royal',
    forest: 'Forest',
    ocean: 'Ocean',
    clay: 'Sunset',
    contrast: 'Contrast',
  },
  categories: {
    nature: 'Nature',
    animals: 'Animals',
    food: 'Food & Drink',
    travel: 'Travel',
    space: 'Space & Sky',
    everyday: 'Everyday',
  },
};

const TRANSLATIONS: Record<LanguageCode, Partial<TranslationStrings>> = {
  en,
  hi: {
    tagline: 'हर दिन नए शब्दों की मज़ेदार खोज।',
    navHome: 'खेलें',
    navLevels: 'लेवल',
    navDaily: 'डेली',
    navAwards: 'इनाम',
    navSettings: 'सेटिंग्स',
    play: 'अभी खेलें',
    continueLevel: 'जारी रखें',
    resumePuzzle: 'अधूरा खेल जारी रखें',
    level: 'लेवल',
    dailyChallenge: 'डेली चैलेंज',
    dailyDone: 'आज पूरा हुआ',
    dailyReadyBadge: 'आज का नया',
    dailyReminderTitle: 'WordNova डेली चैलेंज',
    dailyReminderBody: 'आज की नई पहेली तैयार है! अपनी स्ट्रीक बचाएं और बोनस सिक्के जीतें।',
    dailyReminderAfternoon: 'थोड़ा ब्रेक लें और आज की WordNova पहेली हल करें!',
    dailyReminderEvening: 'शाम का फ्री समय! आज का डेली चैलेंज पूरा करें और +14 सिक्के पाएं।',
    dailyReminderHint: 'दिन में 2–3 बार (आपका चुना समय, दोपहर 1:30 और रात 7:45) — ऐप खोलने पर उस दिन का नोटिफिकेशन नहीं जाएगा।',
    dailyNotifications: 'डेली चैलेंज नोटिफिकेशन',
    reminderTime: 'रिमाइंडर समय',
    notificationsEnabledToast: 'स्मार्ट डेली रिमाइंडर सेट हो गया',
    notificationsDeniedToast: 'कृपया डिवाइस सेटिंग्स में नोटिफिकेशन चालू करें',
    testNotification: 'टेस्ट नोटिफिकेशन',
    zenMode: 'आरामदायक मोड',
    zenSubtitle: 'बिना टाइमर के खेलें',
    hardMode: 'एक्सट्रीम',
    hardSubtitle: '12×12 · 3:00',
    levels: 'सभी लेवल',
    settings: 'सेटिंग्स',
    howToPlay: 'कैसे खेलें',
    howToRule1: 'अक्षरों पर सीधी लाइन (सीधी, खड़ी या तिरछी) में उंगली घुमाएं — या पहले और आखिरी अक्षर पर टैप करें।',
    howToRule2: 'शब्द आगे या पीछे दोनों तरफ हो सकते हैं और आपस में जुड़ सकते हैं।',
    howToRule3: 'पहला अक्षर देखने के लिए हिंट (5 सिक्के) या पूरा शब्द खोलने के लिए Reveal (15 सिक्के) दबाएं।',
    gotIt: 'समझ गया',
    hint: 'हिंट',
    revealWord: 'पूरा शब्द',
    pauseGame: 'रोकें',
    resumeGame: 'जारी रखें',
    pausedTitle: 'गेम रुका हुआ है',
    notEnoughCoins: 'सिक्के कम हैं',
    allHinted: 'सभी बचे शब्दों के हिंट पहले से दिख रहे हैं',
    victoryTitle: 'लेवल पूरा हुआ!',
    dailyVictoryTitle: 'डेली चैलेंज पूरा!',
    zenVictoryTitle: 'पहेली पूरी हुई!',
    hardVictoryTitle: 'एक्सट्रीम मोड पूरा!',
    timeUpTitle: 'समय समाप्त!',
    timeUpDesc: '3 मिनट का समय पूरा हो गया। एक नया एक्सट्रीम बोर्ड आज़माएं!',
    tryAgain: 'फिर से खेलें',
    nextLevel: 'अगला लेवल',
    newZenBoard: 'नई पहेली',
    backHome: 'होम पर जाएं',
    coins: 'सिक्के',
    streak: 'लगातार दिन',
    wordsFound: 'मिले शब्द',
    gamesWon: 'जीती पहेलियाँ',
    uiLanguage: 'ऐप की भाषा',
    puzzleLanguage: 'शब्दों की भाषा',
    appearance: 'दिखावट',
    modeSystem: 'ऑटो',
    modeLight: 'लाइट',
    modeDark: 'डार्क',
    boardTheme: 'कलर थीम',
    sound: 'साउंड इफ़ेक्ट',
    haptics: 'वाइब्रेशन',
    largeText: 'बड़े अक्षर',
    showTimer: 'टाइमर दिखाएं',
    matchEffects: 'स्पार्कल और नियॉन इफ़ेक्ट',
    shareGame: 'WordNova शेयर करें',
    linkCopied: 'शेयर लिंक कॉपी हो गया',
    resetProgress: 'प्रोग्रेस रीसेट करें',
    resetConfirm: 'रीसेट करने के लिए दोबारा दबाएं',
    progressReset: 'प्रोग्रेस रीसेट हो गई',
    installApp: 'ऐप इंस्टॉल करें',
    installIOS: 'iPhone / iPad पर इंस्टॉल करें',
    installIOSSteps: 'Safari में Share दबाएं और "Add to Home Screen" चुनें।',
    close: 'बंद करें',
    offlineBanner: 'ऑफ़लाइन मोड — बिना इंटरनेट के खेलें।',
    privacyPolicy: 'प्राइवेसी पॉलिसी और डेटा',
    privacySummary: 'WordNova पूरी तरह ऑफ़लाइन और सुरक्षित है। आपका कोई भी निजी डेटा इकट्ठा या शेयर नहीं किया जाता।',
    privacyUpdated: 'लागू तिथि: दिसंबर 2026 · ऐप ID: com.wordnova.puzzle',
    privacySections: [
      {
        heading: '1. कोई निजी डेटा संग्रह नहीं',
        body: 'WordNova आपसे नाम, ईमेल, मोबाइल नंबर, लोकेशन या लॉगिन नहीं मांगता। सभी पहेलियाँ बिना इंटरनेट के आपके फ़ोन पर ही चलती हैं।',
      },
      {
        heading: '2. केवल फ़ोन में सुरक्षित डेटा',
        body: 'आपके लेवल, स्टार्स, सिक्के, उपलब्धियाँ, स्ट्रीक और भाषा/थीम सेटिंग्स केवल आपके डिवाइस के लोकल स्टोरेज में सुरक्षित रहती हैं और किसी सर्वर पर नहीं भेजी जातीं।',
      },
      {
        heading: '3. वैकल्पिक नोटिफिकेशन अनुमति',
        body: 'यदि आप डेली चैलेंज रिमाइंडर चालू करते हैं, तो केवल लोकल नोटिफिकेशन (POST_NOTIFICATIONS) का उपयोग होता है। नोटिफिकेशन बंद करने पर कोई अलर्ट नहीं भेजा जाता, और ऐप खोलने के बाद उस दिन कोई और रिमाइंडर नहीं आता।',
      },
      {
        heading: '4. कोई विज्ञापन या ट्रैकिंग नहीं',
        body: 'ऐप में कोई थर्ड-पार्टी विज्ञापन SDK, ट्रैकिंग या डेटा बिक्री शामिल नहीं है।',
      },
      {
        heading: '5. आयु सीमा और बच्चों की प्राइवेसी (13+)',
        body: 'WordNova 13 वर्ष और उससे अधिक उम्र के उपयोगकर्ताओं (General Audience) के लिए बनाया गया है और यह 13 वर्ष से कम उम्र के बच्चों के लिए लक्षित ऐप नहीं है। हम जानबूझकर किसी भी व्यक्ति या 13 वर्ष से कम उम्र के बच्चे का कोई निजी डेटा इकट्ठा नहीं करते।',
      },
      {
        heading: '6. डेटा हटाने का पूरा अधिकार',
        body: 'आप Settings → Reset Progress से कभी भी सारा डेटा मिटा सकते हैं या ऐप अनइंस्टॉल कर सकते हैं। संपर्क: akashzx989@gmail.com',
      },
    ],
    aboutApp: 'ऐप के बारे में',
    versionLabel: 'वर्ज़न 1.0.0 · नेटिव ऑफ़लाइन इंजन',
    chapter: 'अध्याय',
    locked: 'लॉक',
    completedToday: 'आज की पहेली पूरी हुई',
    comeBackTomorrow: 'नई स्ट्रीक के लिए कल फिर आएं!',
    replayForFun: 'दोबारा खेलें',
    restartBoard: 'नया बोर्ड',
    achievementsTitle: 'उपलब्धियाँ',
    achievementUnlocked: 'नई उपलब्धि मिली',
    sectionGameplay: 'गेमप्ले और सुविधा',
    sectionLanguage: 'विश्व भाषाएँ',
    sectionAppearance: 'रंग और थीम',
    sectionNotifications: 'डेली चैलेंज अलर्ट',
    sectionSupport: 'मदद, नियम और प्राइवेसी',
    themeNames: { paper: 'रॉयल', forest: 'फ़ॉरेस्ट', ocean: 'ओशन', clay: 'सनसेट', contrast: 'हाई कॉन्ट्रास्ट' },
    categories: { nature: 'प्रकृति', animals: 'जानवर', food: 'खान-पान', travel: 'यात्रा', space: 'अंतरिक्ष', everyday: 'रोज़मर्रा' },
  },
  es: {
    tagline: 'Encuentra palabras ocultas en tableros infinitos.',
    navHome: 'Jugar',
    navLevels: 'Niveles',
    navDaily: 'Diario',
    navAwards: 'Logros',
    navSettings: 'Ajustes',
    play: 'Jugar ahora',
    continueLevel: 'Continuar',
    resumePuzzle: 'Reanudar partida',
    level: 'Nivel',
    dailyChallenge: 'Reto diario',
    dailyDone: 'Completado hoy',
    dailyReadyBadge: 'Nuevo hoy',
    dailyNotifications: 'Recordatorio diario',
    reminderTime: 'Hora del aviso',
    zenMode: 'Modo libre',
    zenSubtitle: 'Sin reloj, a tu ritmo',
    levels: 'Niveles',
    settings: 'Ajustes',
    howToPlay: 'Cómo jugar',
    hint: 'Pista',
    revealWord: 'Revelar',
    pausedTitle: 'Juego en pausa',
    victoryTitle: '¡Nivel completado!',
    nextLevel: 'Siguiente nivel',
    backHome: 'Inicio',
    coins: 'Monedas',
    streak: 'Racha',
    achievementsTitle: 'Logros',
  },
  fr: {
    tagline: 'Mots mêlés infinis pour garder l’esprit vif.',
    navHome: 'Jouer',
    navLevels: 'Niveaux',
    navDaily: 'Défi',
    navAwards: 'Succès',
    navSettings: 'Réglages',
    play: 'Jouer',
    continueLevel: 'Continuer',
    level: 'Niveau',
    dailyChallenge: 'Défi du jour',
    dailyDone: 'Terminé aujourd’hui',
    dailyNotifications: 'Rappel quotidien',
    zenMode: 'Mode zen',
    levels: 'Niveaux',
    settings: 'Réglages',
    howToPlay: 'Comment jouer',
    hint: 'Indice',
    revealWord: 'Révéler',
    pausedTitle: 'Pause',
    victoryTitle: 'Niveau terminé !',
    nextLevel: 'Niveau suivant',
    backHome: 'Accueil',
    coins: 'Pièces',
    streak: 'Série',
    achievementsTitle: 'Succès',
  },
  de: {
    navHome: 'Spielen',
    navLevels: 'Level',
    navDaily: 'Täglich',
    navAwards: 'Erfolge',
    navSettings: 'Einstell.',
    dailyNotifications: 'Tägliche Erinnerung',
    revealWord: 'Aufdecken',
    pausedTitle: 'Pausiert',
    achievementsTitle: 'Erfolge',
  },
  pt: {
    navHome: 'Jogar',
    navLevels: 'Níveis',
    navDaily: 'Diário',
    navAwards: 'Prêmios',
    navSettings: 'Ajustes',
    dailyNotifications: 'Lembrete diário',
    achievementsTitle: 'Conquistas',
  },
  it: {
    navHome: 'Gioca',
    navLevels: 'Livelli',
    navDaily: 'Oggi',
    navAwards: 'Premi',
    navSettings: 'Impost.',
    dailyNotifications: 'Promemoria giornaliero',
    achievementsTitle: 'Obiettivi',
  },
  tr: {
    navHome: 'Oyna',
    navLevels: 'Seviye',
    navDaily: 'Günlük',
    navAwards: 'Ödüller',
    navSettings: 'Ayarlar',
    dailyNotifications: 'Günlük Bildirim',
    achievementsTitle: 'Başarılar',
  },
  ru: {
    navHome: 'Играть',
    navLevels: 'Уровни',
    navDaily: 'День',
    navAwards: 'Награды',
    navSettings: 'Настр.',
    dailyNotifications: 'Напоминание',
    achievementsTitle: 'Достижения',
  },
  ja: {
    navHome: 'プレイ',
    navLevels: 'レベル',
    navDaily: '毎日',
    navAwards: '実績',
    navSettings: '設定',
    dailyNotifications: '毎日の通知',
    achievementsTitle: '実績',
  },
  ko: {
    navHome: '플레이',
    navLevels: '레벨',
    navDaily: '매일',
    navAwards: '업적',
    navSettings: '설정',
    dailyNotifications: '매일 알림',
    achievementsTitle: '업적',
  },
  ar: {
    navHome: 'العب',
    navLevels: 'المستوى',
    navDaily: 'اليومي',
    navAwards: 'الجوائز',
    navSettings: 'الإعدادات',
    dailyNotifications: 'تذكير يومي',
    achievementsTitle: 'الإنجازات',
  },
};

export function getStrings(lang: LanguageCode): TranslationStrings {
  const override = TRANSLATIONS[lang] || {};
  return {
    ...en,
    ...override,
    themeNames: { ...en.themeNames, ...(override.themeNames || {}) },
    categories: { ...en.categories, ...(override.categories || {}) },
  };
}

export function isRtlLanguage(lang: LanguageCode): boolean {
  return lang === 'ar';
}
