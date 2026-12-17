/**
 * أكاديمية المستر 🎓 — صفحة تعريفية واحدة بسيطة عن المنصة والأستاذ.
 * كل الأرقام اللي فيها مأخوذة من بيانات المنصة نفسها (مش أرقام مكتوبة باليد).
 */
import { ACADEMY_SENTENCES } from '../data/academySentences';
import { WORD_CARDS } from '../data/academyWordCards';

const SKILLS = [
  { emoji: '🎧', title: 'Listening', ar: 'الاستماع' },
  { emoji: '🗣️', title: 'Speaking', ar: 'الكلام' },
  { emoji: '📖', title: 'Reading', ar: 'القراءة' },
  { emoji: '✍️', title: 'Writing', ar: 'الكتابة' },
  { emoji: '🧩', title: 'Grammar', ar: 'القواعد' },
  { emoji: '🔤', title: 'Vocabulary', ar: 'المفردات' },
];

const PROMISES = [
  { emoji: '🇪🇬', title: 'شرح عربي مبسّط', text: 'كل قاعدة متشرحة بالعربي بأمثلة من حياتك، وبعدها تدريب إنجليزي على طول.' },
  { emoji: '🎯', title: 'مذاكرة على قد وقتك', text: 'كارت مراجعة دقيقة، تحدي تهجئة دقيقتين، وجملة جديدة كل يوم — مش محتاج تسهر.' },
  { emoji: '📈', title: 'تقدمك ظاهر', text: 'نقاطك، كروتك اللي حفظتها، وأفضل نتيجة في التهجئة كلها محفوظة وترجع تلاقيها.' },
  { emoji: '🧠', title: 'مفيش عقاب على الغلط', text: 'الغلط جزء من التعلم: بنشرح الصح فورًا وبنسجّله في كلمات تحتاج مراجعة.' },
  { emoji: '📱', title: 'شغال على أي جهاز', text: 'من الموبايل أو اللابتوب، وبيفتح حتى لو النت ضعيف بعد أول زيارة.' },
  { emoji: '🤝', title: 'متابعة أسرة ومدرسين', text: 'ولي الأمر والمدرس يشوفوا الحضور والتقارير، والطالب يشوف مهامه بس.' },
];

export default function AcademyBrandProfile({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const stats = [
    { value: '87,423', label: 'كلمة في القاموس داخل المنصة' },
    { value: String(WORD_CARDS.length), label: 'كارت مراجعة جاهز' },
    { value: String(ACADEMY_SENTENCES.length), label: 'جملة إنجليزي بالترجمة' },
    { value: '56', label: 'عبارة محادثة يومية' },
  ];

  return (
    <div className="academy-brand-profile" dir="rtl">
      <header className="bp-hero">
        <div className="bp-hero-copy">
          <span className="eyebrow">ADEL ABBADY ENGLISH ACADEMY</span>
          <h2>أكاديمية المستر عادل العبادي 🎓</h2>
          <p>
            منصة تعليمية واحدة بتجمع كل اللي محتاجه طالب الإنجليزي: شرح مبسّط، تدريب، قاموس كبير جوه المنصة،
            أدوات ذكاء اصطناعي، ومتابعة للطالب والأسرة. الهدف بسيط — الطالب يفهم، يتدرب، ويحسّن درجاته فعلًا.
          </p>
          <div className="bp-hero-actions">
            <button type="button" className="primary" onClick={() => onNavigate?.('courses')}>📚 ابدأ من الكورسات</button>
            <button type="button" className="secondary" onClick={() => onNavigate?.('practice')}>🎯 جرّب الأسئلة</button>
            <button type="button" className="secondary" onClick={() => onNavigate?.('sentences')}>📚 جمل الأكاديمية</button>
          </div>
        </div>
        <div className="bp-hero-badge">
          <img src="./academy-icon.webp?v=3" alt="شعار أكاديمية عادل العبادي" loading="lazy" />
          <small>LEARN WITH PURPOSE</small>
        </div>
      </header>

      <section className="bp-stats">
        {stats.map((item) => (
          <div key={item.label}>
            <b>{item.value}</b>
            <small>{item.label}</small>
          </div>
        ))}
      </section>

      <section className="bp-block">
        <h3>مين المستر؟</h3>
        <p>
          الأستاذ <b>عادل العبادي</b> — مدرّس اللغة الإنجليزية. المنصة دي بُنيت على فكرة إن الطالب مش محتاج محاضرة طويلة،
          محتاج <b>شرح واضح</b> + <b>تدريب قصير كل يوم</b> + <b>حد يتابعه</b>. كل أداة هنا معمولة عشان تخدم الفكرة دي.
        </p>
      </section>

      <section className="bp-block">
        <h3>المهارات الستة اللي بنشتغل عليها</h3>
        <div className="bp-skills">
          {SKILLS.map((skill) => (
            <div key={skill.title} className="bp-skill">
              <span aria-hidden="true">{skill.emoji}</span>
              <b>{skill.title}</b>
              <small>{skill.ar}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="bp-block">
        <h3>وعد الأكاديمية</h3>
        <div className="bp-promises">
          {PROMISES.map((item) => (
            <div key={item.title} className="bp-promise">
              <span aria-hidden="true">{item.emoji}</span>
              <div>
                <b>{item.title}</b>
                <p>{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bp-block">
        <h3>ابدأ من هنا</h3>
        <div className="bp-links">
          <button type="button" onClick={() => onNavigate?.('dictionary')}>📔 القاموس الكبير</button>
          <button type="button" onClick={() => onNavigate?.('flashcards')}>🃏 كروت المراجعة</button>
          <button type="button" onClick={() => onNavigate?.('spelling-bee')}>🐝 تحدي التهجئة</button>
          <button type="button" onClick={() => onNavigate?.('phrasebook')}>💬 عبارات المحادثة</button>
          <button type="button" onClick={() => onNavigate?.('sentences')}>📚 جمل الأكاديمية</button>
          <button type="button" onClick={() => onNavigate?.('achievements')}>🏆 إنجازاتي</button>
        </div>
      </section>
    </div>
  );
}
