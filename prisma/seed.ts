import { Prisma } from '@prisma/client';
import type { LearningLevel, LearningSkill } from '@prisma/client';
import { isDeepStrictEqual } from 'node:util';
import { alphabetLessonData } from '../src/lib/turkish-alphabet';
import { publishPathVersion } from '../src/lib/curriculum-management';
import { prisma } from '../src/lib/prisma';

const a1LessonsData = [
  {
    id: 'a1-01', level: 'A1', order: 1,
    titleFa: 'سلام، خداحافظی و معرفی خود', titlePrs: 'سلام، خداحافظی و معرفی خود',
    titleTr: 'Selamlaşma ve Tanışma',
    dialogues: [
      { speaker: 'A', trFormal: 'Merhaba! Benim adım Emre. Senin adın ne?', trSpoken: 'Meraba! Benim adım Emre. Senin adın ne?', fa: 'سلام! اسم من امره است. اسم تو چیست؟' },
      { speaker: 'B', trFormal: 'Merhaba Emre! Benim adım Sara. Memnun oldum.', trSpoken: 'Meraba Emre! Benim adım Sara. Memnun oldum.', fa: 'سلام امره! اسم من سارا است. از آشنایی خوشبختم.' },
    ],
    grammarNotes: { titleFa: 'قانون طلایی جمع بستن (هماهنگی اصوات)', descriptionFa: 'اگر آخرین حرف صدادار کلمه ضخیم (a, ı, o, u) باشد پسوند آبی -lar و اگر ظریف (e, i, ö, ü) باشد پسوند نارنجی -ler می‌گیرد.' },
    exercises: [
      { id: 'a1-01-ex1', type: 'fill_suffix', instructionFa: 'پسوند جمع مناسب را برای کلمه «شب» انتخاب کنید:', stem: 'Akşam', meaningFa: 'شب‌ها / عصر بخیر (İyi akşamlar)', audioUrl: '', options: [{ text: 'lar', vowelType: 'back', isCorrect: true }, { text: 'ler', vowelType: 'front', isCorrect: false }], explanationFa: 'آخرین واکه‌ی Akşam حرف ضخیم «a» است؛ پس پسوند آبی -lar می‌گیرد.', contrastExample: { stem: 'Ev', suffix: 'ler', result: 'Evler', explanationFa: 'آخرین واکه‌ی Ev حرف ظریف «e» است؛ پس پسوند نارنجی -ler می‌گیرد.' } },
      { id: 'a1-01-ex2', type: 'word_order', instructionFa: 'کلمات زیر را مرتب کنید:', promptFa: 'اسم من سارا است.', words: ['Sara', 'adım', 'Benim'], answer: 'Benim adım Sara', explanationFa: 'در ترکی ساختار «Benim adım + [اسم]» برای معرفی نام به کار می‌رود.' },
    ],
    vocabs: [
      { wordTr: 'Merhaba', spokenTr: 'Meraba', meaningFa: 'سلام', meaningPrs: 'سلام', vowelType: 'back' },
      { wordTr: 'İyi akşamlar', spokenTr: 'İyi akşamlar', meaningFa: 'عصر بخیر', meaningPrs: 'شام بخیر', vowelType: 'back' },
      { wordTr: 'Memnun oldum', spokenTr: 'Memnun oldum', meaningFa: 'خوشبختم', meaningPrs: 'خوشبخت شدم', vowelType: 'back' },
    ],
  },
  {
    id: 'a1-02', level: 'A1', order: 2,
    titleFa: 'اهل کجا هستی؟ (ملیت‌ها و شهرها)', titlePrs: 'از کجا هستی؟ (ملیت‌ها و شهرها)',
    titleTr: 'Nerelisin? (Ülkeler ve Milletler)',
    dialogues: [
      { speaker: 'A', trFormal: 'Nerelisin? Türkiyeli misin?', trSpoken: 'Nerelisin? Türkiyeli misin?', fa: 'اهل کجا هستی؟ اهل ترکیه هستی؟' },
      { speaker: 'B', trFormal: 'Hayır, ben Afganistanlıyım. Sen nerelisin?', trSpoken: 'Hayır, ben Afganistanlıyım. Sen nerelisin?', fa: 'نه، من اهل افغانستان هستم. تو اهل کجایی؟' },
      { speaker: 'A', trFormal: 'Ben İranlıyım, Tahran’dan geliyorum.', trSpoken: 'Ben İranlıyım, Tahrandan geliyom.', fa: 'من اهل ایران هستم، از تهران می‌آیم.' },
    ],
    grammarNotes: { titleFa: 'پسوند اهل بودن (-lı / -li / -lu / -lü)', descriptionFa: 'برای بیان اینکه اهل کجا هستید، پس از نام کشور یا شهر پسوند می‌آید. شکل پسوند با آخرین واکه هماهنگ می‌شود: ضخیم‌ها پسوند آبی (-lı / -lu) و ظریف‌ها پسوند نارنجی (-li / -lü) می‌گیرند.' },
    exercises: [
      { id: 'a1-02-ex1', type: 'fill_suffix', instructionFa: 'پسوند مناسب برای «اهل کابل» را انتخاب کنید:', stem: 'Kâbil', meaningFa: 'اهل کابل (کابلی)', audioUrl: '', options: [{ text: 'li', vowelType: 'front', isCorrect: true }, { text: 'lı', vowelType: 'back', isCorrect: false }, { text: 'lu', vowelType: 'back', isCorrect: false }], explanationFa: 'آخرین واکه‌ی Kâbil حرف ظریف «i» است؛ بنابراین پسوند نارنجی -li درست است.' },
      { id: 'a1-02-ex2', type: 'word_order', instructionFa: 'جمله‌ی زیر را به ترکی بسازید:', promptFa: 'تو اهل کجا هستی؟', words: ['nerelisin', 'Sen'], answer: 'Sen nerelisin', explanationFa: 'در این جمله‌ی ساده، Sen پیش از nerelisin می‌آید.' },
    ],
    vocabs: [
      { wordTr: 'Nerelisin?', spokenTr: 'Nerelisin?', meaningFa: 'اهل کجایی؟', meaningPrs: 'اهل کجایی؟', vowelType: 'front' },
      { wordTr: 'Afganistanlı', spokenTr: 'Afganistanlı', meaningFa: 'اهل افغانستان', meaningPrs: 'اهل افغانستان', vowelType: 'back' },
      { wordTr: 'İranlı', spokenTr: 'İranlı', meaningFa: 'اهل ایران', meaningPrs: 'اهل ایران', vowelType: 'back' },
    ],
  },
  {
    id: 'a1-03', level: 'A1', order: 3,
    titleFa: 'اعداد و پرسیدن سن', titlePrs: 'اعداد و پرسیدن سن',
    titleTr: 'Sayılar ve Yaş Sorma',
    dialogues: [
      { speaker: 'A', trFormal: 'Kaç yaşındasın?', trSpoken: 'Kaç yaşındasın?', fa: 'چند سالته؟' },
      { speaker: 'B', trFormal: 'Yirmi yaşındayım. Sen kaç yaşındasın?', trSpoken: 'Yirmi yaşındayım. Sen kaç yaşındasın?', fa: 'بیست سالمه. تو چند سالته؟' },
      { speaker: 'A', trFormal: 'Ben on dokuz yaşındayım.', trSpoken: 'Ben on dokuz yaşındayım.', fa: 'من نوزده سالمه.' },
    ],
    grammarNotes: { titleFa: 'گفتن سن با «yaşında»', descriptionFa: 'برای پرسیدن سن از «Kaç yaşındasın?» و برای پاسخ از الگوی «عدد + yaşındayım» استفاده می‌کنیم.' },
    exercises: [
      { id: 'a1-03-ex1', type: 'word_order', instructionFa: 'واژه‌ها را مرتب کنید:', promptFa: 'من بیست سالم است.', words: ['yaşındayım', 'Yirmi'], answer: 'Yirmi yaşındayım', explanationFa: 'عدد پیش از yaşındayım می‌آید.' },
      { id: 'a1-03-ex2', type: 'fill_suffix', instructionFa: 'پسوند پرسشی مناسب را انتخاب کنید:', stem: 'On yaşında', meaningFa: 'آیا ده ساله‌ای؟', audioUrl: '', options: [{ text: 'mı', vowelType: 'back', isCorrect: true }, { text: 'mi', vowelType: 'front', isCorrect: false }, { text: 'mü', vowelType: 'front', isCorrect: false }], explanationFa: 'آخرین واکه‌ی yaşında از گروه ضخیم است؛ پس پسوند پرسشی آبی mı به کار می‌رود.' },
    ],
    vocabs: [
      { wordTr: 'bir', spokenTr: 'bir', meaningFa: 'یک', meaningPrs: 'یک', vowelType: 'front' },
      { wordTr: 'on dokuz', spokenTr: 'on dokuz', meaningFa: 'نوزده', meaningPrs: 'نوزده', vowelType: 'back' },
      { wordTr: 'yirmi', spokenTr: 'yirmi', meaningFa: 'بیست', meaningPrs: 'بیست', vowelType: 'front' },
    ],
  },
  {
    id: 'a1-04', level: 'A1', order: 4,
    titleFa: 'این چیست؟ (اشاره به اشیاء)', titlePrs: 'این چیست؟ (اشاره به اشیاء)',
    titleTr: 'Bu Ne? (İşaret Zamirleri)',
    dialogues: [
      { speaker: 'A', trFormal: 'Bu ne?', trSpoken: 'Bu ne?', fa: 'این چیست؟' },
      { speaker: 'B', trFormal: 'Bu bir kitap.', trSpoken: 'Bu bi kitap.', fa: 'این یک کتاب است.' },
      { speaker: 'A', trFormal: 'Şu kalem mi?', trSpoken: 'Şu kalem mi?', fa: 'آن خودکار است؟' },
    ],
    grammarNotes: { titleFa: 'اشاره به اشیا با Bu، Şu و O', descriptionFa: 'Bu برای چیز نزدیک، Şu برای چیزی که با دست به آن اشاره می‌کنیم و O برای چیز دور استفاده می‌شود. در ترکی گفتاری، bir اغلب کوتاه و شبیه bi تلفظ می‌شود.' },
    exercises: [
      { id: 'a1-04-ex1', type: 'word_order', instructionFa: 'جمله‌ی «این یک کتاب است» را بسازید:', promptFa: 'این یک کتاب است.', words: ['kitap', 'bir', 'Bu'], answer: 'Bu bir kitap', explanationFa: 'در گفتار روزمره فعل «است» در سوم شخص مفرد حذف می‌شود.' },
      { id: 'a1-04-ex2', type: 'fill_suffix', instructionFa: 'پسوند جمع برای کلمه‌ی «دفتر» (Defter) کدام است؟', stem: 'Defter', meaningFa: 'دفترها', audioUrl: '', options: [{ text: 'ler', vowelType: 'front', isCorrect: true }, { text: 'lar', vowelType: 'back', isCorrect: false }, { text: 'lör', vowelType: 'front', isCorrect: false }], explanationFa: 'آخرین واکه‌ی Defter حرف ظریف «e» است؛ پس پسوند نارنجی -ler می‌گیرد.' },
    ],
    vocabs: [
      { wordTr: 'Bu', spokenTr: 'Bu', meaningFa: 'این', meaningPrs: 'این', vowelType: 'back' },
      { wordTr: 'Kitap', spokenTr: 'Kitap', meaningFa: 'کتاب', meaningPrs: 'کتاب', vowelType: 'back' },
      { wordTr: 'Defter', spokenTr: 'Defter', meaningFa: 'دفتر', meaningPrs: 'کتابچه / دفتر', vowelType: 'front' },
      { wordTr: 'Kalem', spokenTr: 'Kalem', meaningFa: 'قلم / خودکار', meaningPrs: 'قلم', vowelType: 'front' },
    ],
  },
  {
    id: 'a1-05', level: 'A1', order: 5,
    titleFa: 'کجا هستی؟ (پسوند مکان «در»)', titlePrs: 'کجا هستی؟ (پسوند مکان «در»)',
    titleTr: 'Neredesin? (Bulunma Durumu -da / -de)',
    dialogues: [
      { speaker: 'A', trFormal: 'Merhaba! Şu an neredesin?', trSpoken: 'Meraba! Şu an nerdesin?', fa: 'سلام! الان کجا هستی؟' },
      { speaker: 'B', trFormal: 'Evdeyim, ders çalışıyorum. Sen neredesin?', trSpoken: 'Evdeyim, ders çalışıyom. Sen nerdesin?', fa: 'در خانه هستم، درس می‌خوانم. تو کجایی؟' },
      { speaker: 'A', trFormal: 'Ben okuldayım.', trSpoken: 'Ben okuldayım.', fa: 'من در مدرسه هستم.' },
    ],
    grammarNotes: { titleFa: 'پسوند مکان «در» (-da / -de)', descriptionFa: 'برای گفتن «در خانه» یا «در مدرسه»، اگر آخرین واکه ضخیم باشد پسوند آبی -da (مثل Okulda) و اگر ظریف باشد پسوند نارنجی -de (مثل Evde) اضافه می‌شود.' },
    exercises: [
      { id: 'a1-05-ex1', type: 'fill_suffix', instructionFa: 'پسوند «در» را برای کلمه‌ی «خانه» (Ev) انتخاب کنید:', stem: 'Ev', meaningFa: 'در خانه', audioUrl: '', options: [{ text: 'de', vowelType: 'front', isCorrect: true }, { text: 'da', vowelType: 'back', isCorrect: false }, { text: 'dü', vowelType: 'front', isCorrect: false }], explanationFa: 'آخرین واکه‌ی Ev ظریف است؛ بنابراین پسوند نارنجی -de می‌گیرد.' },
      { id: 'a1-05-ex2', type: 'fill_suffix', instructionFa: 'پسوند مکان را برای کلمه‌ی «مدرسه» (Okul) انتخاب کنید:', stem: 'Okul', meaningFa: 'در مدرسه', audioUrl: '', options: [{ text: 'da', vowelType: 'back', isCorrect: true }, { text: 'de', vowelType: 'front', isCorrect: false }, { text: 'du', vowelType: 'back', isCorrect: false }], explanationFa: 'آخرین واکه‌ی Okul ضخیم است؛ پس پسوند آبی -da می‌گیرد.' },
    ],
    vocabs: [
      { wordTr: 'ev', spokenTr: 'ev', meaningFa: 'خانه', meaningPrs: 'خانه', vowelType: 'front' },
      { wordTr: 'okul', spokenTr: 'okul', meaningFa: 'مدرسه', meaningPrs: 'مکتب', vowelType: 'back' },
      { wordTr: 'nerede', spokenTr: 'nerde', meaningFa: 'کجا', meaningPrs: 'کجا', vowelType: 'front' },
    ],
  },
  alphabetLessonData,
];

