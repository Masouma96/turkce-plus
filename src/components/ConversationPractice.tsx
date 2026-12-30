'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/components/LanguageProvider';
import type { LearningLevel } from '@/lib/learning-level';

type SpeechResult = { [index: number]: { transcript: string } };
type SpeechEvent = { results: SpeechResult[] };
type SpeechErrorEvent = { error: string };
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;
type SpeechWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

const cafeTurns = [
  {
    speaker: { prs: 'گارسون', en: 'Waiter' },
    waiter: 'Merhaba, ne içersiniz?',
    translation: { prs: 'سلام، چه می‌نوشید؟', en: 'Hello, what would you like to drink?' },
    responses: [
      { text: 'Bir çay alabilir miyim?', meaning: { prs: 'می‌توانم یک چای سفارش بدهم؟', en: 'Could I have a tea?' }, grammar: { prs: '«alabilir miyim?» برای درخواست مؤدبانه به معنی «می‌توانم بگیرم؟» است.', en: '“Alabilir miyim?” is a polite way to ask “Could I have…?”' }, example: 'Bir kahve alabilir miyim?' },
      { text: 'Bir kahve lütfen.', meaning: { prs: 'یک قهوه لطفاً.', en: 'A coffee, please.' }, grammar: { prs: 'نام نوشیدنی را با «lütfen» بیاور؛ یعنی «لطفاً».', en: 'Put the drink before “lütfen” to say “please.”' }, example: 'Bir çay lütfen.' },
      { text: 'Su istiyorum.', meaning: { prs: 'آب می‌خواهم.', en: 'I would like water.' }, grammar: { prs: '«istiyorum» یعنی «می‌خواهم» و بعد از چیزی می‌آید که می‌خواهی.', en: '“İstiyorum” means “I want”; place the thing you want before it.' }, example: 'Çay istiyorum.' },
    ],
  },
  {
    speaker: { prs: 'گارسون', en: 'Waiter' },
    waiter: 'Tabii. Başka bir şey ister misiniz?',
    translation: { prs: 'حتماً. چیز دیگری هم می‌خواهید؟', en: 'Of course. Would you like anything else?' },
    responses: [
      { text: 'Hayır, teşekkürler.', meaning: { prs: 'نه، تشکر.', en: 'No, thank you.' }, grammar: { prs: '«Hayır» برای نه‌گفتن و «teşekkürler» برای تشکر است.', en: 'Use “Hayır” to say no and “teşekkürler” to thank someone.' }, example: 'Evet, teşekkürler.' },
      { text: 'Evet, bir su lütfen.', meaning: { prs: 'بله، یک آب لطفاً.', en: 'Yes, a water, please.' }, grammar: { prs: '«Evet» یعنی بله؛ سپس درخواستت را می‌گویی و می‌توانی با «lütfen» مؤدبانه‌ترش کنی.', en: '“Evet” means yes; follow it with your request and add “lütfen” to be polite.' }, example: 'Evet, bir çay lütfen.' },
      { text: 'Bir tatlı alabilir miyim?', meaning: { prs: 'می‌توانم یک شیرینی سفارش بدهم؟', en: 'Could I have a dessert?' }, grammar: { prs: '«alabilir miyim?» درخواست مؤدبانه می‌سازد؛ نام چیزی که می‌خواهی پیش از آن می‌آید.', en: '“Alabilir miyim?” makes a polite request; say what you want before it.' }, example: 'Bir kahve alabilir miyim?' },
    ],
  },
] as const;

type ConversationResponse = {
  text: string;
  meaning: { prs: string; en: string };
  grammar: { prs: string; en: string };
  example: string;
};

type ConversationTurn = {
  speaker: { prs: string; en: string };
  waiter: string;
  translation: { prs: string; en: string };
  responses: readonly ConversationResponse[];
};

