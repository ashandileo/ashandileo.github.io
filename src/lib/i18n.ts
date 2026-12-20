import { localePacks, locales } from './site';

export type Lang = (typeof locales)[number];
export type LangPreference = Lang | 'auto';

export const languageNames: Record<Lang, string> = { en: 'English', id: 'Bahasa Indonesia' };
export const localeTag: Record<Lang, string> = { en: 'en-GB', id: 'id' };
export const isLang = (value: unknown): value is Lang => locales.includes(value as Lang);

export const uiStrings = {
  en: { previousStory: 'Previous story', like: 'Like', unlike: 'Unlike', pauseStory: 'Pause', playStory: 'Play', nextStory: 'Next story', readMore: 'Read more →', close: 'Close', viewDetail: 'View detail →', seeWork: 'See selected work →', socialProfiles: 'Social profiles', credits: 'Credits', sideProjects: 'Side projects', filterProjects: 'Filter projects', projectFilters: { all: 'All', freelance: 'Freelance', independent: 'Personal' }, prevProjects: 'Previous projects', nextProjects: 'Next projects', moreWork: 'More work', stack: 'Stack', skipToContent: 'Skip to content', language: 'Language', automatic: 'Automatic', browserLanguage: 'Browser language', sectionNav: 'Section navigation', allSections: 'All sections', previousSection: 'Previous section', nextSection: 'Next section', previousArticle: 'Previous article', nextArticle: 'Next article', rotateLeft: 'Rotate cover left', rotateRight: 'Rotate cover right', previewArticle: 'Preview article', previewTag: 'Take a closer look ↗', minutesRead: 'min read', sendMessage: 'Send message ↗', copyEmail: 'Copy email address', copied: 'Copied!', copyManual: 'Copy manually:', copySelected: 'Address selected. Copy it manually.', offline: 'Offline · external links may be unavailable', music: { player: 'Music player', play: 'Play', pause: 'Pause', next: 'Next track', previous: 'Previous track', expand: 'Show lyrics', collapse: 'Hide lyrics', minimize: 'Minimize player', open: 'Open music player', seek: 'Seek', lyrics: 'Lyrics', unavailable: 'This video can’t play here', lyricsFrom: 'Synced lyrics from LRCLIB' }, typeNote: ['02 / Room to read', (s: number, l: number) => `${s}px type, ${l}px line height. One column for comfortable reading.`] },
  id: { previousStory: 'Cerita sebelumnya', like: 'Suka', unlike: 'Batal suka', pauseStory: 'Jeda', playStory: 'Putar', nextStory: 'Cerita berikutnya', readMore: 'Baca selengkapnya →', close: 'Tutup', viewDetail: 'Lihat detail →', seeWork: 'Lihat karya pilihan →', socialProfiles: 'Profil sosial', credits: 'Kredit', sideProjects: 'Proyek sampingan', filterProjects: 'Filter proyek', projectFilters: { all: 'Semua', freelance: 'Freelance', independent: 'Pribadi' }, prevProjects: 'Proyek sebelumnya', nextProjects: 'Proyek berikutnya', moreWork: 'Karya lainnya', stack: 'Tumpukan teknologi', skipToContent: 'Langsung ke konten', language: 'Bahasa', automatic: 'Otomatis', browserLanguage: 'Bahasa browser', sectionNav: 'Navigasi bagian', allSections: 'Semua bagian', previousSection: 'Bagian sebelumnya', nextSection: 'Bagian berikutnya', previousArticle: 'Artikel sebelumnya', nextArticle: 'Artikel berikutnya', rotateLeft: 'Putar cover ke kiri', rotateRight: 'Putar cover ke kanan', previewArticle: 'Lihat artikel', previewTag: 'Lihat lebih dekat ↗', minutesRead: 'menit baca', sendMessage: 'Kirim pesan ↗', copyEmail: 'Salin alamat email', copied: 'Tersalin!', copyManual: 'Salin secara manual:', copySelected: 'Teks dipilih. Salin secara manual.', offline: 'Offline · tautan eksternal mungkin tidak tersedia', music: { player: 'Pemutar musik', play: 'Putar', pause: 'Jeda', next: 'Lagu berikutnya', previous: 'Lagu sebelumnya', expand: 'Tampilkan lirik', collapse: 'Sembunyikan lirik', minimize: 'Kecilkan pemutar', open: 'Buka pemutar musik', seek: 'Geser posisi lagu', lyrics: 'Lirik', unavailable: 'Video ini tidak bisa diputar di sini', lyricsFrom: 'Lirik tersinkron dari LRCLIB' }, typeNote: ['02 / Ruang untuk membaca', (s: number, l: number) => `Teks ${s}px, tinggi baris ${l}px. Satu kolom agar nyaman dibaca.`] },
} as const;
export type UiStrings = (typeof uiStrings)[Lang];

export function detectLanguage(): Lang {
  for (const locale of navigator.languages || [navigator.language]) {
    const code = locale.toLowerCase().split('-')[0];
    if (isLang(code)) return code;
  }
  return 'en';
}

const PREFERENCE_KEY = 'folio.language-preference';
export function readLanguagePreference(): LangPreference {
  try {
    const saved = localStorage.getItem(PREFERENCE_KEY);
    if (saved === 'auto' || isLang(saved)) return saved;
  } catch { /* storage unavailable */ }
  return 'auto';
}
export function saveLanguagePreference(value: LangPreference) {
  try { localStorage.setItem(PREFERENCE_KEY, value); } catch { /* storage unavailable */ }
}

/** Authored HTML for a copy key in a language, falling back to English. */
export const copyFor = (lang: Lang, key: string) => localePacks[lang].copy[key] ?? localePacks.en.copy[key] ?? '';