const generatedLevelLessons = [
  {
    level: 'A2',
    unit: 'daily-life',
    topics: [
      ['a2-01', 'Geçmişte Ne Yaptın?', 'Dün Ne Yaptın?', 'Dün işe gittim. Akşam yemek yaptım.', 'Geçmiş olayları', 'gitmek', 'gittim'],
      ['a2-02', 'Gezi Planı', 'Gezi ve Seyahat', 'Yarın Antalya’ya gidiyorum. Otobüsle üç saat sürüyor.', 'Plan ve seyahat', 'gitmek', 'gidiyorum'],
      ['a2-03', 'Yiyecek Siparişi', 'Restoranda Sipariş', 'Bir çay ve tost istiyorum. Hesap lütfen.', 'Yiyecek ve sipariş', 'istemek', 'istiyorum'],
      ['a2-04', 'Ev ve Oda Tarifleri', 'Evimi Tarif Ediyorum', 'Oturma odası pencereden güneş alıyor.', 'Yer ve ev tarifleri', 'bulunmak', 'olmak'],
    ],
  },
  {
    level: 'B1',
    unit: 'independent-comms',
    topics: [
      ['b1-01', 'Deneyimimi Anlatıyorum', 'Deneyimler ve Hikâyeler', 'Geçen yıl Türkiye’de yaşadım ve çok şey öğrendim.', 'Geçmiş deneyim', 'yaşamak', 'yaşadım'],
      ['b1-02', 'Karşılaştırma', 'Farklılıkları Karşılaştırma', 'Otobüs tren kadar hızlı değil ama daha ucuz.', 'Karşılaştırma', 'farklı', 'kadar'],
      ['b1-03', 'Amaç ve Sebep', 'Amaç ve Sebep Bildirme', 'Türkçe öğrenmek için her gün çalışıyorum.', 'Amaç ve sebep', 'çünkü', 'için'],
      ['b1-04', 'Günlük Öneriler', 'Öneri ve Tavsiye', 'Sıkılırsan dışarı çıkıp yürüyebilirsin.', 'Öneri', 'önermek', 'tavsiye'],
    ],
  },
  {
    level: 'B2',
    unit: 'argumentation',
    topics: [
      ['b2-01', 'Fikirlerini Savun', 'Görüş Bildirme ve Savunma', 'Bence teknolojinin eğitimdeki rolü olumlu ancak dengeli kullanılmalı.', 'Görüş savunma', 'savunmak', 'ancak'],
      ['b2-02', 'Metni Çözümle', 'Metin ve Bağlam', 'Yazarın bu örneği kullanmasının amacı toplumsal farkındalık yaratmak.', 'Metin analizi', 'amaç', 'bağlam'],
      ['b2-03', 'Koşullu Durumlar', 'Hipotez ve Koşul', 'Planlar değişirse en kısa sürede haberdar olacağız.', 'Koşul', 'eğer', 'değişmek'],
      ['b2-04', 'Resmi İletişim', 'Resmî Yazışma ve Başvuru', 'Müracaatımı değerlendireceğiniz için teşekkür ederim.', 'Resmî iletişim', 'başvuru', 'teşekkür'],
    ],
  },
  {
    level: 'C1',
    unit: 'academic-professional',
    topics: [
      ['c1-01', 'Akademik Tartışma', 'Akademik Söylem', 'Araştırmanın bulguları mevcut varsayımları sorgulamaya değerdir.', 'Akademik tartışma', 'araştırma', 'bulgu'],
      ['c1-02', 'Veriyle Yorumlama', 'Verileri Analiz Etme', 'Veriler genel eğilimi desteklese de istisnalar göz ardı edilmemelidir.', 'Veri analizi', 'veri', 'istisna'],
      ['c1-03', 'Soyut Kavramlar', 'Soyut Kavram ve Çıkarım', 'Bu yaklaşım yalnızca bireysel değil, kurumsal sorumluluk da gerektirir.', 'Soyut ifade', 'yaklaşım', 'sorumluluk'],
      ['c1-04', 'Profesyonel Müzakere', 'Müzakere ve Uzlaşma', 'Her iki tarafın çıkarlarını gözeten alternatif bir çerçeve önerebiliriz.', 'Müzakere', 'alternatif', 'uzlaşma'],
    ],
  },
  {
    level: 'C2',
    unit: 'nuance-rhetoric',
    topics: [
      ['c2-01', 'İnce Anlam Ayrımları', 'İnce Anlam ve Ton', 'Söylemin ikircikli tonu, niyetin tamamen açık olmadığını gösteriyor.', 'İnce anlam', 'ton', 'ikircikli'],
      ['c2-02', 'Retorik Kalıplar', 'Retorik ve Üslup', 'Savını metinsel kanıtlarla desteklemek için retorik çerçeveyi değiştiriyor.', 'Retorik analiz', 'üslup', 'kanıt'],
      ['c2-03', 'Edebi ve Eleştirel Okuma', 'Edebi Metin Okuma', 'Metnin yüzeyindeki sessizlik, anlatının alt metninde yankılanır.', 'Eleştirel okuma', 'alt metin', 'sessizlik'],
      ['c2-04', 'Nüanslı Sunum', 'Resmî ve Nüanslı Sunum', 'Gözlemleri ihtiyatlı biçimde sunmak, tartışmanın güvenilirliğini korur.', 'Nüanslı ifade', 'ihtiyatlı', 'güvenilirlik'],
    ],
  },
] as const;