const levelConversations: Record<LearningLevel, readonly [ConversationTurn, ConversationTurn]> = {
  A1: cafeTurns,
  A2: [
    {
      speaker: { prs: 'دوست', en: 'Friend' },
      waiter: 'Yarın Antalya’ya gitmeyi düşünüyorum. Sen de gelmek ister misin?',
      translation: { prs: 'فردا قصد دارم به آنتالیا بروم. تو هم می‌خواهی بیایی؟', en: 'I am thinking of going to Antalya tomorrow. Would you like to come too?' },
      responses: [
        { text: 'Tabii, birlikte gidelim.', meaning: { prs: 'حتماً، با هم برویم.', en: 'Sure, let’s go together.' }, grammar: { prs: '«Birlikte gidelim» برای پیشنهادِ انجام کار با هم به‌کار می‌رود.', en: '“Birlikte gidelim” suggests doing something together.' }, example: 'Birlikte çalışalım.' },
        { text: 'Otobüsle gitmek daha uygun olur.', meaning: { prs: 'رفتن با بس مناسب‌تر است.', en: 'Going by bus would be more convenient.' }, grammar: { prs: 'پسوند «-le» وسیلهٔ رفت‌وآمد را نشان می‌دهد.', en: 'The suffix “-le” indicates the means of travel.' }, example: 'Trenle gidelim.' },
      ],
    },
    {
      speaker: { prs: 'دوست', en: 'Friend' },
      waiter: 'Otobüs biletlerini önceden alalım mı?',
      translation: { prs: 'بلیط‌های بس را از پیش بخریم؟', en: 'Shall we buy the bus tickets in advance?' },
      responses: [
        { text: 'Evet, yer bulmak için erken alalım.', meaning: { prs: 'بله، برای پیدا کردن جا زود بخریم.', en: 'Yes, let’s buy them early to get seats.' }, grammar: { prs: '«-mak için» هدف انجام کار را بیان می‌کند.', en: '“-mak için” expresses the purpose of an action.' }, example: 'Dinlenmek için eve gidiyorum.' },
      ],
    },
  ],
  B1: [
    {
      speaker: { prs: 'همکار', en: 'Colleague' },
      waiter: 'Geçen yıl Türkiye’de yaşadığını söylemiştin. En çok ne dikkatini çekti?',
      translation: { prs: 'گفته بودی پارسال در ترکیه زندگی کردی. بیشتر از همه چه چیزی توجهت را جلب کرد؟', en: 'You said you lived in Türkiye last year. What caught your attention most?' },
      responses: [
        { text: 'İnsanların misafirperverliği beni çok etkiledi.', meaning: { prs: 'مهمان‌نوازی مردم بسیار بر من تأثیر گذاشت.', en: 'The people’s hospitality impressed me a lot.' }, grammar: { prs: '«Beni etkiledi» یعنی «بر من تأثیر گذاشت»؛ فاعل پیش از فعل می‌آید.', en: '“Beni etkiledi” means “it impressed me”; the cause comes before the verb.' }, example: 'Bu deneyim beni etkiledi.' },
        { text: 'En çok günlük hayatta Türkçe konuşmak hoşuma gitti.', meaning: { prs: 'بیشتر از همه از صحبت‌کردن به ترکی در زندگی روزمره خوشم آمد.', en: 'I most enjoyed speaking Turkish in everyday life.' }, grammar: { prs: '«Hoşuma gitti» برای بیان کاری است که از آن خوشتان آمده است.', en: '“Hoşuma gitti” expresses something you enjoyed.' }, example: 'Yeni insanlarla tanışmak hoşuma gitti.' },
      ],
    },
    {
      speaker: { prs: 'همکار', en: 'Colleague' },
      waiter: 'Bu deneyim Türkçeni nasıl geliştirdi?',
      translation: { prs: 'این تجربه چگونه زبان ترکی‌ات را بهتر کرد؟', en: 'How did this experience improve your Turkish?' },
      responses: [
        { text: 'Her gün konuştuğum için kendime daha çok güvenmeye başladım.', meaning: { prs: 'چون هر روز صحبت می‌کردم، کم‌کم اعتمادبه‌نفسم بیشتر شد.', en: 'Because I spoke every day, I began to feel more confident.' }, grammar: { prs: '«-dığı için» علت را بیان می‌کند؛ «başlamak» با مصدر به‌معنی آغازکردن کاری است.', en: '“-dığı için” gives a reason; “başlamak” takes an infinitive to mean “begin to.”' }, example: 'Daha çok okumaya başladım.' },
      ],
    },
  ],
  B2: [
    {
      speaker: { prs: 'همکار', en: 'Colleague' },
      waiter: 'Sence uzaktan eğitim öğrencilerin başarısını nasıl etkiliyor?',
      translation: { prs: 'به نظر تو آموزش از راه دور چگونه بر موفقیت دانشجویان اثر می‌گذارد؟', en: 'How do you think remote learning affects students’ success?' },
      responses: [
        { text: 'Bence esneklik sağlıyor ancak etkileşimi azaltabiliyor.', meaning: { prs: 'به نظر من انعطاف‌پذیری فراهم می‌کند، اما ممکن است تعامل را کاهش دهد.', en: 'I think it offers flexibility, but it can reduce interaction.' }, grammar: { prs: '«Ancak» دو دیدگاه متضاد را به هم پیوند می‌دهد.', en: '“Ancak” connects two contrasting points.' }, example: 'Yöntem etkili ancak maliyetli.' },
      ],
    },
    {
      speaker: { prs: 'همکار', en: 'Colleague' },
      waiter: 'Bu olumsuzluğu azaltmak için ne önerirsin?',
      translation: { prs: 'برای کاهش این پیامد منفی چه پیشنهادی داری؟', en: 'What would you suggest to reduce this drawback?' },
      responses: [
        { text: 'Düzenli grup çalışmaları yapılmasını öneririm.', meaning: { prs: 'پیشنهاد می‌کنم کارهای گروهی منظم انجام شود.', en: 'I suggest holding regular group activities.' }, grammar: { prs: '«Yapılmasını öneririm» برای پیشنهاد رسمی همراه با ساخت مجهول به‌کار می‌رود.', en: '“Yapılmasını öneririm” makes a formal suggestion using the passive.' }, example: 'Daha fazla örnek verilmesini öneririm.' },
      ],
    },
  ],
  C1: [
    {
      speaker: { prs: 'مصاحبه‌کننده', en: 'Interviewer' },
      waiter: 'Araştırmanızın temel bulgularını kısaca özetleyebilir misiniz?',
      translation: { prs: 'می‌توانید یافته‌های اصلی پژوهش‌تان را به‌اختصار خلاصه کنید؟', en: 'Could you briefly summarize the main findings of your research?' },
      responses: [
        { text: 'Bulgular, düzenli geri bildirimin öğrenme başarısını artırdığını gösteriyor.', meaning: { prs: 'یافته‌ها نشان می‌دهند که بازخورد منظم موفقیت در یادگیری را افزایش می‌دهد.', en: 'The findings show that regular feedback improves learning outcomes.' }, grammar: { prs: '«-dığını gösteriyor» برای گزارش نتیجه یا شواهد به‌کار می‌رود.', en: '“-dığını gösteriyor” is used to report a finding or evidence.' }, example: 'Veriler, katılımın arttığını gösteriyor.' },
      ],
    },
    {
      speaker: { prs: 'مصاحبه‌کننده', en: 'Interviewer' },
      waiter: 'Bu sonuçların uygulamadaki yansımaları neler olabilir?',
      translation: { prs: 'پیامدهای عملی این نتایج چه می‌تواند باشد؟', en: 'What might be the practical implications of these findings?' },
      responses: [
        { text: 'Öğretim planlarının düzenli geri bildirime göre uyarlanması gerekebilir.', meaning: { prs: 'ممکن است لازم باشد برنامه‌های آموزشی با توجه به بازخورد منظم سازگار شوند.', en: 'Teaching plans may need to be adapted in response to regular feedback.' }, grammar: { prs: '«Gerekebilir» امکان و ضرورت احتمالی را بیان می‌کند.', en: '“Gerekebilir” expresses possible necessity.' }, example: 'Yeni verilerle yöntem değiştirilebilir.' },
      ],
    },
  ],
  C2: [
    {
      speaker: { prs: 'طرف مذاکره', en: 'Negotiation partner' },
      waiter: 'İki tarafın beklentilerini uzlaştırmak için nasıl bir çerçeve öneriyorsunuz?',
      translation: { prs: 'برای سازگارکردن انتظارهای دو طرف چه چارچوبی پیشنهاد می‌کنید؟', en: 'What framework do you propose to reconcile both parties’ expectations?' },
      responses: [
        { text: 'Önce ortak çıkarları belirleyip kalan konuları aşamalı biçimde ele almayı öneriyorum.', meaning: { prs: 'پیشنهاد می‌کنم نخست منافع مشترک را مشخص کنیم و موضوعات باقی‌مانده را مرحله‌به‌مرحله بررسی کنیم.', en: 'I propose identifying shared interests first, then addressing the remaining issues step by step.' }, grammar: { prs: '«-ıp» دو کار پیوسته را به هم وصل می‌کند؛ «ele almak» یعنی بررسی‌کردن.', en: '“-ıp” links sequential actions; “ele almak” means to address or examine.' }, example: 'Öncelikleri belirleyip çözüm arayalım.' },
      ],
    },
    {
      speaker: { prs: 'طرف مذاکره', en: 'Negotiation partner' },
      waiter: 'Bu yaklaşım her iki tarafın önceliklerini nasıl koruyacak?',
      translation: { prs: 'این رویکرد چگونه اولویت‌های هر دو طرف را حفظ می‌کند؟', en: 'How will this approach protect both parties’ priorities?' },
      responses: [
        { text: 'Her konu için kabul edilebilir seçenekleri birlikte değerlendirebiliriz.', meaning: { prs: 'می‌توانیم گزینه‌های پذیرفتنی را برای هر موضوع با هم ارزیابی کنیم.', en: 'We can jointly assess acceptable options for each issue.' }, grammar: { prs: '«Birlikte» همکاری را برجسته می‌کند و «-ebiliriz» توانایی یا امکان را می‌رساند.', en: '“Birlikte” emphasizes collaboration; “-ebiliriz” expresses possibility.' }, example: 'Alternatifleri birlikte değerlendirebiliriz.' },
      ],
    },
  ],
};

