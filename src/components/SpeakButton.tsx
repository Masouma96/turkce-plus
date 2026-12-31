'use client';

import { useLanguage } from '@/components/LanguageProvider';

interface SpeakButtonProps {
  text: string;
}

export default function SpeakButton({ text }: SpeakButtonProps) {
  const { lang } = useLanguage();
  const label = lang === 'prs' ? 'شنیدن تلفظ ترکی' : 'Listen to Turkish pronunciation';
  function handleSpeak() {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'tr-TR';
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  }

  return (
    <button
      type="button"
      onClick={handleSpeak}
      title={label}
      aria-label={label}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0F4C81] transition hover:bg-sky-100"
    >
      🔊
    </button>
  );
}