const advancedDialogueTurns: Record<string, Array<{ speaker: 'A' | 'B'; trFormal: string; fa: string }>> = {
  'b1-01': [
    { speaker: 'A', trFormal: 'Geçen yıl Türkiye’de yaşadım ve çok şey öğrendim.', fa: 'پارسال در ترکیه زندگی کردم و چیزهای زیادی یاد گرفتم.' },
    { speaker: 'B', trFormal: 'En çok ne öğrendin?', fa: 'بیشتر از همه چه چیزی یاد گرفتی؟' },
    { speaker: 'A', trFormal: 'Türkçe konuşurken kendime daha çok güvenmeyi öğrendim.', fa: 'یاد گرفتم هنگام صحبت به ترکی بیشتر به خودم اعتماد کنم.' },
  ],
  'b1-02': [
    { speaker: 'A', trFormal: 'Otobüs tren kadar hızlı değil ama daha ucuz.', fa: 'بس نسبت به قطار به همان اندازه سریع نیست، اما ارزان‌تر است.' },
    { speaker: 'B', trFormal: 'Peki, uzun yolculuklarda hangisini tercih ediyorsun?', fa: 'پس برای سفرهای طولانی کدام را ترجیح می‌دهی؟' },
    { speaker: 'A', trFormal: 'Zamanım varsa treni tercih ediyorum.', fa: 'اگر وقت داشته باشم، قطار را ترجیح می‌دهم.' },
  ],
  'b1-03': [
    { speaker: 'A', trFormal: 'Türkçe öğrenmek için her gün çalışıyorum.', fa: 'برای یادگیری زبان ترکی هر روز درس می‌خوانم.' },
    { speaker: 'B', trFormal: 'Daha hızlı ilerlemek için ne yapıyorsun?', fa: 'برای پیشرفت سریع‌تر چه کار می‌کنی؟' },
    { speaker: 'A', trFormal: 'Yeni kelimeleri öğreniyorum çünkü konuşurken onlara ihtiyacım oluyor.', fa: 'واژه‌های تازه یاد می‌گیرم، چون هنگام صحبت به آن‌ها نیاز پیدا می‌کنم.' },
  ],
  'b1-04': [
    { speaker: 'A', trFormal: 'Sıkılırsan dışarı çıkıp yürüyebilirsin.', fa: 'اگر حوصله‌ات سر رفت، می‌توانی بیرون بروی و قدم بزنی.' },
    { speaker: 'B', trFormal: 'Ya hava yağmurlu olursa?', fa: 'اگر هوا بارانی باشد چه؟' },
    { speaker: 'A', trFormal: 'O zaman evde dinlenmeni ya da bir film izlemeni öneririm.', fa: 'در آن صورت پیشنهاد می‌کنم در خانه استراحت کنی یا فیلمی ببینی.' },
  ],
  'b2-01': [
    { speaker: 'A', trFormal: 'Bence teknolojinin eğitimdeki rolü olumlu ancak dengeli kullanılmalı.', fa: 'به نظر من نقش فناوری در آموزش مثبت است، اما باید به‌گونهٔ متعادل استفاده شود.' },
    { speaker: 'B', trFormal: 'Bu görüşünü hangi gerekçelere dayandırıyorsun?', fa: 'دیدگاهت را بر چه دلیل‌هایی استوار می‌کنی؟' },
    { speaker: 'A', trFormal: 'Erişimi kolaylaştırıyor; yine de yüz yüze etkileşimin yerini almamalı.', fa: 'فناوری دسترسی را آسان می‌سازد؛ با این حال نباید جای تعامل رو‌در‌رو را بگیرد.' },
  ],
  'b2-02': [
    { speaker: 'A', trFormal: 'Yazarın bu örneği kullanmasının amacı toplumsal farkındalık yaratmak.', fa: 'هدف نویسنده از آوردن این مثال، افزایش آگاهی اجتماعی است.' },
    { speaker: 'B', trFormal: 'Bu yorumu metindeki hangi ayrıntı destekliyor?', fa: 'کدام جزئیات متن از این برداشت پشتیبانی می‌کند؟' },
    { speaker: 'A', trFormal: 'Özellikle sonuç bölümündeki karşılaştırma bu amaca işaret ediyor.', fa: 'به‌ویژه مقایسهٔ بخش پایانی به همین هدف اشاره می‌کند.' },
  ],
  'b2-03': [
    { speaker: 'A', trFormal: 'Planlar değişirse en kısa sürede haberdar olacağız.', fa: 'اگر برنامه‌ها تغییر کند، در نخستین فرصت باخبر خواهیم شد.' },
    { speaker: 'B', trFormal: 'Peki, toplantı ertelenirse ne yapacağız?', fa: 'اگر جلسه به تعویق بیفتد، چه کار خواهیم کرد؟' },
    { speaker: 'A', trFormal: 'Yeni bir tarih belirleyip herkese bildireceğiz.', fa: 'تاریخ تازه‌ای تعیین می‌کنیم و به همه اطلاع می‌دهیم.' },
  ],
  'b2-04': [
    { speaker: 'A', trFormal: 'Müracaatımı değerlendireceğiniz için teşekkür ederim.', fa: 'از این‌که درخواست مرا بررسی می‌کنید، سپاسگزارم.' },
    { speaker: 'B', trFormal: 'Başvurunuz en kısa sürede sonuçlandırılacaktır.', fa: 'درخواست شما در نخستین فرصت بررسی و نهایی خواهد شد.' },
  ],
  'c1-01': [
    { speaker: 'A', trFormal: 'Araştırmanın bulguları mevcut varsayımları sorgulamaya değerdir.', fa: 'یافته‌های پژوهش ارزش آن را دارند که فرضیه‌های موجود را به پرسش بگیرند.' },
    { speaker: 'B', trFormal: 'Bu bulgular önceki çalışmalarla ne ölçüde örtüşüyor?', fa: 'این یافته‌ها تا چه اندازه با پژوهش‌های پیشین هم‌خوانی دارند؟' },
    { speaker: 'A', trFormal: 'Temel eğilim benzer, ancak örneklem farklılığı dikkate alınmalı.', fa: 'روند اصلی مشابه است، اما تفاوت نمونهٔ پژوهش باید در نظر گرفته شود.' },
  ],
  'c1-02': [
    { speaker: 'A', trFormal: 'Veriler genel eğilimi desteklese de istisnalar göz ardı edilmemelidir.', fa: 'هرچند داده‌ها از روند کلی پشتیبانی می‌کنند، نباید موارد استثنا را نادیده گرفت.' },
    { speaker: 'B', trFormal: 'Bu istisnalar sonucu değiştirecek kadar belirleyici mi?', fa: 'آیا این موارد استثنا آن‌قدر تعیین‌کننده‌اند که نتیجه را تغییر دهند؟' },
    { speaker: 'A', trFormal: 'Tek başlarına değil; ancak yorumun sınırlarını gösteriyorlar.', fa: 'به‌تنهایی نه؛ اما حدود این برداشت را نشان می‌دهند.' },
  ],
  'c1-03': [
    { speaker: 'A', trFormal: 'Bu yaklaşım yalnızca bireysel değil, kurumsal sorumluluk da gerektirir.', fa: 'این رویکرد نه‌تنها مسئولیت فردی، بلکه مسئولیت نهادی را نیز ایجاب می‌کند.' },
    { speaker: 'B', trFormal: 'Kurumlar bu sorumluluğu nasıl üstlenebilir?', fa: 'نهادها چگونه می‌توانند این مسئولیت را بپذیرند؟' },
    { speaker: 'A', trFormal: 'Şeffaf süreçler oluşturarak ve kararlarının hesabını vererek.', fa: 'با ایجاد روندهای شفاف و پاسخ‌گو بودن در برابر تصمیم‌های‌شان.' },
  ],
  'c1-04': [
    { speaker: 'A', trFormal: 'Her iki tarafın çıkarlarını gözeten alternatif bir çerçeve önerebiliriz.', fa: 'می‌توانیم چارچوب جایگزینی پیشنهاد کنیم که منافع هر دو طرف را در نظر بگیرد.' },
    { speaker: 'B', trFormal: 'Bu çerçeve temel önceliklerimizi nasıl uzlaştıracak?', fa: 'این چارچوب چگونه اولویت‌های اساسی ما را با هم سازگار می‌سازد؟' },
    { speaker: 'A', trFormal: 'Önce ortak noktaları belirleyip kalan konuları aşamalı biçimde ele alarak.', fa: 'نخست با مشخص‌کردن موارد مشترک و سپس با بررسی مرحله‌به‌مرحلهٔ موضوعات باقی‌مانده.' },
  ],
  'c2-01': [
    { speaker: 'A', trFormal: 'Söylemin ikircikli tonu, niyetin tamamen açık olmadığını gösteriyor.', fa: 'لحن دوپهلوِ گفتار نشان می‌دهد که نیت کاملاً روشن نیست.' },
    { speaker: 'B', trFormal: 'Bu belirsizlik bilinçli bir tercih olabilir mi?', fa: 'آیا ممکن است این ابهام انتخابی آگاهانه باشد؟' },
    { speaker: 'A', trFormal: 'Olabilir; kullanılan karşıtlıklar bu yorumu güçlendiriyor.', fa: 'ممکن است؛ تضادهای به‌کاررفته این برداشت را تقویت می‌کنند.' },
  ],
  'c2-02': [
    { speaker: 'A', trFormal: 'Savını metinsel kanıtlarla desteklemek için retorik çerçeveyi değiştiriyor.', fa: 'او برای پشتیبانی از استدلالش با شواهد متنی، چارچوب بلاغی را تغییر می‌دهد.' },
    { speaker: 'B', trFormal: 'Bu değişiklik anlatımın ikna gücünü artırıyor mu?', fa: 'آیا این تغییر قدرت اقناع متن را افزایش می‌دهد؟' },
    { speaker: 'A', trFormal: 'Evet; çünkü kanıtlarla sonuç arasındaki bağı daha görünür kılıyor.', fa: 'بله؛ زیرا پیوند میان شواهد و نتیجه را آشکارتر می‌سازد.' },
  ],
  'c2-03': [
    { speaker: 'A', trFormal: 'Metnin yüzeyindeki sessizlik, anlatının alt metninde yankılanır.', fa: 'سکوت در سطح متن، در لایهٔ زیرین روایت بازتاب می‌یابد.' },
    { speaker: 'B', trFormal: 'Okur bu sessizliği hangi ipuçlarıyla yorumlayabilir?', fa: 'خواننده با کدام نشانه‌ها می‌تواند این سکوت را تفسیر کند؟' },
    { speaker: 'A', trFormal: 'Tekrarlanan imgeler ve anlatıcının kaçındığı ayrıntılarla.', fa: 'از راه تصویرهای تکرارشونده و جزئیاتی که راوی از آن‌ها پرهیز می‌کند.' },
  ],
  'c2-04': [
    { speaker: 'A', trFormal: 'Gözlemleri ihtiyatlı biçimde sunmak, tartışmanın güvenilirliğini korur.', fa: 'ارائهٔ سنجیدهٔ مشاهده‌ها، اعتبار بحث را حفظ می‌کند.' },
    { speaker: 'B', trFormal: 'Bunu yaparken kesinlikten bütünüyle vazgeçmek gerekir mi?', fa: 'آیا برای این کار باید به‌کلی از قطعیت دست کشید؟' },
    { speaker: 'A', trFormal: 'Hayır; iddiaları kanıtların izin verdiği ölçüde ifade etmek yeterlidir.', fa: 'نه؛ کافی است ادعاها را در حدی بیان کنیم که شواهد اجازه می‌دهند.' },
  ],
};

