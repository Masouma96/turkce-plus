import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const lesson1 = await prisma.lesson.upsert({
    where: { id: 'a1-01' }, update: {}, create: {
      id: 'a1-01', level: 'A1', order: 1,
      titleFa: 'سلام، خداحافظی و معرفی خود', titlePrs: 'سلام، خداحافظی و معرفی خود', titleTr: 'Selamlaşma ve Tanışma',
      dialogues: [
        { speaker: 'A', trFormal: 'Merhaba! Benim adım Emre. Senin adın ne?', trSpoken: 'Meraba! Benim adım Emre. Senin adın ne?', fa: 'سلام! اسم من امره است. اسم تو چیست؟', audioUrl: '/audio/a1-01/d1.mp3' },
        { speaker: 'B', trFormal: 'Merhaba Emre! Benim adım Sara. Memnun oldum.', trSpoken: 'Meraba Emre! Benim adım Sara. Memnun oldum.', fa: 'سلام امره! اسم من سارا است. از آشنایی خوشبختم.', audioUrl: '/audio/a1-01/d2.mp3' },
      ],
      grammarNotes: { titleFa: 'قانون طلایی جمع بستن (هماهنگی اصوات)', descriptionFa: 'اگر آخرین حرف صدادار کلمه ضخیم (a, ı, o, u) باشد پسوند آبی -lar و اگر ظریف (e, i, ö, ü) باشد پسوند نارنجی -ler می‌گیرد.' },
      exercises: [{ id: 'ex-1', type: 'fill_suffix', instructionFa: 'پسوند جمع مناسب را برای کلمه «شب» انتخاب کنید:', stem: 'Akşam', meaningFa: 'شب‌ها / عصر بخیر (İyi akşamlar)', audioUrl: '/audio/a1-01/aksamlar.mp3', options: [{ text: 'lar', vowelType: 'back', isCorrect: true }, { text: 'ler', vowelType: 'front', isCorrect: false }, { text: 'lor', vowelType: 'back', isCorrect: false }], explanationFa: 'آخرین حرف صدادار کلمه Akşam حرف «a» (ضخیم) است؛ پس پسوند آبی -lar می‌گیرد.' }],
      vocabularies: { create: [
        { wordTr: 'Merhaba', spokenTr: 'Meraba', meaningFa: 'سلام', meaningPrs: 'سلام', vowelType: 'back', audioUrl: '/audio/vocab/merhaba.mp3' },
        { wordTr: 'İyi akşamlar', spokenTr: 'İyi akşamlar', meaningFa: 'عصر بخیر', meaningPrs: 'شام بخیر', vowelType: 'back', audioUrl: '/audio/vocab/iyi-aksamlar.mp3' },
      ] },
    },
  });
  console.log('درس اول با موفقیت در دیتابیس ثبت شد:', lesson1.id);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => { await prisma.$disconnect(); });
