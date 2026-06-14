export type Locale = "tr" | "en";

export const LOCALES: Locale[] = ["tr", "en"];
export const DEFAULT_LOCALE: Locale = "tr";
export const LOCALE_COOKIE = "jb_locale";

/** A piece of content available in both languages. */
export type Bilingual = { tr: string; en: string };

/** Pick the right language from a bilingual value (or pass through a plain string). */
export function pick(value: Bilingual | string, locale: Locale): string {
  if (typeof value === "string") return value;
  return value[locale] ?? value.tr ?? value.en;
}

export function isLocale(v: unknown): v is Locale {
  return v === "tr" || v === "en";
}

/** Static UI chrome strings (navigation, buttons, labels). */
export const ui = {
  appName: { tr: "JavaBrew", en: "JavaBrew" },
  tagline: {
    tr: "Bytecode'dan ustalığa — adım adım Java.",
    en: "From bytecode to mastery — Java, step by step.",
  },
  heroLead: {
    tr: "Sıfırdan 300. seviyeye kadar Java. OOP, Generics, Stream'ler, eşzamanlılık, JVM içselleri ve Effective Java — gerçek kod çalıştıran challenge'larla.",
    en: "Java from zero to level 300. OOP, Generics, Streams, concurrency, JVM internals and Effective Java — with challenges that run real code.",
  },
  // nav / auth
  login: { tr: "Giriş Yap", en: "Log in" },
  register: { tr: "Kayıt Ol", en: "Sign up" },
  logout: { tr: "Çıkış", en: "Log out" },
  startBrewing: { tr: "Demlemeye Başla", en: "Start Brewing" },
  continueLearning: { tr: "Öğrenmeye Devam Et", en: "Continue Learning" },
  learn: { tr: "Öğren", en: "Learn" },
  roadmap: { tr: "Yol Haritası", en: "Roadmap" },
  dashboard: { tr: "Panelim", en: "Dashboard" },
  // auth form
  email: { tr: "E-posta", en: "Email" },
  password: { tr: "Parola", en: "Password" },
  displayName: { tr: "Görünen Ad", en: "Display name" },
  haveAccount: { tr: "Zaten hesabın var mı?", en: "Already have an account?" },
  noAccount: { tr: "Hesabın yok mu?", en: "Don't have an account?" },
  loginTitle: { tr: "Tekrar hoş geldin", en: "Welcome back" },
  registerTitle: { tr: "Hesap oluştur", en: "Create your account" },
  loginSubtitle: {
    tr: "Fincanını al, kaldığın yerden devam et.",
    en: "Grab your cup and pick up where you left off.",
  },
  registerSubtitle: {
    tr: "İlk fincanın bedava. 300 seviye seni bekliyor.",
    en: "First cup is on us. 300 levels await.",
  },
  // progress / gamification
  beans: { tr: "Çekirdek", en: "Beans" },
  rank: { tr: "Rütbe", en: "Rank" },
  streak: { tr: "Seri", en: "Streak" },
  level: { tr: "Seviye", en: "Level" },
  levelReached: { tr: "Ulaşılan Seviye", en: "Level Reached" },
  completed: { tr: "Tamamlandı", en: "Completed" },
  locked: { tr: "Kilitli", en: "Locked" },
  inProgress: { tr: "Devam ediyor", en: "In progress" },
  unlocked: { tr: "Açık", en: "Unlocked" },
  modules: { tr: "Modüller", en: "Modules" },
  overallProgress: { tr: "Genel İlerleme", en: "Overall progress" },
  // lesson / challenge
  lesson: { tr: "Ders", en: "Lesson" },
  challenges: { tr: "Challenge'lar", en: "Challenges" },
  objectives: { tr: "Hedefler", en: "Objectives" },
  checkAnswer: { tr: "Cevabı Kontrol Et", en: "Check Answer" },
  runCode: { tr: "Kodu Çalıştır", en: "Run Code" },
  submit: { tr: "Gönder", en: "Submit" },
  correct: { tr: "Doğru! ☕", en: "Correct! ☕" },
  incorrect: { tr: "Tekrar dene", en: "Try again" },
  nextLevel: { tr: "Sonraki Seviye", en: "Next Level" },
  prevLevel: { tr: "Önceki Seviye", en: "Previous Level" },
  backToRoadmap: { tr: "Yol Haritasına Dön", en: "Back to Roadmap" },
  completeLevel: { tr: "Seviyeyi Tamamla", en: "Complete Level" },
  levelComplete: { tr: "Seviye Tamamlandı!", en: "Level Complete!" },
  yourCode: { tr: "Kodun", en: "Your Code" },
  output: { tr: "Çıktı", en: "Output" },
  tests: { tr: "Testler", en: "Tests" },
  running: { tr: "Çalışıyor…", en: "Running…" },
  reset: { tr: "Sıfırla", en: "Reset" },
  showHint: { tr: "İpucu", en: "Hint" },
  ejItemRef: { tr: "Effective Java — Madde", en: "Effective Java — Item" },
  allChallengesDone: {
    tr: "Tüm challenge'lar çözüldü — seviye senin!",
    en: "All challenges solved — the level is yours!",
  },
  loginToTrack: {
    tr: "İlerlemeni kaydetmek için giriş yap.",
    en: "Log in to save your progress.",
  },
  comingSoon: {
    tr: "Bu seviyenin içeriği çok yakında demleniyor. ☕",
    en: "This level's content is brewing soon. ☕",
  },
  lockedLevel: {
    tr: "Bu seviye kilitli. Önceki seviyeyi tamamla.",
    en: "This level is locked. Complete the previous level first.",
  },
  minutes: { tr: "dk", en: "min" },
} satisfies Record<string, Bilingual>;

export const difficultyLabel: Record<string, Bilingual> = {
  intro: { tr: "Giriş", en: "Intro" },
  easy: { tr: "Kolay", en: "Easy" },
  medium: { tr: "Orta", en: "Medium" },
  hard: { tr: "Zor", en: "Hard" },
  expert: { tr: "Uzman", en: "Expert" },
};