const dedicatedAdvancedLessons: Record<string, { titleTr: string; titleEn: string; focus: string; sentence: string; grammar: string; vocab: Array<[string, string, string]> }> = {
  'a2-01': { titleTr: 'Geçmiş Hafta Sonum', titleEn: 'A Weekend in the Past', focus: 'Sequencing completed events with the definite past tense', sentence: 'Cumartesi pazara gittim, sonra arkadaşlarımla kahvaltı yaptım.', grammar: 'Use -DI for completed events. Connect a sequence with önce, sonra, and daha sonra; the suffix follows vowel harmony and consonant voicing.', vocab: [['pazar', 'بازار', 'بازار'], ['kahvaltı', 'صبحانه', 'صبحانه'], ['dönmek', 'برگشتن', 'برگشتن']] },
  'a2-02': { titleTr: 'Yolculuk Planı', titleEn: 'Planning a Journey', focus: 'Comparing routes and arranging a future trip', sentence: 'Tren daha rahat, ama yolculuk altı saat sürecek.', grammar: 'Use -acak/-ecek for planned future actions. State duration with sürmek and compare options with daha ... than.', vocab: [['yolculuk', 'سفر', 'سفر'], ['rahat', 'راحت', 'راحت'], ['bilet', 'بلیت', 'بلیت']] },
  'a2-03': { titleTr: 'Lokantada Sipariş', titleEn: 'Ordering at a Restaurant', focus: 'Making polite requests and asking for the bill', sentence: 'Bir mercimek çorbası ve ayran alabilir miyim?', grammar: 'Use -ebilir miyim? for a polite request. Use lütfen to soften an order and hesabı alabilir miyiz? to ask for the bill.', vocab: [['çorba', 'سوپ', 'سوپ'], ['ayran', 'آیران', 'دوغ'], ['hesap', 'صورت‌حساب', 'حساب']] },
  'a2-04': { titleTr: 'Yeni Evimi Anlatıyorum', titleEn: 'Describing My New Home', focus: 'Describing rooms, furniture, and relative location', sentence: 'Kanepe pencerenin yanında, mutfak ise salondan daha küçük.', grammar: 'Add -da/-de/-ta/-te to mark location. Use yanında, karşısında, and arasında for position; use daha ... for comparison.', vocab: [['aydınlık', 'روشن', 'روشن'], ['yanında', 'در کنار', 'در کنار'], ['balkon', 'بالکن', 'بالکن']] },
  'b2-01': { titleTr: 'Dijital Eğitim Üzerine Görüş', titleEn: 'Taking a Position on Digital Education', focus: 'Presenting a claim and supporting it with reasons', sentence: 'Erişimi artırdıkları doğru; bununla birlikte etkileri öğretmenin rehberliğine bağlı.', grammar: 'Present a position with bana göre or ileri sürülebilir. Support it with evidence, then qualify it with her ne kadar ... olsa da or bununla birlikte.', vocab: [['erişim', 'دسترسی', 'دسترسی'], ['rehberlik', 'راهنمایی', 'راهنمایی'], ['ölçüt', 'معیار', 'معیار']] },
  'b2-02': { titleTr: 'Bir Metnin Kanıtlarını Çözümlemek', titleEn: 'Analyzing Evidence in an Argument', focus: 'Identifying a writer’s claim, evidence, and assumptions', sentence: 'Örneklem yalnızca üç ilçeyi kapsadığı için sonucu bütün kente genellemek temkin gerektirir.', grammar: 'Attribute a claim with yazar ... ileri sürüyor. Distinguish evidence from inference with bu durum ... gösteriyor and qualify interpretation carefully.', vocab: [['kanıt', 'مدرک', 'مدرک'], ['örneklem', 'نمونهٔ آماری', 'نمونه'], ['genellemek', 'تعمیم دادن', 'تعمیم دادن']] },
  'b2-03': { titleTr: 'Olası Senaryolar ve Sonuçlar', titleEn: 'Hypothetical Scenarios and Consequences', focus: 'Exploring conditions and their likely consequences', sentence: 'Öncelikleri yeniden belirlersek temel çalışmaları koruyabiliriz.', grammar: 'Use -se/-sa for conditions. Pair it with -ebilir for possibility or -ardı/-irdi for an unreal or habitual consequence.', vocab: [['öncelik', 'اولویت', 'اولویت'], ['kaynak', 'منبع', 'منبع'], ['takvim', 'زمان‌بندی', 'تقویم']] },
  'b2-04': { titleTr: 'Resmî Bir Başvuruya Yanıt', titleEn: 'Responding to a Formal Application', focus: 'Writing a formal request and response', sentence: 'Sonuç tarafınıza en geç cuma günü bildirilecektir.', grammar: 'Use rica etmek and gereğini arz etmek in formal correspondence. Nominalize actions with -DIK/-AcAK and use passive forms when the actor is not central.', vocab: [['başvuru', 'درخواست', 'درخواست'], ['değerlendirme', 'ارزیابی', 'ارزیابی'], ['tarafınıza', 'به شما', 'به شما']] },
  'c1-01': { titleTr: 'Araştırma Bulgularını Tartışmak', titleEn: 'Discussing Research Findings', focus: 'Evaluating findings and calibrating academic claims', sentence: 'Veriler artışa işaret ediyor; ancak örneklem büyüklüğü nedensel bir sonuca varmayı güçleştiriyor.', grammar: 'Use görünmektedir, düşündürmektedir, and -ebilir to calibrate claims. Separate what data show from what interpretation suggests.', vocab: [['bulgu', 'یافته', 'یافته'], ['nedensel', 'علّی', 'علّی'], ['belirleyici', 'تعیین‌کننده', 'تعیین‌کننده']] },
  'c1-02': { titleTr: 'Verileri Bağlam İçinde Yorumlamak', titleEn: 'Interpreting Data in Context', focus: 'Reading trends while accounting for exceptions', sentence: 'Bölgesel farkları belirtmeden tek bir eğilimden söz etmek yanıltıcı olabilir.', grammar: 'Use -masına rağmen and her ne kadar ... olsa da to acknowledge exceptions. Use buna karşın and öte yandan to qualify a trend.', vocab: [['eğilim', 'روند', 'روند'], ['buna karşın', 'با وجود این', 'با وجود این'], ['yanıltıcı', 'گمراه‌کننده', 'گمراه‌کننده']] },
  'c1-03': { titleTr: 'Bireysel ve Kurumsal Sorumluluk', titleEn: 'Individual and Institutional Responsibility', focus: 'Building an abstract argument across levels of responsibility', sentence: 'Çözüm, yalnızca tüketim alışkanlıklarını değil, üretim düzenini de kapsamalı.', grammar: 'Build abstract arguments with -lık/-lik nouns such as sorumluluk. Use yalnızca ... değil, aynı zamanda ... to connect individual and institutional dimensions.', vocab: [['sorumluluk', 'مسئولیت', 'مسئولیت'], ['kurumsal', 'نهادی', 'نهادی'], ['kapsamak', 'در بر گرفتن', 'در بر گرفتن']] },
  'c1-04': { titleTr: 'Uzlaşmaya Dayalı Müzakere', titleEn: 'Negotiating Toward an Agreement', focus: 'Proposing alternatives and balancing competing interests', sentence: 'Öncelikli özellikler korunursa bu seçenek bizim için uygulanabilir.', grammar: 'Use -ebiliriz to make proposals and koşuluyla to state conditions. Balance interests with her iki tarafın da ... and introduce alternatives with bunun yerine.', vocab: [['kapsam', 'دامنه', 'دامنه'], ['uygulanabilir', 'عملی', 'قابل اجرا'], ['aşama', 'مرحله', 'مرحله']] },
};

