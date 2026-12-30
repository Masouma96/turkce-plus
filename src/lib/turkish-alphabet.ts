export interface LetterItem {
  upper: string;
  lower: string;
  nameTr: string;
  type: 'back-vowel' | 'front-vowel' | 'consonant';
  tipPrs: string;
  tipEn: string;
  exampleWord: string;
  meaningPrs: string;
  meaningEn: string;
}

export const TURKISH_LETTERS: LetterItem[] = [
  { upper: 'A', lower: 'a', type: 'back-vowel', nameTr: 'a', tipPrs: 'مانند «آ» در کلمه «آب» تلفظ می‌شود.', tipEn: 'An open back vowel, similar to the “a” in father.', exampleWord: 'Araba', meaningPrs: 'موتر / ماشین', meaningEn: 'Car' },
  { upper: 'B', lower: 'b', type: 'consonant', nameTr: 'be', tipPrs: 'مانند «ب» در فارسی تلفظ می‌شود.', tipEn: 'Pronounced like “b” in book.', exampleWord: 'Bebek', meaningPrs: 'نوزاد', meaningEn: 'Baby' },
  { upper: 'C', lower: 'c', type: 'consonant', nameTr: 'ce', tipPrs: 'برخلاف انگلیسی، همیشه مانند «ج» خوانده می‌شود.', tipEn: 'Unlike English, it is always like “j” in jam.', exampleWord: 'Cam', meaningPrs: 'شیشه', meaningEn: 'Glass' },
  { upper: 'Ç', lower: 'ç', type: 'consonant', nameTr: 'çe', tipPrs: 'دقیقاً مانند حرف «چ» تلفظ می‌شود.', tipEn: 'Pronounced like “ch” in church.', exampleWord: 'Çay', meaningPrs: 'چای', meaningEn: 'Tea' },
  { upper: 'D', lower: 'd', type: 'consonant', nameTr: 'de', tipPrs: 'مانند «د» در فارسی تلفظ می‌شود.', tipEn: 'Pronounced like “d” in day.', exampleWord: 'Ders', meaningPrs: 'درس', meaningEn: 'Lesson' },
  { upper: 'E', lower: 'e', type: 'front-vowel', nameTr: 'e', tipPrs: 'مانند «اِ» در ابتدای کلمه «اِمروز» تلفظ می‌شود.', tipEn: 'A front vowel, similar to the “e” in bed.', exampleWord: 'Ev', meaningPrs: 'خانه', meaningEn: 'House' },
  { upper: 'F', lower: 'f', type: 'consonant', nameTr: 'fe', tipPrs: 'مانند «ف» در فارسی تلفظ می‌شود.', tipEn: 'Pronounced like “f” in fish.', exampleWord: 'Fare', meaningPrs: 'موش', meaningEn: 'Mouse' },
  { upper: 'G', lower: 'g', type: 'consonant', nameTr: 'ge', tipPrs: 'همیشه مانند «گ» در فارسی تلفظ می‌شود.', tipEn: 'Pronounced like the hard “g” in go.', exampleWord: 'Gün', meaningPrs: 'روز', meaningEn: 'Day' },
  { upper: 'Ğ', lower: 'ğ', type: 'consonant', nameTr: 'yumuşak ge', tipPrs: '«گ» نرم معمولاً صدای مستقل ندارد و واکه‌ی پیشین را می‌کشد.', tipEn: 'Soft G usually has no separate sound and lengthens the preceding vowel.', exampleWord: 'Yağmur', meaningPrs: 'باران (تقریباً: یامور)', meaningEn: 'Rain' },
  { upper: 'H', lower: 'h', type: 'consonant', nameTr: 'he', tipPrs: 'با جریان ملایم هوا، مانند «ه» در فارسی تلفظ می‌شود.', tipEn: 'A light, breathy “h” sound.', exampleWord: 'Hava', meaningPrs: 'هوا', meaningEn: 'Air / weather' },
  { upper: 'I', lower: 'ı', type: 'back-vowel', nameTr: 'ı', tipPrs: 'بدون نقطه است؛ صدایی از بخش پشتی دهان با لب‌های غیرگرد.', tipEn: 'Dotless ı is a back, unrounded vowel. Keep the lips relaxed.', exampleWord: 'Işık', meaningPrs: 'روشنی / چراغ', meaningEn: 'Light' },
  { upper: 'İ', lower: 'i', type: 'front-vowel', nameTr: 'i', tipPrs: 'با نقطه است (حتی در حالت بزرگ İ) و مانند «ای» تلفظ می‌شود.', tipEn: 'Dotted İ/i is pronounced like “ee” in see, including in uppercase.', exampleWord: 'İsim', meaningPrs: 'اسم / نام', meaningEn: 'Name' },
  { upper: 'J', lower: 'j', type: 'consonant', nameTr: 'je', tipPrs: 'مانند صدای «ژ» در واژه‌ی «ژاکت» تلفظ می‌شود.', tipEn: 'Pronounced like “s” in measure or “j” in French jour.', exampleWord: 'Jilet', meaningPrs: 'تیغ', meaningEn: 'Razor' },
  { upper: 'K', lower: 'k', type: 'consonant', nameTr: 'ke', tipPrs: 'مانند «ک» در فارسی تلفظ می‌شود.', tipEn: 'Pronounced like “k” in kite.', exampleWord: 'Kedi', meaningPrs: 'گربه', meaningEn: 'Cat' },
  { upper: 'L', lower: 'l', type: 'consonant', nameTr: 'le', tipPrs: 'مانند «ل» در فارسی تلفظ می‌شود.', tipEn: 'Pronounced like “l” in lamp.', exampleWord: 'Lale', meaningPrs: 'لاله', meaningEn: 'Tulip' },
  { upper: 'M', lower: 'm', type: 'consonant', nameTr: 'me', tipPrs: 'مانند «م» در فارسی تلفظ می‌شود.', tipEn: 'Pronounced like “m” in moon.', exampleWord: 'Masa', meaningPrs: 'میز', meaningEn: 'Table' },
  { upper: 'N', lower: 'n', type: 'consonant', nameTr: 'ne', tipPrs: 'مانند «ن» در فارسی تلفظ می‌شود.', tipEn: 'Pronounced like “n” in name.', exampleWord: 'Nar', meaningPrs: 'انار', meaningEn: 'Pomegranate' },
  { upper: 'O', lower: 'o', type: 'back-vowel', nameTr: 'o', tipPrs: 'مانند «اُ» باز در کلمه «اُردک» تلفظ می‌شود.', tipEn: 'A rounded back vowel, similar to the “o” in more.', exampleWord: 'Okul', meaningPrs: 'مکتب / مدرسه', meaningEn: 'School' },
  { upper: 'Ö', lower: 'ö', type: 'front-vowel', nameTr: 'ö', tipPrs: 'لب‌ها را گرد کنید، اما صدای «اِ» بدهید.', tipEn: 'Round your lips as for “o”, then make a front “e” vowel.', exampleWord: 'Öğrenci', meaningPrs: 'متعلم / دانش‌آموز', meaningEn: 'Student' },
  { upper: 'P', lower: 'p', type: 'consonant', nameTr: 'pe', tipPrs: 'مانند «پ» در فارسی تلفظ می‌شود.', tipEn: 'Pronounced like “p” in pen.', exampleWord: 'Para', meaningPrs: 'پول', meaningEn: 'Money' },
  { upper: 'R', lower: 'r', type: 'consonant', nameTr: 're', tipPrs: 'با ضربه‌ی کوتاه نوک زبان به سقف دهان ادا می‌شود.', tipEn: 'A short tap or light roll of the tongue.', exampleWord: 'Renk', meaningPrs: 'رنگ', meaningEn: 'Color' },
  { upper: 'S', lower: 's', type: 'consonant', nameTr: 'se', tipPrs: 'همیشه مانند «س» در فارسی تلفظ می‌شود.', tipEn: 'Always pronounced like “s” in sun.', exampleWord: 'Su', meaningPrs: 'آب', meaningEn: 'Water' },
  { upper: 'Ş', lower: 'ş', type: 'consonant', nameTr: 'şe', tipPrs: 'دقیقاً مانند حرف «ش» تلفظ می‌شود.', tipEn: 'Pronounced like “sh” in shoe.', exampleWord: 'Şeker', meaningPrs: 'شکر / قند', meaningEn: 'Sugar' },
  { upper: 'T', lower: 't', type: 'consonant', nameTr: 'te', tipPrs: 'مانند «ت» در فارسی تلفظ می‌شود.', tipEn: 'Pronounced like “t” in tea.', exampleWord: 'Türk', meaningPrs: 'ترک', meaningEn: 'Turkish' },
  { upper: 'U', lower: 'u', type: 'back-vowel', nameTr: 'u', tipPrs: 'مانند «او» کشیده در کلمه «دود» تلفظ می‌شود.', tipEn: 'A close rounded vowel, similar to “oo” in boot.', exampleWord: 'Uçak', meaningPrs: 'طیاره / هواپیما', meaningEn: 'Airplane' },
  { upper: 'Ü', lower: 'ü', type: 'front-vowel', nameTr: 'ü', tipPrs: 'لب‌ها را غنچه کنید، اما صدای «ای» بدهید.', tipEn: 'Round your lips as for “oo”, then make a front “ee” vowel.', exampleWord: 'Üzüm', meaningPrs: 'انگور', meaningEn: 'Grape' },
  { upper: 'V', lower: 'v', type: 'consonant', nameTr: 've', tipPrs: 'مانند «و» در فارسی تلفظ می‌شود.', tipEn: 'Pronounced like “v” in very.', exampleWord: 'Vazo', meaningPrs: 'گلدان', meaningEn: 'Vase' },
  { upper: 'Y', lower: 'y', type: 'consonant', nameTr: 'ye', tipPrs: 'مانند «ی» در فارسی تلفظ می‌شود.', tipEn: 'Pronounced like “y” in yes.', exampleWord: 'Yol', meaningPrs: 'راه', meaningEn: 'Road' },
  { upper: 'Z', lower: 'z', type: 'consonant', nameTr: 'ze', tipPrs: 'مانند «ز» در فارسی تلفظ می‌شود.', tipEn: 'Pronounced like “z” in zebra.', exampleWord: 'Zaman', meaningPrs: 'زمان', meaningEn: 'Time' },
];

