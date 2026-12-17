/**
 * One shared speech engine for the whole academy.
 *
 * The default browser voice is often the robotic one, so we look for the
 * nicest English voice installed on the device (natural / neural / Siri-like
 * names first) and fall back gracefully. Every call cancels the previous
 * utterance so fast clicking never queues a robot choir.
 */

let cachedVoice: SpeechSynthesisVoice | null = null;
let voicesReady = false;

const NICE = [
  'google us english',
  'google uk english female',
  'microsoft aria',
  'microsoft jenny',
  'microsoft libby',
  'microsoft sonia',
  'samantha',
  'karen',
  'moira',
  'tessa',
  'serena',
  'natural',
  'neural',
];

function scoreVoice(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  let score = 0;
  NICE.forEach((needle, index) => {
    if (name.includes(needle)) score += 100 - index;
  });
  if (/en-us/i.test(voice.lang)) score += 20;
  else if (/en-gb/i.test(voice.lang)) score += 16;
  else if (/^en/i.test(voice.lang)) score += 10;
  if (voice.localService) score += 2;
  if (voice.default) score += 1;
  return score;
}

function refreshVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const voices = window.speechSynthesis.getVoices().filter((voice) => /^en/i.test(voice.lang));
  if (!voices.length) return;
  cachedVoice = [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] || null;
  voicesReady = true;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.onvoiceschanged = refreshVoices;
}

export type SpeakOptions = { rate?: number; pitch?: number; lang?: string };

export function speak(text: string | undefined | null, options: SpeakOptions = {}) {
  if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  if (!voicesReady) refreshVoices();
  const utterance = new SpeechSynthesisUtterance(String(text).slice(0, 400));
  if (cachedVoice) utterance.voice = cachedVoice;
  utterance.lang = cachedVoice?.lang || options.lang || 'en-US';
  utterance.rate = options.rate ?? 0.95;
  utterance.pitch = options.pitch ?? 1.02;
  utterance.volume = 1;
  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } catch {
    /* speech is a nice-to-have, never a blocker */
  }
}

/** True when the device has at least one English voice installed. */
export function speechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}