const lessonsData = [
  ...a1LessonsData,
  ...generatedLevelLessons.flatMap((levelData) =>
    levelData.topics.map(([id, titleTr, titleEn, dialogueTr, focus, vocabTr, vocabVariant], index) => {
      const dedicated = dedicatedAdvancedLessons[id];
      const lessonTitleTr = dedicated?.titleTr ?? titleTr;
      const lessonSentence = dedicated?.sentence ?? dialogueTr;
      return ({
      id,
      level: levelData.level,
      order: index + 1,
      titleFa: dedicated?.titleEn ?? `${titleTr} - ${focus}`,
      titlePrs: dedicated?.titleEn ?? `${titleTr} - ${focus}`,
      titleTr: lessonTitleTr,
      ...(dedicated ? { dialogues: [
        { speaker: 'A', trFormal: 'Bu konuda ne düşünüyorsun?', trSpoken: 'Bu konuda ne düşünüyorsun?', fa: dedicated.focus, en: `What do you think about ${dedicated.titleEn.toLowerCase()}?` },
        { speaker: 'B', trFormal: lessonSentence, trSpoken: lessonSentence, fa: dedicated.focus, en: lessonSentence },
        { speaker: 'A', trFormal: 'Bu görüşünü hangi örneklerle destekleyebilirsin?', trSpoken: 'Bu görüşünü hangi örneklerle destekleyebilirsin?', fa: dedicated.grammar, en: 'Which examples support this point?' },
      ] } : {}),
      dialogues: advancedDialogueTurns[id] ?? [
        { speaker: 'A', trFormal: dialogueTr, trSpoken: dialogueTr, fa: `${focus} amacıyla hazırlanmış konuşma.`, en: `${focus} practice dialogue.` },
      ],
      grammarNotes: dedicated ? {
        titleFa: dedicated.focus,
        titlePrs: dedicated.focus,
        titleEn: dedicated.focus,
        descriptionFa: dedicated.grammar,
        descriptionPrs: dedicated.grammar,
        descriptionEn: dedicated.grammar,
      } : id === 'b1-01' ? {
        titleFa: 'ساختار زمان گذشتهٔ قطعی',
        titlePrs: 'ساختار زمان گذشتهٔ قطعی',
        descriptionFa: 'برای بیان تجربیات قطعی در گذشته، از پسوندهای -dı/-di/-du/-dü یا بعد از حروف بی‌صدا از -tı/-ti/-tu/-tü استفاده می‌کنیم. مثال: Yaşa + dı + m = Yaşadım.',
        descriptionPrs: 'برای بیان تجربیات قطعی در گذشته، از پسوندهای -dı/-di/-du/-dü یا بعد از حروف بی‌صدا از -tı/-ti/-tu/-tü استفاده می‌کنیم. مثال: Yaşa + dı + m = Yaşadım.',
        titleEn: 'Definite past-tense structure',
        descriptionEn: 'For completed past experiences, use -dı/-di/-du/-dü or -tı/-ti/-tu/-tü after consonant harmony rules. Example: Yaşa + dı + m = Yaşadım.',
      } : {
        titleFa: `${levelData.level} hedef yapısı`,
        descriptionFa: `${titleTr} konusunda, bağlamı koruyarak doğru ve doğal bir şekilde ifade kurmayı öğrenin.`,
        titleEn: `${levelData.level} target structure`,
        descriptionEn: `Practice the target structure used in ${titleEn}.`,
      },
      exercises: [
        {
          id: `${id}-ex1`,
          type: 'word_order',
          instructionFa: 'کلمات را به‌ترتیب ترکیب کنید:',
          instructionPrs: 'کلمات را به‌ترتیب درست ترکیب کنید:',
          instructionEn: 'Arrange the words in the correct order:',
          promptFa: 'واژه‌های ترکی را طوری مرتب کنید که جملهٔ درس ساخته شود.',
          promptPrs: 'واژه‌های ترکی را به‌ترتیب درست بچینید تا جملهٔ درس ساخته شود.',
          promptEn: 'Arrange the Turkish words to build the lesson sentence.',
          words: lessonSentence.split(' ').filter((word) => word.length > 0),
          answer: lessonSentence,
          explanationFa: id === 'b1-01'
            ? '«Geçen yıl» زمان را نشان می‌دهد و «Türkiye’de» مکان را؛ پس از آن فعل گذشتهٔ «yaşadım» می‌آید. شناسهٔ «-m» فاعل «من» را نشان می‌دهد.'
            : 'ترتیب واژه‌ها را با توجه به زمان، مکان و فعل جمله تنظیم کنید.',
          explanationEn: id === 'b1-01'
            ? '“Geçen yıl” sets the time, “Türkiye’de” gives the place, and “yaşadım” is the past-tense verb. The ending “-m” marks the first-person singular subject.'
            : 'Use the time, place, and verb position to form the Turkish sentence.',
        },
        {
          id: `${id}-ex2`,
          type: 'multiple_choice',
          instructionFa: 'کدام گزینه با هدف ارتباطی این درس سازگارتر است؟',
          instructionPrs: 'کدام گزینه با هدف ارتباطی این درس سازگارتر است؟',
          instructionEn: 'Choose the response that best fits the lesson goal:',
          promptFa: id === 'b1-01' ? 'کدام پاسخ، تجربه‌ای انجام‌شده در گذشته را بیان می‌کند؟' : 'در این موقعیت، کدام پاسخ برای هدف ارتباطی درس مناسب‌تر است؟',
          promptPrs: id === 'b1-01' ? 'کدام پاسخ، تجربه‌ای انجام‌شده در گذشته را بیان می‌کند؟' : 'در این موقعیت، کدام پاسخ برای هدف ارتباطی درس مناسب‌تر است؟',
          promptEn: id === 'b1-01' ? 'Which response describes a completed past experience?' : 'Which response best fits the lesson’s communicative goal?',
          options: [
            { text: lessonSentence, isCorrect: true },
            { text: 'Bu durum hakkında konuşmak istemiyorum.', isCorrect: false },
          ],
          meaningFa: titleTr,
          explanationFa: id === 'b1-01'
            ? 'این جمله یک تجربهٔ مشخص در گذشته را بیان می‌کند: «-dı» نشانگر گذشته و «-m» شناسهٔ اول‌شخص مفرد است.'
            : 'گزینهٔ درست مفهوم و هدف ارتباطی سطح موردنظر را حفظ می‌کند.',
          explanationEn: id === 'b1-01'
            ? 'This sentence describes a specific past experience: “-dı” marks the past and “-m” marks first-person singular.'
            : 'The correct choice matches the lesson’s meaning and communicative goal.',
        },
      ],
      vocabs: dedicated ? dedicated.vocab.map(([wordTr, meaningFa, meaningPrs]) => ({ wordTr, spokenTr: wordTr, meaningFa, meaningPrs, vowelType: 'back' })) : [
        { wordTr: vocabTr, spokenTr: vocabVariant, meaningFa: titleTr, meaningPrs: titleTr, vowelType: 'back' },
        { wordTr: vocabVariant, spokenTr: vocabVariant, meaningFa: focus, meaningPrs: focus, vowelType: 'front' },
        { wordTr: focus, spokenTr: focus, meaningFa: titleEn, meaningPrs: titleEn, vowelType: 'back' },
      ],
    });
    }),
  ),
];

