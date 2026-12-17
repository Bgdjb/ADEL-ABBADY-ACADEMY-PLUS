import { ArrowLeft, BookOpen, Brain, GraduationCap, MessageCircle } from 'lucide-react';

export const chibiHeroIndexes = {
  ironMan: 0,
  captainAmerica: 1,
  thor: 2,
  hulk: 3,
  spiderMan: 4,
  blackPanther: 5,
  scarletWitch: 6,
  doctorStrange: 7,
  blackWidow: 8,
  loki: 9,
  antMan: 10,
  wasp: 11,
  starLord: 12,
  groot: 13,
  rocket: 14,
  deadpool: 15,
  venom: 16,
  carnage: 17,
  thanos: 18,
  gamora: 19,
  daredevil: 20,
  moonKnight: 21,
  hawkeye: 22,
  falcon: 23,
  winterSoldier: 24,
  wolverine: 25,
  storm: 26,
  cyclops: 27,
  jeanGrey: 28,
  beast: 29,
  captainMarvel: 30,
  milesMorales: 31,
  ironHeart: 32,
  blackCat: 33,
  nickFury: 34,
} as const;

export function ChibiHeroIcon({ index, label, className = '' }: { index: number; label: string; className?: string }) {
  const column = index % 5;
  const row = Math.floor(index / 5);
  return <span
    className={`chibi-hero-avatar ${className}`}
    role="img"
    aria-label={label}
    style={{
      backgroundImage: `url(${import.meta.env.BASE_URL}heroes/chibi-heroes.webp)`,
      backgroundPosition: `${column * 25}% ${row * 16.666667}%`,
    }}
  />;
}

const skills = [
  { title: 'اقرأ', subtitle: 'ابدأ القراءة وافهم النصوص', hero: chibiHeroIndexes.spiderMan, name: 'Spider-Man', tab: 'practice', icon: BookOpen },
  { title: 'افهم القواعد', subtitle: 'اتقن القواعد خطوة بخطوة', hero: chibiHeroIndexes.doctorStrange, name: 'Doctor Strange', tab: 'skills', icon: Brain },
  { title: 'اتكلم', subtitle: 'تحدث بثقة وبدون تردد', hero: chibiHeroIndexes.thor, name: 'Thor', tab: 'skills', icon: MessageCircle },
  { title: 'العبادي', subtitle: 'تعلّم بالممارسة مع الأبطال', hero: chibiHeroIndexes.ironMan, name: 'Iron Man', tab: 'courses', icon: GraduationCap },
];

export function SkillHeroSelector({ onNavigate }: { onNavigate: (tab: string) => void }) {
  return <section className="skill-hero-selector" dir="rtl" aria-label="اختار مهارتك وابدأ">
    <div className="skill-hero-selector-heading"><span className="eyebrow">CHOOSE YOUR POWER</span><h2>اختار مهارتك وابدأ</h2><p>اقرأ، افهم القواعد، اتكلم، وخلّي العبادي معاك خطوة بخطوة.</p></div>
    <div className="skill-hero-selector-grid">{skills.map((skill) => {
      const Icon = skill.icon;
      return <button type="button" key={skill.title} onClick={() => onNavigate(skill.tab)}>
        <ChibiHeroIcon index={skill.hero} label={skill.name} />
        <span className="skill-hero-copy"><b>{skill.title}</b><small>{skill.subtitle}</small></span>
        <span className="skill-hero-action"><Icon size={14} /><ArrowLeft size={14} /></span>
      </button>;
    })}</div>
  </section>;
}
