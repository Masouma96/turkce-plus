export interface RealLifeScenario {
  id: 'immigration' | 'health' | 'university' | 'market' | 'workplace';
  level: 'A1' | 'A2' | 'B1' | 'B2';
  titlePrs: string;
  titleEn: string;
  placeTr: string;
  lines: Array<{ tr: string; prs: string; en: string }>;
}

export const realLifeScenarios: RealLifeScenario[] = [
  {
    id: 'immigration', level: 'A1', titlePrs: 'ادارهٔ مهاجرت', titleEn: 'Immigration office', placeTr: 'Göç İdaresi',
    lines: [
      { tr: 'İkamet izni randevum var. Hangi sıraya geçmeliyim?', prs: 'برای اجازهٔ اقامت وقت دارم. در کدام صف بایستم؟', en: 'I have a residence permit appointment. Which queue should I join?' },
      { tr: 'Pasaportunuzu ve ikametgâh belgenizi alabilir miyim?', prs: 'می‌توانم پاسپورت و سند ثبت محل سکونت‌تان را بگیرم؟', en: 'May I have your passport and residence address certificate?' },
    ],
  },
  {
    id: 'health', level: 'A2', titlePrs: 'شفاخانه و دواخانه', titleEn: 'Hospital and pharmacy', placeTr: 'Hastane & Eczane',
    lines: [
      { tr: 'Randevum var. İki gündür başım ağrıyor.', prs: 'وقت ملاقات دارم. دو روز است سرم درد می‌کند.', en: 'I have an appointment. I have had a headache for two days.' },
      { tr: 'Bu ilacı günde kaç kez kullanmalıyım?', prs: 'این دوا را روزی چند بار استفاده کنم؟', en: 'How many times a day should I take this medicine?' },
    ],
  },
  {
    id: 'university', level: 'B1', titlePrs: 'دانشگاه و تحصیل', titleEn: 'University and study', placeTr: 'Üniversite',
    lines: [
      { tr: 'Ders kaydı için hangi belgeler gerekiyor?', prs: 'برای ثبت‌نام درس به کدام اسناد نیاز است؟', en: 'Which documents are needed to register for classes?' },
      { tr: 'Öğrenci belgenizi ve kimliğinizi getirmeniz gerekiyor.', prs: 'باید گواهی دانشجویی و کارت هویت‌تان را بیاورید.', en: 'You need to bring your student certificate and ID.' },
      { tr: 'Hocam, ödevimi ne zamana kadar teslim etmeliyim?', prs: 'استاد، تا چه زمانی باید وظیفه‌ام را تحویل بدهم؟', en: 'Professor, when is my assignment due?' },
      { tr: 'Cuma gününe kadar sisteme yükleyebilirsiniz.', prs: 'می‌توانید تا روز جمعه در سامانه بارگذاری کنید.', en: 'You can upload it to the portal by Friday.' },
    ],
  },
  {
    id: 'market', level: 'A2', titlePrs: 'بازار و خرید', titleEn: 'Market and shopping', placeTr: 'Pazar & Alışveriş',
    lines: [
      { tr: 'Bir kilo elma ne kadar? Biraz daha uygun olur mu?', prs: 'یک کیلو سیب چند است؟ کمی ارزان‌تر می‌شود؟', en: 'How much is a kilo of apples? Could you make it a little cheaper?' },
      { tr: 'Tabii. Kolay gelsin, hayırlı işler!', prs: 'حتماً. خسته نباشید، روز کاری خوبی داشته باشید!', en: 'Of course. Good luck with your work!' },
    ],
  },
  {
    id: 'workplace', level: 'B2', titlePrs: 'محیط کار', titleEn: 'Workplace', placeTr: 'İş Yeri',
    lines: [
      { tr: 'Bu raporu öğleden önce gönderebilir misiniz?', prs: 'ممکن است این گزارش را پیش از چاشت بفرستید؟', en: 'Could you send this report before noon?' },
      { tr: 'Elbette. Sonuçları kontrol edip size ileteceğim.', prs: 'حتماً. نتیجه‌ها را بررسی می‌کنم و برای‌تان می‌فرستم.', en: 'Certainly. I will check the results and send them to you.' },
      { tr: 'Bu pozisyon için neden başvurdunuz?', prs: 'چرا برای این بست درخواست دادید؟', en: 'Why did you apply for this position?' },
      { tr: 'Deneyimimin ekibinize katkı sağlayacağını düşünüyorum.', prs: 'فکر می‌کنم تجربه‌ام به تیم شما کمک می‌کند.', en: 'I think my experience would contribute to your team.' },
    ],
  },
];

const lessonScenarioIds: Record<string, RealLifeScenario['id']> = {
  'a1-05': 'immigration',
  'a2-02': 'health',
  'a2-03': 'market',
  'b1-01': 'university',
  'b2-04': 'workplace',
};

export function getLessonScenario(lessonId: string) {
  const scenarioId = lessonScenarioIds[lessonId];
  return realLifeScenarios.find((scenario) => scenario.id === scenarioId) ?? null;
}