const learningPaths = [
  { level: 'A1', titleFa: 'مسیر A1', titlePrs: 'مسیر A1', titleEn: 'A1 Learning Path', titleTr: 'A1 Öğrenme Yolu' },
  { level: 'A2', titleFa: 'مسیر A2', titlePrs: 'مسیر A2', titleEn: 'A2 Learning Path', titleTr: 'A2 Öğrenme Yolu' },
  { level: 'B1', titleFa: 'مسیر B1', titlePrs: 'مسیر B1', titleEn: 'B1 Learning Path', titleTr: 'B1 Öğrenme Yolu' },
  { level: 'B2', titleFa: 'مسیر B2', titlePrs: 'مسیر B2', titleEn: 'B2 Learning Path', titleTr: 'B2 Öğrenme Yolu' },
  { level: 'C1', titleFa: 'مسیر C1', titlePrs: 'مسیر C1', titleEn: 'C1 Learning Path', titleTr: 'C1 Öğrenme Yolu' },
  { level: 'C2', titleFa: 'مسیر C2', titlePrs: 'مسیر C2', titleEn: 'C2 Learning Path', titleTr: 'C2 Öğrenme Yolu' },
] as const;

const a1Curriculum = [
  { id: 'module-a1-introductions', type: 'module', slug: 'introductions', position: 1, titleFa: 'معرفی و اطلاعات شخصی', titlePrs: 'معرفی و معلومات شخصی', titleEn: 'Introductions and personal information', titleTr: 'Tanışma ve kişisel bilgiler' },
  { id: 'module-a1-daily-life', type: 'module', slug: 'daily-life', position: 2, titleFa: 'زندگی روزمره', titlePrs: 'زندگی روزمره', titleEn: 'Daily life', titleTr: 'Günlük yaşam' },
  { id: 'unit-a1-greetings', type: 'unit', moduleId: 'module-a1-introductions', slug: 'greetings', position: 1, titleFa: 'سلام و آشنایی', titlePrs: 'سلام و آشنایی', titleEn: 'Greetings', titleTr: 'Selamlaşma' },
  { id: 'unit-a1-personal-information', type: 'unit', moduleId: 'module-a1-introductions', slug: 'personal-information', position: 2, titleFa: 'اطلاعات شخصی', titlePrs: 'معلومات شخصی', titleEn: 'Personal information', titleTr: 'Kişisel bilgiler' },
  { id: 'unit-a1-objects-and-places', type: 'unit', moduleId: 'module-a1-daily-life', slug: 'objects-and-places', position: 1, titleFa: 'اشیا و مکان‌ها', titlePrs: 'اشیا و مکان‌ها', titleEn: 'Objects and places', titleTr: 'Nesneler ve yerler' },
] as const;

