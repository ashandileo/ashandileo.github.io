import { localePacks, locales } from './site';

export type Lang = (typeof locales)[number];
export type LangPreference = Lang | 'auto';

export const languageNames: Record<Lang, string> = { en: 'English', id: 'Bahasa Indonesia', zh: '简体中文' };
export const localeTag: Record<Lang, string> = { en: 'en-GB', id: 'id', zh: 'zh-CN' };
export const isLang = (value: unknown): value is Lang => locales.includes(value as Lang);

export const uiStrings = {
  en: { previousStory: 'Previous story', like: 'Like', unlike: 'Unlike', pauseStory: 'Pause', playStory: 'Play', nextStory: 'Next story', readMore: 'Read more →', close: 'Close', viewDetail: 'View detail →', seeWork: 'See selected work →', socialProfiles: 'Social profiles', credits: 'Credits', sideProjects: 'Side projects', moreWork: 'More work', stack: 'Stack', skipToContent: 'Skip to content', language: 'Language', automatic: 'Automatic', browserLanguage: 'Browser language', sectionNav: 'Section navigation', previousSection: 'Previous section', nextSection: 'Next section', previousArticle: 'Previous article', nextArticle: 'Next article', rotateLeft: 'Rotate cover left', rotateRight: 'Rotate cover right', previewArticle: 'Preview article', previewTag: 'Take a closer look ↗', minutesRead: 'min read', sendMessage: 'Send message ↗', copyEmail: 'Copy email address', copied: 'Copied!', copyManual: 'Copy manually:', copySelected: 'Address selected. Copy it manually.', offline: 'Offline · external links may be unavailable', typeNote: ['02 / Room to read', (s: number, l: number) => `${s}px type, ${l}px line height. One column for comfortable reading.`] },
  id: { previousStory: 'Cerita sebelumnya', like: 'Suka', unlike: 'Batal suka', pauseStory: 'Jeda', playStory: 'Putar', nextStory: 'Cerita berikutnya', readMore: 'Baca selengkapnya →', close: 'Tutup', viewDetail: 'Lihat detail →', seeWork: 'Lihat karya pilihan →', socialProfiles: 'Profil sosial', credits: 'Kredit', sideProjects: 'Proyek sampingan', moreWork: 'Karya lainnya', stack: 'Tumpukan teknologi', skipToContent: 'Langsung ke konten', language: 'Bahasa', automatic: 'Otomatis', browserLanguage: 'Bahasa browser', sectionNav: 'Navigasi bagian', previousSection: 'Bagian sebelumnya', nextSection: 'Bagian berikutnya', previousArticle: 'Artikel sebelumnya', nextArticle: 'Artikel berikutnya', rotateLeft: 'Putar cover ke kiri', rotateRight: 'Putar cover ke kanan', previewArticle: 'Lihat artikel', previewTag: 'Lihat lebih dekat ↗', minutesRead: 'menit baca', sendMessage: 'Kirim pesan ↗', copyEmail: 'Salin alamat email', copied: 'Tersalin!', copyManual: 'Salin secara manual:', copySelected: 'Teks dipilih. Salin secara manual.', offline: 'Offline · tautan eksternal mungkin tidak tersedia', typeNote: ['02 / Ruang untuk membaca', (s: number, l: number) => `Teks ${s}px, tinggi baris ${l}px. Satu kolom agar nyaman dibaca.`] },
  zh: { previousStory: '上一个故事', like: '点赞', unlike: '取消点赞', pauseStory: '暂停', playStory: '播放', nextStory: '下一个故事', readMore: '阅读全文 →', close: '关闭', viewDetail: '查看详情 →', seeWork: '查看精选作品 →', socialProfiles: '社交主页', credits: '致谢', sideProjects: '个人项目', moreWork: '更多作品', stack: '技术栈', skipToContent: '跳到正文', language: '语言', automatic: '自动', browserLanguage: '浏览器语言', sectionNav: '版块导航', previousSection: '上一版块', nextSection: '下一版块', previousArticle: '上一篇文章', nextArticle: '下一篇文章', rotateLeft: '向左旋转封面', rotateRight: '向右旋转封面', previewArticle: '预览文章', previewTag: '凑近看看 ↗', minutesRead: '分钟阅读', sendMessage: '发送消息 ↗', copyEmail: '复制邮箱地址', copied: '已复制!', copyManual: '请手动复制:', copySelected: '已选中地址,请手动复制。', offline: '离线 · 外部链接可能无法访问', typeNote: ['02 / 阅读的空间', (s: number, l: number) => `字号 ${s}px,行高 ${l}px。单栏排版,阅读更舒适。`] },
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