export const alphabetLessonData = {
  id: 'a1-alphabet',
  level: 'A1',
  order: 6,
  titleFa: 'الفبای ترکی و راهنمای تلفظ',
  titlePrs: 'الفبای ترکی و راهنمای تلفظ',
  titleTr: 'Türk Alfabesi ve Telaffuz',
  dialogues: TURKISH_LETTERS.map((letter) => ({
    trFormal: `${letter.upper} ${letter.lower} · ${letter.nameTr} · ${letter.exampleWord}`,
    fa: `${letter.tipPrs} مثال: ${letter.exampleWord} — ${letter.meaningPrs}`,
    en: `${letter.tipEn} Example: ${letter.exampleWord} — ${letter.meaningEn}`,
  })),
  grammarNotes: {
    titleFa: 'الفبای ترکی استانبولی: ۲۹ حرف',
    descriptionFa: 'الفبای ترکی ۲۹ حرف دارد. واکه‌های ضخیم با رنگ آبی و واکه‌های ظریف با رنگ نارنجی مشخص شده‌اند. به تفاوت I بدون نقطه و İ نقطه‌دار توجه کنید؛ هر دو حرف جداگانه‌ای هستند.',
    titleEn: 'The Turkish alphabet: 29 letters',
    descriptionEn: 'Turkish uses 29 letters. The vowels are A, E, I, İ, O, Ö, U, and Ü. Dotless I (ı) and dotted İ (i) are distinct letters.',
  },
  exercises: [
    {
      id: 'a1-alphabet-ex1',
      type: 'multiple_choice',
      instructionFa: 'به جایگاه نقطه دقت کنید.',
      instructionEn: 'Pay attention to the dot.',
      promptFa: 'کدام حرف بزرگ، شکل نقطه‌دار واکهٔ i است؟',
      promptEn: 'Which uppercase letter is the dotted form of the vowel i?',
      options: [{ text: 'I', isCorrect: false }, { text: 'İ', isCorrect: true }],
      explanationFa: 'حرف بزرگ İ نقطه‌دار است؛ I بزرگ بدون نقطه با ı کوچک متناظر است.',
      explanationEn: 'Uppercase İ is dotted; uppercase I is the dotless counterpart of lowercase ı.',
    },
    {
      id: 'a1-alphabet-ex2',
      type: 'multiple_choice',
      instructionFa: 'صدای آغازین واژه را با حرف ترکی تطبیق دهید.',
      instructionEn: 'Match the first sound of the word to its Turkish letter.',
      promptFa: 'کدام حرف در Çay مانند «چ» تلفظ می‌شود؟',
      promptEn: 'Which letter in Çay is pronounced like “ch” in “church”?',
      options: [{ text: 'C', isCorrect: false }, { text: 'Ç', isCorrect: true }, { text: 'Ş', isCorrect: false }],
      explanationFa: 'Ç مانند «چ» و C مانند «ج» تلفظ می‌شود.',
      explanationEn: 'Ç sounds like “ch”; C sounds like “j” in “jam”.',
    },
    {
      id: 'a1-alphabet-ex3',
      type: 'multiple_choice',
      instructionFa: 'حرف نرم ترکی را پیدا کنید.',
      instructionEn: 'Identify the Turkish soft-g letter.',
      promptFa: 'کدام حرف معمولاً صدای مستقل ندارد و واکهٔ پیشین را می‌کشد؟',
      promptEn: 'Which letter usually has no separate sound and lengthens the preceding vowel?',
      options: [{ text: 'G', isCorrect: false }, { text: 'Ğ', isCorrect: true }, { text: 'J', isCorrect: false }],
      explanationFa: 'Ğ یا yumuşak ge معمولاً واکهٔ پیشین را می‌کشد یا میان واکه‌ها پیوند ایجاد می‌کند.',
      explanationEn: 'Ğ (yumuşak ge) usually lengthens the preceding vowel or creates a glide between vowels.',
    },
  ],
  vocabs: [],
};
