export interface PersianSpeakerInsightCopy {
  prs: { title: string; body: string; example?: string };
  en: { title: string; body: string; example?: string };
}

const lessonInsights: Record<string, PersianSpeakerInsightCopy> = {
  'a1-01': {
    prs: { title: 'ترتیب آشنای جمله، پسوندهای تازه', body: 'ترکی مانند فارسی معمولاً فعل را در پایان جمله می‌آورد. در معرفی نام، پسوند ملکی هم به واژه می‌چسبد.', example: 'Benim adım Sara. · اسم من سارا است.' },
    en: { title: 'A familiar word order, new endings', body: 'Like Persian, Turkish often places the verb at the end. In this introduction, possession is marked with an ending on the noun.', example: 'Benim adım Sara. · My name is Sara.' },
  },
  'a1-04': {
    prs: { title: 'ترکی جنس دستوری ندارد', body: 'برای آدم‌ها و چیزها ضمیر مذکر و مؤنث جداگانه وجود ندارد؛ o می‌تواند به معنی «او» یا «آن» باشد.', example: 'O öğrenci. · او دانشجو است.' },
    en: { title: 'Turkish has no grammatical gender', body: 'Turkish does not use separate masculine and feminine pronouns. O can mean he, she, or it.', example: 'O öğrenci. · He, she, or they are a student.' },
  },
  'a1-05': {
    prs: { title: 'پسوند مکان به واژه می‌چسبد', body: 'در فارسی معمولاً «در» را جدا می‌آوریم؛ در ترکی پسوند -da/-de به پایان اسم وصل می‌شود و با واکه هماهنگ می‌شود.', example: 'evde · در خانه | okulda · در مکتب' },
    en: { title: 'The location ending attaches to the noun', body: 'Persian usually uses a separate preposition for “in/at”. Turkish attaches -da/-de to the noun and matches its vowels.', example: 'evde · at home | okulda · at school' },
  },
  'a1-alphabet': {
    prs: { title: 'I و İ دو حرف جدا هستند', body: 'I بی‌نقطه صدای پسین ı دارد؛ İ نقطه‌دار صدای پیشین i دارد. جای نقطه در ترکی معنا‌ساز است.', example: 'ışık · نور | isim · نام' },
    en: { title: 'I and İ are different letters', body: 'Dotless I is the back vowel ı; dotted İ is the front vowel i. The dot changes the sound and is part of the letter.', example: 'ışık · light | isim · name' },
  },
  'a2-01': {
    prs: { title: 'مراقب واژه‌های شبیه باشید', body: 'شباهت ظاهری همیشه به معنی مشترک نیست؛ واژه را در جمله یاد بگیرید تا معنی ترکی با فارسی قاطی نشود.', example: 'hasta = بیمار؛ bekâr = مجرد' },
    en: { title: 'Watch for look-alike words', body: 'Similar-looking words do not always share a meaning. Learn them in context so Turkish and Persian meanings stay distinct.', example: 'hasta = ill/patient; bekâr = single/unmarried' },
  },
  'a2-03': {
    prs: { title: 'درخواست را با توانستن نرم کنید', body: 'ساختار -ebilir miyim? درخواست مؤدبانه می‌سازد. این پسوند به واژه وصل می‌شود و واکه‌هایش با آخرین واکه هماهنگ‌اند.', example: 'Bir çay alabilir miyim? · می‌توانم یک چای بگیرم؟' },
    en: { title: 'Soften a request with “could”', body: 'The attached pattern -ebilir miyim? makes a polite request. Its vowels follow Turkish vowel harmony.', example: 'Bir çay alabilir miyim? · Could I have a tea?' },
  },
  'b1-01': {
    prs: { title: 'پل ساختاری فارسی و ترکی', body: 'هر دو زبان اغلب ترتیب فاعل، مفعول، فعل دارند. تفاوت مهم این است که ترکی رابطه‌ها را بیشتر با پسوندهای چسبیده نشان می‌دهد.', example: 'Ben kitabı okudum. · من کتاب را خواندم.' },
    en: { title: 'A structural bridge between Persian and Turkish', body: 'Both languages often use subject–object–verb order. Turkish marks many relationships with attached suffixes.', example: 'Ben kitabı okudum. · I read the book.' },
  },
  'b2-04': {
    prs: { title: 'رسمیت را در انتخاب فعل نشان دهید', body: 'در درخواست‌ها و مکاتبات رسمی، ساختار مؤدبانه و ضمیر siz را به کار ببرید؛ صمیمی بودنِ فارسی را به ترکی رسمی منتقل نکنید.', example: 'Başvurumu değerlendirebilir misiniz? · می‌توانید درخواست مرا بررسی کنید؟' },
    en: { title: 'Show formality in the verb', body: 'Use polite forms and siz in formal requests. Do not carry a casual register into a Turkish workplace or application.', example: 'Başvurumu değerlendirebilir misiniz? · Could you review my application?' },
  },
};

export function getPersianSpeakerInsight(lessonId: string) {
  return lessonInsights[lessonId] ?? null;
}

export const homepagePersianSpeakerInsight: PersianSpeakerInsightCopy = {
  prs: { title: 'ترکی را از دری/فارسی خودتان بهتر بشناسید', body: 'شباهت ترتیب جمله‌ها کمک می‌کند؛ پسوندها، هماهنگی واکه‌ها و واژه‌های هم‌شکل را با نکته‌های ویژهٔ فارسی‌زبانان تمرین کنید.', example: 'Hasta یعنی بیمار؛ خسته نیست.' },
  en: { title: 'Learn Turkish through your Persian or Dari', body: 'Use familiar sentence patterns as a bridge, then focus on attached suffixes, vowel harmony, and words that look alike but mean different things.', example: 'Hasta means ill or patient, not tired.' },
};
