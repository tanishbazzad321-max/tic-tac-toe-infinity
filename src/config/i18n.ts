export type LocaleCode = 'en' | 'es' | 'hi' | 'ja';

export const LOCALES: { code: LocaleCode; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'ja', label: '日本語' },
];

type TranslationKey =
  | 'appTitle'
  | 'appSubtitle'
  | 'classicTitle'
  | 'classicDesc'
  | 'infiniteTitle'
  | 'infiniteDesc'
  | 'aiTitle'
  | 'aiDesc'
  | 'onlineRooms'
  | 'challenges'
  | 'achievements'
  | 'cosmetics'
  | 'settings'
  | 'playNow'
  | 'rematch'
  | 'home'
  | 'aiThinking'
  | 'yourTurn'
  | 'wins'
  | 'draw'
  | 'freeForever';

const DICT: Record<LocaleCode, Record<TranslationKey, string>> = {
  en: {
    appTitle: 'TIC TAC TOE',
    appSubtitle: 'INFINITY',
    classicTitle: 'Classic',
    classicDesc: 'Pure 3×3 tactical duel · Connect 3',
    infiniteTitle: 'Infinite',
    infiniteDesc: 'Fade Last Leap · 3×3, 5×5 & 7×7',
    aiTitle: 'vs AI',
    aiDesc: 'Unbeatable Minimax & Deep α-β',
    onlineRooms: 'Online',
    challenges: 'Challenges',
    achievements: 'Badges',
    cosmetics: 'Vault',
    settings: 'Settings',
    playNow: 'Start Match',
    rematch: 'Rematch',
    home: 'Home',
    aiThinking: 'AI thinking…',
    yourTurn: 'Your Turn',
    wins: 'Wins',
    draw: 'Draw',
    freeForever: '100% Free · Zero Ads · Offline First',
  },
  es: {
    appTitle: 'TIC TAC TOE',
    appSubtitle: 'INFINITO',
    classicTitle: 'Clásico',
    classicDesc: 'Duelo táctico 3×3 · Conecta 3',
    infiniteTitle: 'Infinito',
    infiniteDesc: 'Salto Fugaz · 3×3, 5×5 y 7×7',
    aiTitle: 'vs IA',
    aiDesc: 'Minimax Imbatible y α-β Profundo',
    onlineRooms: 'En línea',
    challenges: 'Retos',
    achievements: 'Logros',
    cosmetics: 'Estilo',
    settings: 'Ajustes',
    playNow: 'Jugar',
    rematch: 'Revancha',
    home: 'Inicio',
    aiThinking: 'IA pensando…',
    yourTurn: 'Tu Turno',
    wins: 'Gana',
    draw: 'Empate',
    freeForever: '100% Gratis · Sin Anuncios · Offline',
  },
  hi: {
    appTitle: 'टिक टैक टो',
    appSubtitle: 'इन्फिनिटी',
    classicTitle: 'क्लासिक',
    classicDesc: '3×3 रणनीतिक मुकाबला · 3 जोड़ें',
    infiniteTitle: 'इन्फिनिटी',
    infiniteDesc: 'फेड लास्ट लीप · 3×3, 5×5, 7×7',
    aiTitle: 'बनाम AI',
    aiDesc: 'अजेय मिनिमैक्स और डीप α-β',
    onlineRooms: 'ऑनलाइन',
    challenges: 'चुनौतियाँ',
    achievements: 'उपलब्धि',
    cosmetics: 'संग्रह',
    settings: 'सेटिंग्स',
    playNow: 'मैच शुरू करें',
    rematch: 'फिर खेलें',
    home: 'होम',
    aiThinking: 'AI सोच रहा है…',
    yourTurn: 'आपकी बारी',
    wins: 'जीते',
    draw: 'ड्रॉ',
    freeForever: '100% मुफ़्त · बिना विज्ञापन · ऑफ़लाइन',
  },
  ja: {
    appTitle: 'TIC TAC TOE',
    appSubtitle: 'INFINITY',
    classicTitle: 'クラシック',
    classicDesc: '王道3×3対戦 · 3つ揃え',
    infiniteTitle: 'インフィニティ',
    infiniteDesc: '消える一手 · 3×3 / 5×5 / 7×7',
    aiTitle: 'AI対戦',
    aiDesc: '無敗ミニマックス＆深層α-β',
    onlineRooms: 'オンライン',
    challenges: 'チャレンジ',
    achievements: '実績',
    cosmetics: 'スタイル',
    settings: '設定',
    playNow: '対局開始',
    rematch: '再戦',
    home: 'ホーム',
    aiThinking: 'AI思考中…',
    yourTurn: 'あなたの番',
    wins: '勝利',
    draw: '引き分け',
    freeForever: '完全無料・広告なし・オフライン対応',
  },
};

export function t(locale: LocaleCode, key: TranslationKey): string {
  return DICT[locale]?.[key] ?? DICT.en[key];
}
