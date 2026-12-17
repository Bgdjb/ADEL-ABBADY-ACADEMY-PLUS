import React from 'react';
import {ArrowLeft,BookOpen,Brain,GraduationCap,Sparkles,Trophy} from 'lucide-react';

const base = import.meta.env.BASE_URL;

export default function EnglishManHero({name,onStart,onExplore}:{name?:string;onStart:()=>void;onExplore:()=>void}){
 return <section className="english-man-hero" dir="rtl">
  <div className="english-man-art">
   <img className="english-man-art-main" src={`${base}heroes/superman-classic.jpg?v=4`} alt="سوبر مان — بطل رحلة اللغة الإنجليزية" loading="eager" decoding="async"/>
   <figure className="english-man-art-side">
    <img src={`${base}heroes/batman-hero.jpg?v=3`} alt="باتمان — فارس التركيز والمراجعة" loading="lazy" decoding="async"/>
    <figcaption><b>باتمان</b><small>تركيز المراجعة</small></figcaption>
   </figure>
   <span className="english-man-art-tag"><b>سوبر مان</b><small>قوة البداية</small></span>
  </div>
  <div className="english-man-shade"/>
  <div className="english-man-copy">
   <span className="english-man-kicker"><Sparkles size={14}/> ADEL ACADEMY · THE HERO UNIVERSE</span><span className="english-man-mister-tag">THE MISTER · THE MASKED MENTOR</span>
   <p className="english-man-overline">SUPERMAN &amp; BATMAN · HERO MODE</p>
   <h1>ENGLISH <em>MAN</em></h1>
   <h2>بطل رحلتك… والقوة جوّاك</h2>
   <p className="english-man-welcome">{(name ? 'أهلاً ' + name + ' — ' : '') + 'ابدأ بخطوة صغيرة كل يوم، راجع أخطاءك زي باتمان، وخلي كل إنجاز يكشف قوة جديدة جواك.'}</p>
   <div className="english-man-actions">
    <button className="english-man-primary" onClick={onStart}><BookOpen size={17}/> ابدأ التعلّم <ArrowLeft size={17}/></button>
    <button className="english-man-secondary" onClick={onExplore}><Brain size={17}/> اكتشف أدواتك الذكية</button>
   </div>
   <div className="english-man-powers"><span><GraduationCap size={15}/> LEARN</span><span><Sparkles size={15}/> PRACTICE</span><span><Trophy size={15}/> ACHIEVE</span></div>
   <div className="english-man-chibi-stage english-man-squad english-man-forward" aria-label="فريق الأبطال">
    {[['superman-classic.jpg','سوبر مان'],['ironman-hero.jpg','آيرون مان'],['batman-hero.jpg','باتمان'],['deadpool-hero.jpg','ديدبول']].map(([file,label])=><img key={file} className="english-man-squad-art" src={`${base}heroes/${file}?v=3`} alt={label} loading="lazy" decoding="async"/>)}
    <small>فريق الأبطال معاك في كل خطوة</small>
   </div>
  </div>
  <div className="english-man-seal"><b>EM</b><span>LEARNER<br/>BECOMES<br/>A HERO</span></div><div className="english-man-mister-seal">THE MISTER <b>?</b></div>
 </section>
}
