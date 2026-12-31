import type { LearningLevel } from '@/lib/learning-level';

export type ExamSkill = 'vocabulary' | 'grammar' | 'reading' | 'communication';
export type ExamLanguageCopy = { prs: string; en: string };

export interface ExamQuestion {
  id: string;
  level: Extract<LearningLevel, 'A1' | 'A2' | 'B1' | 'B2' | 'C1'>;
  skill: ExamSkill;
  topic: ExamLanguageCopy;
  prompt: ExamLanguageCopy;
  passage?: string;
  options: string[];
  correctIndex: number;
  explanation: ExamLanguageCopy;
}

export const examSkills: Record<ExamSkill, ExamLanguageCopy> = {
  vocabulary: { prs: 'واژگان', en: 'Vocabulary' },
  grammar: { prs: 'دستور زبان', en: 'Grammar' },
  reading: { prs: 'درک مطلب', en: 'Reading' },
  communication: { prs: 'ارتباط روزمره', en: 'Everyday communication' },
};

export const examQuestions: ExamQuestion[] = [
  {
    id: 'a1-vocab-morning', level: 'A1', skill: 'vocabulary', topic: { prs: 'واژگان پایه', en: 'Basic vocabulary' },
    prompt: { prs: 'کدام عبارت برای گفتن «صبح بخیر» به کار می‌رود؟', en: 'Which phrase means “Good morning”?' },
    options: ['Günaydın', 'İyi geceler', 'Hoşça kal', 'Afiyet olsun'], correctIndex: 0,
    explanation: { prs: 'Günaydın یعنی صبح بخیر. İyi geceler برای شب‌بخیر و Hoşça kal برای خداحافظی است.', en: 'Günaydın means good morning. İyi geceler is good night, and Hoşça kal is goodbye.' },
  },
  {
    id: 'a1-grammar-plural', level: 'A1', skill: 'grammar', topic: { prs: 'هماهنگی واکه', en: 'Vowel harmony' },
    prompt: { prs: 'پسوند جمع مناسب را برای جملهٔ زیر انتخاب کنید.', en: 'Choose the correct plural suffix for the sentence below.' },
    passage: 'Kitap___ masada.',
    options: ['-lar', '-ler', '-da', '-den'], correctIndex: 0,
    explanation: { prs: 'آخرین واکهٔ kitap حرف a و از واکه‌های پسین است؛ پس شکل -lar می‌آید. جمله یعنی «کتاب‌ها روی میز هستند».', en: 'The last vowel in kitap is the back vowel a, so the plural form is -lar: “The books are on the table.”' },
  },
  {
    id: 'a1-dialogue-intro', level: 'A1', skill: 'communication', topic: { prs: 'معرفی', en: 'Introductions' },
    prompt: { prs: 'بهترین پاسخ به این گفت‌وگو کدام است؟', en: 'Choose the most suitable reply.' },
    passage: '— Merhaba, ben Ece. Sizin adınız ne?\n— ...',
    options: ['Benim adım Ali. Memnun oldum.', 'Saat üçte buluşalım.', 'Evet, otobüsle geldim.', 'Geçmiş olsun, dinlenin.'], correctIndex: 0,
    explanation: { prs: 'در پاسخ به پرسیدن نام، نام خود را می‌گوییم؛ Memnun oldum یعنی از آشنایی خوشوقتم.', en: 'The question asks for your name. “Benim adım Ali” answers it, and “Memnun oldum” means “Nice to meet you.”' },
  },
  {
    id: 'a2-vocab-ticket', level: 'A2', skill: 'vocabulary', topic: { prs: 'واژگان سفر', en: 'Travel vocabulary' },
    prompt: { prs: 'جملهٔ «Otobüsü kaçırdım» چه معنایی دارد؟', en: 'What does “Otobüsü kaçırdım” mean?' },
    options: ['Otobüse zamanında yetişemedim.', 'Otobüsü tamir ettim.', 'Otobüsle yolculuk yaptım.', 'Otobüsten indim.'], correctIndex: 0,
    explanation: { prs: 'در این بافت، kaçırmak یعنی از دست دادن یا نرسیدن به وسیلهٔ نقلیه؛ جمله می‌گوید «اتوبوس را از دست دادم».', en: 'In this context, kaçırmak means to miss a vehicle. The sentence means “I missed the bus.”' },
  },
  {
    id: 'a2-grammar-locative', level: 'A2', skill: 'grammar', topic: { prs: 'پسوند مکانی', en: 'Locative suffix' },
    prompt: { prs: 'پسوند مکانی درست را برای جملهٔ زیر انتخاب کنید.', en: 'Choose the correct locative suffix for the sentence below.' },
    passage: 'Kütüphane___ sessizce çalışıyoruz.',
    options: ['-de', '-da', '-den', '-e'], correctIndex: 0,
    explanation: { prs: 'Kütüphane با واکهٔ جلویی e پایان می‌یابد؛ پس پسوند مکانی -de است: «در کتابخانه آرام کار می‌کنیم».', en: 'Kütüphane has the front vowel e, so the locative suffix is -de: “We are studying quietly in the library.”' },
  },
  {
    id: 'a2-reading-weekend', level: 'A2', skill: 'reading', topic: { prs: 'خواندن برنامه', en: 'Reading a schedule' },
    prompt: { prs: 'بر اساس متن، سارا روز یکشنبه چه برنامه‌ای دارد؟', en: 'According to the passage, what is Sara doing on Sunday?' },
    passage: 'Sara cumartesi günü pazara gidecek. Pazar günü ise evde kalıp yeni aldığı kitabı okuyacak. Akşam arkadaşlarıyla telefonla konuşacak.',
    options: ['Pazara gidecek.', 'Evde kitap okuyacak.', 'Arkadaşlarıyla sinemaya gidecek.', 'İş için seyahat edecek.'], correctIndex: 1,
    explanation: { prs: 'متن می‌گوید شنبه به بازار می‌رود و یکشنبه در خانه می‌ماند و کتاب تازه‌اش را می‌خواند.', en: 'The passage says Sara goes to the market on Saturday. On Sunday she stays home and reads her new book.' },
  },
  {
    id: 'b1-vocab-false-friend-aktuel', level: 'B1', skill: 'vocabulary', topic: { prs: 'واژهٔ گمراه‌کننده', en: 'False friend' },
    prompt: { prs: 'در عبارت زیر، واژهٔ اول چه معنایی دارد؟', en: 'What does the first word in the phrase below mean?' },
    passage: 'aktüel konular',
    options: ['Güncel', 'Gerçek', 'Eski', 'Gizli'], correctIndex: 0,
    explanation: { prs: 'aktüel در ترکی معمولاً «روز، جاری یا مربوط به موضوعات روز» است؛ با واژهٔ انگلیسی actual به معنای واقعی یکی نیست.', en: 'In Turkish, aktüel usually means current or topical. It is a false friend of English actual, which means real.' },
  },
  {
    id: 'b1-grammar-condition', level: 'B1', skill: 'grammar', topic: { prs: 'شرط', en: 'Conditionals' },
    prompt: { prs: 'جملهٔ زیر را کامل کنید.', en: 'Complete the sentence below.' },
    passage: 'Eğer erken çıkarsak, trene ...',
    options: ['yetişebiliriz.', 'yetişmiştik.', 'yetişmemize.', 'yetişirken.'], correctIndex: 0,
    explanation: { prs: 'اگر زود بیرون برویم، می‌توانیم به قطار برسیم. ساختار -sak شرط را می‌سازد و پاسخ با امکان/نتیجهٔ آینده می‌آید.', en: '“If we leave early, we can catch the train.” The -sak form introduces the condition, followed by a possible result.' },
  },
  {
    id: 'b1-dialogue-delay', level: 'B1', skill: 'communication', topic: { prs: 'هماهنگی روزمره', en: 'Everyday coordination' },
    prompt: { prs: 'دوستتان جملهٔ زیر را می‌گوید. پاسخ مناسب چیست؟', en: 'A friend says the following. What is a suitable reply?' },
    passage: 'Toplantıya on dakika geç kalacağım.',
    options: ['Haber verdiğin için sağ ol, başlayınca notları paylaşırım.', 'Dün akşam çok güzel bir film izledim.', 'Bu çantanın rengi biraz koyu.', 'Tatil için üç hafta önce rezervasyon yaptık.'], correctIndex: 0,
    explanation: { prs: 'دوست خبر می‌دهد که دیر می‌رسد؛ تشکر از اطلاع‌دادن و پیشنهاد فرستادن یادداشت‌ها پاسخ مرتبط و طبیعی است.', en: 'The friend is warning that they will be late. Acknowledging the message and offering the notes is relevant and natural.' },
  },
  {
    id: 'b2-reading-library', level: 'B2', skill: 'reading', topic: { prs: 'خواندن انتقادی', en: 'Critical reading' },
    prompt: { prs: 'نویسنده دربارهٔ طرح چه موضعی دارد؟', en: 'What is the writer’s position on the proposal?' },
    passage: 'Belediyenin yeni ulaşım planı, merkezdeki araç trafiğini azaltmayı hedefliyor. İlk üç aylık veriler otobüs kullanımında artış olduğunu gösterse de çevre mahallelerde sefer sıklığı henüz yeterli değil. Bu nedenle planın başarılı olduğu sonucuna varmak için erken; hizmet dağılımı düzeltilmeden ölçümler eksik kalacaktır.',
    options: ['Plan kesinlikle başarısız olmuştur.', 'İlk işaretler olumlu olsa da kesin sonuç için erken ve hizmet dağılımı eksiktir.', 'Otobüs kullanımı azalmıştır.', 'Yazar ulaşım verilerinin toplanmasına karşıdır.'], correctIndex: 1,
    explanation: { prs: 'نویسنده افزایش استفاده از اتوبوس را نشانهٔ مثبت می‌داند، اما به کمبود سرویس در حومه اشاره می‌کند و نتیجه‌گیری قطعی را زودهنگام می‌داند.', en: 'The writer notes higher bus use as a positive sign, but says service is still insufficient in outer neighborhoods and a final verdict would be premature.' },
  },
  {
    id: 'b2-grammar-necessity', level: 'B2', skill: 'grammar', topic: { prs: 'ساختار ضرورت', en: 'Necessity structure' },
    prompt: { prs: 'جملهٔ زیر را با ساختار طبیعی کامل کنید.', en: 'Complete the sentence below naturally.' },
    passage: 'Veriler yeniden incelenmeli; sonuçlar ...',
    options: ['dikkatle değerlendirilmelidir.', 'dün değerlendirmiştik.', 'değerlendirmenin masasında.', 'değerlendirilirken gelmiş.'], correctIndex: 0,
    explanation: { prs: 'هر دو بخش دربارهٔ ضرورت بررسی‌اند. ارزیابی‌شدن با -melidir ضرورت را بیان می‌کند و با جملهٔ نخست هم‌خوان است.', en: 'Both clauses express what needs to be done. Değerlendirilmelidir uses the necessity form and fits the sentence.' },
  },
  {
    id: 'b2-vocab-false-friend-fabrika', level: 'B2', skill: 'vocabulary', topic: { prs: 'واژهٔ گمراه‌کننده', en: 'False friend' },
    prompt: { prs: 'در جملهٔ زیر، واژهٔ اول چه معنایی دارد؟', en: 'What does the first word in the sentence below mean?' },
    passage: 'Fabrika sabah vardiyasında üretime başladı.',
    options: ['Kumaş', 'Fabrika', 'Satış ofisi', 'Tren istasyonu'], correctIndex: 0,
    explanation: { prs: 'Fabrika در ترکی به معنای کارخانه است، نه fabric انگلیسی به معنای پارچه.', en: 'Fabrika means factory in Turkish. It is not the English word fabric, meaning cloth.' },
  },
  {
    id: 'c1-reading-study', level: 'C1', skill: 'reading', topic: { prs: 'استنباط از متن', en: 'Inference' },
    prompt: { prs: 'کدام نتیجه با متن سازگارتر است؟', en: 'Which conclusion is best supported by the passage?' },
    passage: 'Araştırma, uzaktan çalışmanın verimliliği her koşulda artırdığını ileri sürmüyor. Bulgular, görevlerin niteliği ve ekip içi iletişim düzeni hesaba katıldığında bazı çalışanların odaklanma süresinin uzadığını gösteriyor. Bununla birlikte, yeni başlayanların geri bildirim alma fırsatlarının azalması, aynı uygulamanın herkes için eşit sonuç vermediğini düşündürüyor.',
    options: ['Uzaktan çalışma herkesi kesin olarak daha verimli yapar.', 'Görev ve iletişim koşulları sonucu etkiler; gruplar farklı sonuç yaşayabilir.', 'Araştırma ekip içi iletişimi önemsiz buluyor.', 'Yeni başlayanlar daha çok geri bildirim alıyor.'], correctIndex: 1,
    explanation: { prs: 'متن اثر شرایط وظیفه و ارتباط را برجسته می‌کند و می‌گوید نتیجه برای همه یکسان نیست؛ ادعای افزایش همگانی نمی‌کند.', en: 'The passage emphasizes task and communication conditions and says outcomes differ across groups; it does not claim a universal productivity gain.' },
  },
  {
    id: 'c1-grammar-concession', level: 'C1', skill: 'grammar', topic: { prs: 'ساختار امتیازی', en: 'Concessive structure' },
    prompt: { prs: 'بخش آغازین جملهٔ زیر چه نقشی دارد؟', en: 'What is the role of the opening clause in the sentence below?' },
    passage: 'Komisyon, verilerin sınırlı olduğunu kabul etmekle birlikte, önerinin pilot uygulamada denenebileceğini belirtti.',
    options: ['Bir sınırlamayı kabul edip ardından ana görüşü sunar.', 'Öneriyi reddetme nedenini kesin olarak bildirir.', 'İki olayı zaman sırasıyla anlatır.', 'Komisyona doğrudan bir emir verir.'], correctIndex: 0,
    explanation: { prs: 'ساختار -mekle birlikte معنای «با وجود اینکه/در عین پذیرفتنِ» می‌دهد؛ کمیسیون محدودیت داده را می‌پذیرد اما آزمایش آزمایشی پیشنهاد را ممکن می‌داند.', en: '-mekle birlikte is concessive: “while acknowledging.” The commission accepts the data limitation but still considers a pilot possible.' },
  },
  {
    id: 'c1-dialogue-compromise', level: 'C1', skill: 'communication', topic: { prs: 'گفت‌وگوی حرفه‌ای', en: 'Professional communication' },
    prompt: { prs: 'همکارتان جملهٔ زیر را می‌گوید. کدام پاسخ حرفه‌ای‌تر است؟', en: 'A colleague says the following. Which reply is most professional?' },
    passage: 'Bütçenin bu kapsamı karşılayacağından emin değilim.',
    options: ['Kaygınızı anlıyorum; kapsamı birlikte önceliklendirip uygulanabilir bir seçenek çıkarabiliriz.', 'Bütçe hakkında konuşmayalım, konu kapandı.', 'Ben bu raporu geçen ay okumuştum.', 'Yarın hava güzel olursa yürüyüşe çıkarım.'], correctIndex: 0,
    explanation: { prs: 'این پاسخ نگرانی را به رسمیت می‌شناسد و راه‌حل مشارکتی پیشنهاد می‌دهد؛ لحن حرفه‌ای و مرتبط دارد.', en: 'This reply acknowledges the concern and proposes collaborative prioritization, keeping a professional and relevant tone.' },
  },
];