function normalize(text: string) {
  return text.toLocaleLowerCase('tr-TR').replace(/[.,!?\s]/g, '').trim();
}

const levelTurnLabels: Record<LearningLevel, { prs: string; en: string }> = {
  A1: { prs: 'تمرین مکالمه · کافه', en: 'SPEAKING PRACTICE · AT A CAFÉ' },
  A2: { prs: 'تمرین مکالمه · سفر', en: 'SPEAKING PRACTICE · TRAVEL' },
  B1: { prs: 'تمرین مکالمه · محل کار', en: 'SPEAKING PRACTICE · WORKPLACE' },
  B2: { prs: 'تمرین مکالمه · بحث دانشگاهی', en: 'SPEAKING PRACTICE · ACADEMIC DISCUSSION' },
  C1: { prs: 'تمرین مکالمه · مصاحبه حرفه‌ای', en: 'SPEAKING PRACTICE · PROFESSIONAL INTERVIEW' },
  C2: { prs: 'تمرین مکالمه · مذاکره و تحلیل', en: 'SPEAKING PRACTICE · NEGOTIATION' },
};

export default function ConversationPractice({ level = 'A1', isAuthenticated = false }: { level?: LearningLevel; isAuthenticated?: boolean }) {
  const { lang } = useLanguage();
  const isDari = lang === 'prs';
  const [step, setStep] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [listening, setListening] = useState(false);
  const [checked, setChecked] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const [error, setError] = useState('');
  const turns = levelConversations[level];
  const turn = turns[step];

  function speak(text: string) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'tr-TR';
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  }

  function startListening() {
    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setUnsupported(true);
      return;
    }
    setUnsupported(false);
    setError('');
    const recognition = new Recognition();
    recognition.lang = 'tr-TR';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const result = event.results[0]?.[0]?.transcript ?? '';
      setTranscript(result);
      setChecked(false);
    };
    recognition.onerror = (event) => {
      setError(event.error === 'not-allowed'
        ? (isDari ? 'برای میکروفون اجازه بدهید یا پاسخ را بنویسید.' : 'Allow microphone access or type your answer.')
        : (isDari ? 'صدا دریافت نشد؛ دوباره تلاش کنید یا پاسخ را بنویسید.' : 'No speech was detected. Try again or type your answer.'));
      setListening(false);
    };
    recognition.onend = () => setListening(false);
    setListening(true);
    try {
      recognition.start();
    } catch {
      setListening(false);
      setError(isDari ? 'میکروفون آماده نیست؛ پاسخ را بنویسید.' : 'The microphone is unavailable. Type your answer instead.');
    }
  }

  function checkAnswer(value = transcript) {
    setTranscript(value);
    setChecked(true);
  }

  function nextTurn() {
    if (step + 1 < turns.length) {
      setStep((current) => current + 1);
      setTranscript('');
      setChecked(false);
      setError('');
      return;
    }
    setStep(0);
    setTranscript('');
    setChecked(false);
    setError('');
  }

  const matchedResponse = turn.responses.find((response) => normalize(transcript).includes(normalize(response.text)));
  const correct = Boolean(matchedResponse);
  const suggestedResponse = turn.responses[0];

  return <section dir={isDari ? 'rtl' : 'ltr'} aria-labelledby="conversation-practice-title" className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-blue-700">{levelTurnLabels[level][isDari ? 'prs' : 'en']}</p>
        <h2 id="conversation-practice-title" className="mt-1 text-xl font-black text-slate-900">{level === 'A1' ? (isDari ? 'سفارش چای در کافه' : 'Order tea at a café') : level === 'A2' ? (isDari ? 'برنامه‌ریزی سفر' : 'Plan a trip') : level === 'B1' ? (isDari ? 'گفتگوی محل کار' : 'A workplace conversation') : level === 'B2' ? (isDari ? 'بحث و بیان نظر' : 'Discuss and express an opinion') : level === 'C1' ? (isDari ? 'مصاحبه حرفه‌ای' : 'A professional interview') : (isDari ? 'مذاکره و تحلیل' : 'Negotiation and analysis')}</h2>
      </div>
      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{step + 1} / {turns.length}</span>
    </div>
    <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-700">{isDari ? 'معیار بازخورد: پاسخ پیاده‌سازی‌شده با یکی از جمله‌های مناسب این موقعیت تطبیق داده می‌شود. تشخیص گفتار متن را بررسی می‌کند و امتیاز تلفظ ارائه نمی‌دهد.' : 'Feedback checks whether the transcribed response matches an appropriate phrase for this situation. Speech recognition supplies text; it does not score pronunciation.'}</p>

    <div className="mt-5 space-y-3">
      <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4">
        <p className="text-sm font-bold text-slate-700">{turn.speaker[lang]}</p>
        <p dir="ltr" className="mt-1 text-left text-lg font-bold text-slate-900">{turn.waiter}</p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p dir={isDari ? 'rtl' : 'ltr'} className={`text-base leading-relaxed text-slate-700 ${isDari ? 'text-right' : 'text-left'}`}>{turn.translation[lang]}</p>
          <button type="button" onClick={() => speak(turn.waiter)} aria-label={isDari ? 'شنیدن جمله ترکی' : 'Listen to the Turkish line'} className="min-h-11 min-w-11 rounded-xl bg-white px-3 py-2 text-base shadow-sm hover:bg-blue-50">🔊</button>
        </div>
      </div>

      <div className="rounded-2xl bg-blue-50/70 p-4">
        <p className="text-sm font-bold text-blue-800">{isDari ? 'نوبت شما' : 'Your turn'}</p>
        <label htmlFor="spoken-answer" className="sr-only">{isDari ? 'پاسخ ترکی شما' : 'Your Turkish response'}</label>
        <input id="spoken-answer" dir="ltr" value={transcript} onChange={(event) => { setTranscript(event.target.value); setChecked(false); }} placeholder={isDari ? 'پاسخت را ترکی بگو یا بنویس…' : 'Speak or type your answer in Turkish…'} className="mt-2 min-h-12 w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-left text-base text-slate-900 outline-none placeholder:text-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
        <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
          <button type="button" onClick={() => checkAnswer()} disabled={!transcript.trim()} className="min-h-12 rounded-xl bg-blue-700 px-5 py-3 text-base font-black text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 disabled:shadow-none">{isDari ? 'بررسی پاسخ' : 'Check answer'}</button>
          <button type="button" onClick={startListening} disabled={listening} className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-800 transition hover:border-blue-400 hover:bg-blue-50 disabled:opacity-60">{listening ? (isDari ? 'در حال شنیدن…' : 'Listening…') : (isDari ? '🎙️ پاسخ صوتی' : '🎙️ Speak')}</button>
        </div>
        {unsupported && <p className="mt-2 text-sm text-amber-900">{isDari ? 'تشخیص گفتار در این مرورگر پشتیبانی نمی‌شود؛ پاسخ را در کادر بنویسید.' : 'Speech recognition is not supported in this browser. Type your answer above.'}</p>}
        {error && <p role="status" className="mt-2 text-sm text-rose-800">{error}</p>}
      </div>

      {!checked && <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-slate-700">{isDari ? 'برای تمرین، یک پاسخ نمونه را انتخاب کن:' : 'Try one of these responses:'}</span>
        {turn.responses.map((response) => <button key={response.text} type="button" dir="ltr" onClick={() => { setTranscript(response.text); setChecked(false); }} className="min-h-10 rounded-full border border-stone-300 bg-white px-3 py-2 text-left text-sm font-medium text-slate-800 hover:border-blue-500 hover:bg-blue-50">{response.text}</button>)}
      </div>}

      {checked && <div role="status" className={`rounded-2xl border p-4 ${correct ? 'border-blue-200 bg-blue-50' : 'border-orange-200 bg-orange-50'}`}>
        <p className={`text-sm font-bold ${correct ? 'text-blue-800' : 'text-orange-800'}`}>{correct ? (isDari ? 'آفرین، این پاسخ در این موقعیت مناسب است.' : 'Nice, that response works here.') : (isDari ? 'این جمله برای این موقعیت مناسب نیست.' : 'This sentence does not fit this situation.')}</p>
        {!correct && <p className="mt-2 text-sm text-slate-700">{isDari ? 'پاسخ شما:' : 'Your answer:'} <span dir="ltr" className="font-bold">{transcript}</span></p>}
        <p className="mt-2 text-sm text-slate-700">{isDari ? (correct ? 'جملهٔ شما:' : 'پاسخ پیشنهادی:') : (correct ? 'Your sentence:' : 'Suggested sentence:')} <span dir="ltr" className="font-bold">{matchedResponse?.text ?? suggestedResponse.text}</span> <span dir={isDari ? 'rtl' : 'ltr'}>· {matchedResponse?.meaning[lang] ?? suggestedResponse.meaning[lang]}</span></p>
        <p className="mt-2 text-sm leading-6 text-slate-700"><span className="font-bold">{isDari ? 'نکته:' : 'Grammar tip:'}</span> {matchedResponse?.grammar[lang] ?? suggestedResponse.grammar[lang]}</p>
        {!correct && <p className="mt-1 text-sm text-slate-700"><span className="font-bold">{isDari ? 'مثال مشابه:' : 'Similar example:'}</span> <span dir="ltr" className="font-semibold">{suggestedResponse.example}</span></p>}
        {correct && !isAuthenticated && <div className="mt-3 flex flex-col gap-2 rounded-xl border border-blue-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold leading-5 text-slate-800">{isDari ? 'آفرین! برای ذخیرهٔ XP و پیشرفت درس‌هایت، رایگان حساب بساز.' : 'Nice work! Create a free account to save your lesson XP and progress.'}</p>
          <Link href={`/login?next=%2Flearn&level=${level}`} className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-blue-700 px-4 py-2 text-sm font-black text-white hover:bg-blue-800">{isDari ? 'ساخت حساب رایگان' : 'Create a free account'}</Link>
        </div>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => speak(matchedResponse?.text ?? suggestedResponse.text)} className="min-h-11 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800">{isDari ? 'شنیدن پاسخ نمونه 🔊' : 'Hear model answer 🔊'}</button>
          <button type="button" onClick={nextTurn} className="min-h-11 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-black text-white shadow-sm hover:bg-blue-800">{step + 1 < turns.length ? (isDari ? 'ادامه مکالمه ←' : 'Continue dialogue →') : (isDari ? 'شروع دوباره' : 'Start again')}</button>
        </div>
      </div>}
    </div>
  </section>;
}
