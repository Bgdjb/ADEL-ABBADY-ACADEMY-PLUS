/**
 * عبارات المحادثة اليومية 💬
 * عبارات إنجليزي جاهزة مقسّمة بالمواقف (تحيات، مدرسة، مطعم، سفر…) مع المعنى
 * العربي وزرار نطق لكل عبارة. مفيش كتابة ولا امتحان — الطالب بيتكلم وخلاص.
 */
import { useMemo, useState } from 'react';
import { speak } from '../lib/speech';

type Phrase = { en: string; ar: string };
type Topic = { id: string; title: string; emoji: string; phrases: Phrase[] };

const TOPICS: Topic[] = [
  {
    id: 'greetings',
    title: 'تحيات وتعريف',
    emoji: '👋',
    phrases: [
      { en: 'Good morning! How are you?', ar: 'صباح الخير! إزيك؟' },
      { en: "I'm fine, thank you. And you?", ar: 'أنا بخير، شكرًا. وإنت؟' },
      { en: 'Nice to meet you.', ar: 'فرصة سعيدة.' },
      { en: 'My name is Adel. What is your name?', ar: 'اسمي عادل. اسمك إيه؟' },
      { en: 'See you tomorrow!', ar: 'أشوفك بكرة!' },
      { en: 'Have a nice day.', ar: 'يوم سعيد.' },
      { en: 'Sorry, I did not understand.', ar: 'آسف، مش فهمت.' },
      { en: 'Can you say that again, please?', ar: 'ممكن تعيدها تاني، لو سمحت؟' },
    ],
  },
  {
    id: 'school',
    title: 'في المدرسة',
    emoji: '🏫',
    phrases: [
      { en: 'May I ask a question, please?', ar: 'ممكن أسأل سؤال، لو سمحت؟' },
      { en: 'I did not understand this part.', ar: 'الجزء ده مش فهمته.' },
      { en: 'Can you explain it again?', ar: 'ممكن تشرحها تاني؟' },
      { en: 'What is the homework for today?', ar: 'واجب النهارده إيه؟' },
      { en: 'I am ready for the exam.', ar: 'أنا جاهز للامتحان.' },
      { en: 'Can I borrow your pen?', ar: 'ممكن أستلف قلمك؟' },
      { en: 'I was absent yesterday.', ar: 'أنا غيبت امبارح.' },
      { en: 'Thank you for your help, sir.', ar: 'شكرًا لمساعدتك يا مستر.' },
    ],
  },
  {
    id: 'food',
    title: 'في المطعم',
    emoji: '🍽️',
    phrases: [
      { en: 'A table for two, please.', ar: 'طربيزة لشخصين، لو سمحت.' },
      { en: 'Can I see the menu?', ar: 'ممكن أشوف المنيو؟' },
      { en: 'I would like a chicken sandwich.', ar: 'عايز ساندوتش فراخ.' },
      { en: 'Without sugar, please.', ar: 'من غير سكر، لو سمحت.' },
      { en: 'The bill, please.', ar: 'الحساب، لو سمحت.' },
      { en: 'This food is delicious!', ar: 'الأكل ده لذيذ جدًا!' },
      { en: 'Do you have a vegetarian dish?', ar: 'عندكم أكلة نباتية؟' },
      { en: 'Can I have some water?', ar: 'ممكن شوية مياه؟' },
    ],
  },
  {
    id: 'travel',
    title: 'في السفر',
    emoji: '✈️',
    phrases: [
      { en: 'Where is the airport?', ar: 'المطار فين؟' },
      { en: 'One ticket to Cairo, please.', ar: 'تذكرة للقاهرة، لو سمحت.' },
      { en: 'What time does the train leave?', ar: 'القطار بيقوم الساعة كام؟' },
      { en: 'How much does it cost?', ar: 'بكام؟' },
      { en: 'I have a reservation.', ar: 'عندي حجز.' },
      { en: 'Can you call a taxi for me?', ar: 'ممكن تطلبلي تاكسي؟' },
      { en: 'I am lost. Can you help me?', ar: 'أنا تايه. ممكن تساعني؟' },
      { en: 'Where is the bathroom?', ar: 'الحمام فين؟' },
    ],
  },
  {
    id: 'health',
    title: 'عند الطبيب',
    emoji: '🩺',
    phrases: [
      { en: 'I have a headache.', ar: 'عندي صداع.' },
      { en: 'My stomach hurts.', ar: 'بطني بتوجعني.' },
      { en: 'I need a doctor.', ar: 'محتاج دكتور.' },
      { en: 'I have a fever.', ar: 'عندي سخونية.' },
      { en: 'Is it serious?', ar: 'الموضوع خطير؟' },
      { en: 'Do I need medicine?', ar: 'محتاج دوا؟' },
      { en: 'I am allergic to nuts.', ar: 'عندي حساسية من المكسرات.' },
      { en: 'Thank you, doctor.', ar: 'شكرًا يا دكتور.' },
    ],
  },
  {
    id: 'shopping',
    title: 'في المحل',
    emoji: '🛍️',
    phrases: [
      { en: 'How much is this?', ar: 'ده بكام؟' },
      { en: 'Do you have a bigger size?', ar: 'عندكم مقاس أكبر؟' },
      { en: 'Can I try it on?', ar: 'ممكن أجربه؟' },
      { en: 'That is too expensive.', ar: 'ده غالي أوي.' },
      { en: 'Can you give me a discount?', ar: 'ممكن تعمل خصم؟' },
      { en: 'I will take this one.', ar: 'هاخد ده.' },
      { en: 'Can I pay by card?', ar: 'ممكن أدفع بالكارت؟' },
      { en: 'Keep the change.', ar: 'خلي الباقي.' },
    ],
  },
  {
    id: 'feelings',
    title: 'مشاعر وتشجيع',
    emoji: '💛',
    phrases: [
      { en: 'I am proud of you.', ar: 'أنا فخور بيك.' },
      { en: 'Do not give up, you can do it.', ar: 'متستسلمش، إنت تقدر.' },
      { en: 'I am a little nervous.', ar: 'أنا متوتر شوية.' },
      { en: 'This is a great idea!', ar: 'دي فكرة عظيمة!' },
      { en: 'I made a mistake, but I learned.', ar: 'أنا غلطت، بس اتعلمت.' },
      { en: 'Practice makes perfect.', ar: 'التدريب بيوصل للإتقان.' },
      { en: 'I feel much better now.', ar: 'حاسس إني أحسن بكتير دلوقتي.' },
      { en: 'Thank you for believing in me.', ar: 'شكرًا إنك واثق فيّ.' },
    ],
  },
];