const a1LessonPlacements = [
  { lessonId: 'a1-01', unitId: 'unit-a1-greetings', position: 1 },
  { lessonId: 'a1-02', unitId: 'unit-a1-personal-information', position: 1 },
  { lessonId: 'a1-03', unitId: 'unit-a1-personal-information', position: 2 },
  { lessonId: 'a1-04', unitId: 'unit-a1-objects-and-places', position: 1 },
  { lessonId: 'a1-05', unitId: 'unit-a1-objects-and-places', position: 2 },
] as const;

async function seedCurriculum() {
  for (const path of learningPaths) {
    const level: LearningLevel = path.level;
    const pathId = `path-${level.toLowerCase()}-standard`;
    await prisma.learningPath.upsert({
      where: { level_track: { level, track: 'standard' } },
      create: {
        id: pathId,
        level,
        track: 'standard',
        slug: `${level.toLowerCase()}-standard`,
        titleFa: path.titleFa,
        titlePrs: path.titlePrs,
        titleEn: path.titleEn,
        titleTr: path.titleTr,
      },
      update: {
        titleFa: path.titleFa,
        titlePrs: path.titlePrs,
        titleEn: path.titleEn,
        titleTr: path.titleTr,
      },
    });
    await prisma.pathVersion.upsert({
      where: { pathId_version: { pathId, version: 1 } },
      create: { id: `${pathId}-v1`, pathId, version: 1 },
      update: {},
    });
  }

  const a1Version = await prisma.pathVersion.findUnique({
    where: { id: 'path-a1-standard-v1' },
    select: { status: true },
  });
  if (a1Version?.status === 'DRAFT') {
    for (const item of a1Curriculum.filter((entry) => entry.type === 'module')) {
      await prisma.learningModule.upsert({
        where: { id: item.id },
        create: {
          id: item.id,
          pathVersionId: 'path-a1-standard-v1',
          slug: item.slug,
          position: item.position,
          titleFa: item.titleFa,
          titlePrs: item.titlePrs,
          titleEn: item.titleEn,
          titleTr: item.titleTr,
        },
        update: {
          slug: item.slug,
          position: item.position,
          titleFa: item.titleFa,
          titlePrs: item.titlePrs,
          titleEn: item.titleEn,
          titleTr: item.titleTr,
        },
      });
    }

    for (const item of a1Curriculum.filter((entry) => entry.type === 'unit')) {
      await prisma.learningUnit.upsert({
        where: { id: item.id },
        create: {
          id: item.id,
          moduleId: item.moduleId,
          slug: item.slug,
          position: item.position,
          titleFa: item.titleFa,
          titlePrs: item.titlePrs,
          titleEn: item.titleEn,
          titleTr: item.titleTr,
        },
        update: {
          moduleId: item.moduleId,
          slug: item.slug,
          position: item.position,
          titleFa: item.titleFa,
          titlePrs: item.titlePrs,
          titleEn: item.titleEn,
          titleTr: item.titleTr,
        },
      });
    }

    for (const placement of a1LessonPlacements) {
      if (!lessonsData.some((lesson) => lesson.id === placement.lessonId)) continue;
      await prisma.lessonPlacement.upsert({
        where: { id: `placement-${placement.lessonId}` },
        create: {
          id: `placement-${placement.lessonId}`,
          unitId: placement.unitId,
          lessonId: placement.lessonId,
          position: placement.position,
          isRequired: true,
        },
        update: {
          unitId: placement.unitId,
          position: placement.position,
          isRequired: true,
        },
      });
    }

    const requiredA1Lessons = await prisma.lessonPlacement.count({
      where: { unit: { module: { pathVersionId: 'path-a1-standard-v1' } }, isRequired: true },
    });
    if (requiredA1Lessons === a1LessonPlacements.length) {
      await publishPathVersion('path-a1-standard-v1');
    }
  }

  for (const levelData of generatedLevelLessons) {
    const level = levelData.level as LearningLevel;
    const pathId = `path-${level.toLowerCase()}-standard`;
    const versionId = `${pathId}-v1`;
    const version = await prisma.pathVersion.findUnique({
      where: { id: versionId },
      select: { status: true },
    });
    if (version?.status !== 'DRAFT') continue;

    const moduleId = `module-${level.toLowerCase()}-core`;
    const secondModuleId = `module-${level.toLowerCase()}-application`;
    const firstUnitId = `unit-${level.toLowerCase()}-guided`;
    const secondUnitId = `unit-${level.toLowerCase()}-application`;

    await prisma.learningModule.upsert({
      where: { id: moduleId },
      create: {
        id: moduleId,
        pathVersionId: versionId,
        slug: 'core-communication',
        position: 1,
        titleFa: `${level} ارتباط محوری`,
        titlePrs: `${level} ارتباط محوری`,
        titleEn: `${level} core communication`,
        titleTr: `${level} temel iletişim`,
      },
      update: {
        slug: 'core-communication',
        position: 1,
        titleFa: `${level} ارتباط محوری`,
        titlePrs: `${level} ارتباط محوری`,
        titleEn: `${level} core communication`,
        titleTr: `${level} temel iletişim`,
      },
    });
    await prisma.learningModule.upsert({
      where: { id: secondModuleId },
      create: {
        id: secondModuleId,
        pathVersionId: versionId,
        slug: 'real-world-use',
        position: 2,
        titleFa: `${level} کاربرد واقعی`,
        titlePrs: `${level} کاربرد واقعی`,
        titleEn: `${level} real-world use`,
        titleTr: `${level} gerçek yaşam uygulaması`,
      },
      update: {
        slug: 'real-world-use',
        position: 2,
        titleFa: `${level} کاربرد واقعی`,
        titlePrs: `${level} کاربرد واقعی`,
        titleEn: `${level} real-world use`,
        titleTr: `${level} gerçek yaşam uygulaması`,
      },
    });
    await prisma.learningUnit.upsert({
      where: { id: firstUnitId },
      create: { id: firstUnitId, moduleId, slug: 'guided-practice', position: 1, titleFa: 'تمرین هدایت‌شده', titlePrs: 'تمرین هدایت‌شده', titleEn: 'Guided practice', titleTr: 'Yönlendirilmiş alıştırma' },
      update: { moduleId, slug: 'guided-practice', position: 1, titleFa: 'تمرین هدایت‌شده', titlePrs: 'تمرین هدایت‌شده', titleEn: 'Guided practice', titleTr: 'Yönlendirilmiş alıştırma' },
    });
    await prisma.learningUnit.upsert({
      where: { id: secondUnitId },
      create: { id: secondUnitId, moduleId: secondModuleId, slug: 'contextual-practice', position: 1, titleFa: 'تمرین موقعیتی', titlePrs: 'تمرین موقعیتی', titleEn: 'Contextual practice', titleTr: 'Bağlama uygun alıştırma' },
      update: { moduleId: secondModuleId, slug: 'contextual-practice', position: 1, titleFa: 'تمرین موقعیتی', titlePrs: 'تمرین موقعیتی', titleEn: 'Contextual practice', titleTr: 'Bağlama uygun alıştırma' },
    });

    for (const [index, topic] of levelData.topics.entries()) {
      await prisma.lessonPlacement.upsert({
        where: { id: `placement-${topic[0]}` },
        create: {
          id: `placement-${topic[0]}`,
          unitId: index < 2 ? firstUnitId : secondUnitId,
          lessonId: topic[0],
          position: index < 2 ? index + 1 : index - 1,
          isRequired: true,
        },
        update: {
          unitId: index < 2 ? firstUnitId : secondUnitId,
          position: index < 2 ? index + 1 : index - 1,
          isRequired: true,
        },
      });
    }

    const requiredLessonCount = await prisma.lessonPlacement.count({
      where: { unit: { module: { pathVersionId: versionId } }, isRequired: true },
    });
    if (requiredLessonCount !== levelData.topics.length) {
      throw new Error(`${level} curriculum requires ${levelData.topics.length} placements, found ${requiredLessonCount}.`);
    }
  }
}

