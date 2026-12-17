import { BookOpen, Brain, FileText, LifeBuoy, MessageCircle, PlayCircle } from 'lucide-react';
import { ChibiHeroIcon, chibiHeroIndexes } from './ChibiHero';

const items = [
  { title: 'كورسات ودروس', text: 'فيديوهات YouTube وملفات PDF وشرح منظم حسب صفك.', icon: chibiHeroIndexes.spiderMan, action: 'courses', label: 'افتح الكورسات', Icon: PlayCircle },
  { title: 'امتحانات وتدريب', text: 'أسئلة اختيار من متعدد وكتابية مع تصحيح وتفسير.', icon: chibiHeroIndexes.doctorStrange, action: 'exams', label: 'ابدأ الامتحان', Icon: Brain },
  { title: 'قاموس ولعب', text: 'كلمات جديدة ونطق ومراجعة بطريقة ممتعة.', icon: chibiHeroIndexes.thor, action: 'practice', label: 'العب معنا', Icon: MessageCircle },
  { title: 'دعم حقيقي', text: 'بوت يساعدك، وبلاغ للدعم الفني عند الحاجة.', icon: chibiHeroIndexes.ironMan, action: 'guide', label: 'اطلب المساعدة', Icon: LifeBuoy },
];

export default function AcademyShowcase({ onNavigate }: { onNavigate: (tab: string) => void }) {
  return <section className="academy-showcase" dir="rtl" aria-label="تعريف منصة العبادي">
    <div className="academy-showcase-heading"><span className="eyebrow">WELCOME TO EL ABBADY</span><h2>كل اللي تحتاجه لتتعلم بذكاء</h2><p>محتوى وتدريب وقاموس ودعم في تجربة واحدة بسيطة.</p></div>
    <div className="academy-showcase-grid">{items.map((item) => <article key={item.title}>
      <ChibiHeroIcon index={item.icon} label={item.title} />
      <div><h3>{item.title}</h3><p>{item.text}</p><button type="button" onClick={() => onNavigate(item.action)}><item.Icon size={14} /> {item.label}</button>
      </div>
    </article>)}</div>
    <div className="academy-showcase-note"><BookOpen size={16} /> اختار صفك وابدأ رحلتك — المحتوى والامتحانات مخصصة لكل مرحلة.</div>
  </section>;
}