const FAV_KEY = 'adel-phrasebook-fav-v1';

function readFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export default function AcademyPhrasebook() {
  const [topic, setTopic] = useState('greetings');
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>(() => (typeof window === 'undefined' ? [] : readFavorites()));
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const source = TOPICS.find((item) => item.id === topic) ?? TOPICS[0];
    return source.phrases.filter((phrase) => {
      if (onlyFavorites && !favorites.includes(phrase.en)) return false;
      if (!needle) return true;
      return phrase.en.toLowerCase().includes(needle) || phrase.ar.includes(needle);
    });
  }, [topic, query, favorites, onlyFavorites]);

  function toggleFavorite(phrase: string) {
    setFavorites((current) => {
      const next = current.includes(phrase) ? current.filter((item) => item !== phrase) : [...current, phrase];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch {
        /* التخزين مقفول — المفضلة بتفضل في الصفحة */
      }
      return next;
    });
  }

  return (
    <div className="academy-phrasebook" dir="rtl">
      <header className="pb-hero">
        <img className="pb-art" src="./heroes/hero-team.webp?v=5" alt="" loading="lazy" />
        <div>
          <span className="eyebrow">EVERYDAY ENGLISH</span>
          <h2>عبارات المحادثة اليومية 💬</h2>
          <p>عبارات جاهزة تستخدمها في أي موقف — اسمع النطق، كرّرها بصوت عالي، وحدّد اللي تحبه في المفضلة.</p>
        </div>
        <div className="pb-hero-stats">
          <div><b>{TOPICS.reduce((total, item) => total + item.phrases.length, 0)}</b><small>عبارة جاهزة</small></div>
          <div><b>{favorites.length}</b><small>في المفضلة ⭐</small></div>
        </div>
      </header>

      <div className="pb-topics" role="tablist" aria-label="مواقف المحادثة">
        {TOPICS.map((item) => (
          <button
            type="button"
            key={item.id}
            role="tab"
            aria-selected={topic === item.id}
            className={topic === item.id ? 'pb-topic active' : 'pb-topic'}
            onClick={() => setTopic(item.id)}
          >
            <span aria-hidden="true">{item.emoji}</span> {item.title}
          </button>
        ))}
      </div>

      <div className="pb-tools">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="ابحث في العبارات…"
          aria-label="ابحث في العبارات"
        />
        <button type="button" className={onlyFavorites ? 'pb-fav active' : 'pb-fav'} onClick={() => setOnlyFavorites((value) => !value)}>
          ⭐ المفضلة فقط
        </button>
        <button type="button" className="pb-all" onClick={() => { setTopic(TOPICS[Math.floor(Math.random() * TOPICS.length)].id); setQuery(''); setOnlyFavorites(false); }}>
          🎲 موقف عشوائي
        </button>
      </div>

      <ul className="pb-list">
        {visible.map((phrase) => (
          <li key={phrase.en} className="pb-row">
            <button type="button" className="pb-say" onClick={() => speak(phrase.en)} aria-label={`اسمع: ${phrase.en}`}>🔊</button>
            <div className="pb-text">
              <b dir="ltr">{phrase.en}</b>
              <span>{phrase.ar}</span>
            </div>
            <button
              type="button"
              className={favorites.includes(phrase.en) ? 'pb-star active' : 'pb-star'}
              onClick={() => toggleFavorite(phrase.en)}
              aria-label={favorites.includes(phrase.en) ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
              aria-pressed={favorites.includes(phrase.en)}
            >
              {favorites.includes(phrase.en) ? '★' : '☆'}
            </button>
          </li>
        ))}
        {visible.length === 0 && (
          <li className="pb-empty">
            <span>🔍</span>
            <b>{onlyFavorites ? 'لسه مفيش عبارات في المفضلة' : 'مفيش عبارة بالكلمة دي'}</b>
            <small>{onlyFavorites ? 'اضغط النجمة ☆ جنب أي عبارة تحبها.' : 'جرّب كلمة أبسط أو اختار موقف تاني.'}</small>
          </li>
        )}
      </ul>

      <p className="pb-tip">💡 نصيحة المستر: اختار ٣ عبارات كل يوم، قولهم بصوت عالي ٥ مرات، واستخدمهم في محادثة حقيقية — كده بيثبتوا في دماغك.</p>
    </div>
  );
}