async function main() {
  for (const lesson of lessonsData) {
    const { vocabs, ...lessonFields } = lesson;
    const existingLesson = await prisma.lesson.findUnique({
      where: { id: lesson.id },
      select: {
        titleFa: true,
        titlePrs: true,
        titleTr: true,
        dialogues: true,
        grammarNotes: true,
        exercises: true,
      },
    });
    const lessonContentChanged = existingLesson && (
      existingLesson.titleFa !== lesson.titleFa
      || existingLesson.titlePrs !== lesson.titlePrs
      || existingLesson.titleTr !== lesson.titleTr
      || !isDeepStrictEqual(existingLesson.dialogues, lesson.dialogues)
      || !isDeepStrictEqual(existingLesson.grammarNotes, lesson.grammarNotes)
      || !isDeepStrictEqual(existingLesson.exercises, lesson.exercises)
    );
    await prisma.lesson.upsert({
      where: { id: lesson.id },
      update: {
        level: lesson.level,
        order: lesson.order,
        titleFa: lesson.titleFa,
        titlePrs: lesson.titlePrs,
        titleTr: lesson.titleTr,
        dialogues: lesson.dialogues as Prisma.InputJsonValue,
        grammarNotes: lesson.grammarNotes as Prisma.InputJsonValue,
        exercises: lesson.exercises as Prisma.InputJsonValue,
        ...(lessonContentChanged ? { contentVersion: { increment: 1 } } : {}),
      },
      create: {
        ...lessonFields,
        dialogues: lesson.dialogues as Prisma.InputJsonValue,
        grammarNotes: lesson.grammarNotes as Prisma.InputJsonValue,
        exercises: lesson.exercises as Prisma.InputJsonValue,
      },
    });

    for (const [index, vocab] of vocabs.entries()) {
      const vocabId = `${lesson.id}-vocab-${index + 1}`;
      await prisma.vocabulary.upsert({
        where: { id: vocabId },
        update: { ...vocab, lessonId: lesson.id, audioUrl: '' },
        create: { id: vocabId, ...vocab, lessonId: lesson.id, audioUrl: '' },
      });
    }
    const lessonSkills: LearningSkill[] = ['LISTENING', 'SPEAKING', 'READING', 'WRITING'];
    await prisma.lessonSkill.createMany({
      data: lessonSkills.map((skill) => ({ lessonId: lesson.id, skill })),
      skipDuplicates: true,
    });
  }
  await seedCurriculum();
  console.log(`Seeded ${lessonsData.length} lessons across A1-C2 and their vocabulary.`);
}

main()
  .catch((error: unknown) => {
    console.error('Failed to seed lessons:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
